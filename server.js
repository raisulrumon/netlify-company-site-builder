const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { generateCompanySiteHtml } = require('./src/generator');
const {
  NetlifyApiError,
  buildDnsGuide,
  verifyTokenConnection,
  verifyLiveSiteMeta,
  listSites,
  setCustomDomain,
  deleteSite,
  createAndDeploySite
} = require('./src/netlify-client');
const {
  DEFAULT_SETTINGS_PATH,
  writeSettings,
  getPublicSettings,
  getSavedNetlifyToken
} = require('./src/settings-store');
const {
  DEFAULT_HISTORY_PATH,
  readHistory,
  appendHistoryEntry,
  deleteHistoryEntry,
  clearHistory
} = require('./src/history-store');

const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request payload too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body.'));
      }
    });
    req.on('error', reject);
  });
}

function extractToken(req, body, settingsPath = DEFAULT_SETTINGS_PATH) {
  const headerToken = req.headers['x-netlify-token'];
  if (headerToken && String(headerToken).trim()) {
    return String(headerToken).trim();
  }
  if (body && body.token && String(body.token).trim()) {
    return String(body.token).trim();
  }
  const savedToken = getSavedNetlifyToken(settingsPath);
  if (savedToken) {
    return savedToken;
  }
  if (process.env.NETLIFY_AUTH_TOKEN) {
    return process.env.NETLIFY_AUTH_TOKEN;
  }
  return '';
}

function serveStaticFile(reqPath, res) {
  const safePath = reqPath === '/' ? '/index.html' : reqPath;
  const resolved = path.resolve(PUBLIC_DIR, `.${safePath}`);
  if (!resolved.startsWith(PUBLIC_DIR)) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        sendJson(res, 404, { error: 'Not found' });
      } else {
        sendJson(res, 500, { error: 'Failed to read static file' });
      }
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Content-Length': content.length
    });
    res.end(content);
  });
}

function createAppServer({
  fetchImpl = fetch,
  settingsPath = DEFAULT_SETTINGS_PATH,
  historyPath = DEFAULT_HISTORY_PATH
} = {}) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    try {
      if (pathname === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, { ok: true });
        return;
      }

      if (pathname === '/api/history' && req.method === 'GET') {
        sendJson(res, 200, { items: readHistory(historyPath) });
        return;
      }

      if (pathname === '/api/history' && req.method === 'DELETE') {
        clearHistory(historyPath);
        sendJson(res, 200, { items: [] });
        return;
      }

      if (pathname.startsWith('/api/history/') && req.method === 'DELETE') {
        const id = decodeURIComponent(pathname.slice('/api/history/'.length));
        const items = deleteHistoryEntry(id, historyPath);
        sendJson(res, 200, { items });
        return;
      }

      if (pathname === '/api/netlify/verify' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const token = extractToken(req, body, settingsPath);
        const info = await verifyTokenConnection(token, fetchImpl);
        sendJson(res, 200, info);
        return;
      }

      if (pathname === '/api/verify-live' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const result = await verifyLiveSiteMeta(body.url, body.expectedMeta, fetchImpl);
        sendJson(res, 200, result);
        return;
      }

      if (pathname === '/api/settings' && req.method === 'GET') {
        sendJson(res, 200, getPublicSettings(settingsPath));
        return;
      }

      if (pathname === '/api/settings' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const updates = {};
        let verifiedSiteCount = null;

        if (typeof body.netlifyToken === 'string' && body.netlifyToken.trim()) {
          const cleanToken = body.netlifyToken.trim();
          if (body.verify !== false) {
            const sites = await listSites(cleanToken, fetchImpl);
            verifiedSiteCount = sites.length;
          }
          updates.netlifyToken = cleanToken;
        }
        if (typeof body.defaultTheme === 'string' && body.defaultTheme.trim()) {
          updates.defaultTheme = body.defaultTheme.trim();
        }
        if (typeof body.defaultIndustry === 'string' && body.defaultIndustry.trim()) {
          updates.defaultIndustry = body.defaultIndustry.trim();
        }
        if (typeof body.defaultCountry === 'string' && body.defaultCountry.trim()) {
          updates.defaultCountry = body.defaultCountry.trim();
        }
        if (typeof body.defaultRobots === 'string') {
          updates.defaultRobots = body.defaultRobots.trim();
        }

        writeSettings(updates, settingsPath);
        sendJson(res, 200, {
          ...getPublicSettings(settingsPath),
          verifiedSiteCount
        });
        return;
      }

      if (pathname === '/api/settings/token' && req.method === 'DELETE') {
        writeSettings({ netlifyToken: '' }, settingsPath);
        sendJson(res, 200, getPublicSettings(settingsPath));
        return;
      }

      if (pathname === '/api/generate' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const generated = generateCompanySiteHtml(body);
        sendJson(res, 200, generated);
        return;
      }

      if (pathname === '/api/netlify/sites' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const token = extractToken(req, body, settingsPath);
        const sites = await listSites(token, fetchImpl);
        sendJson(res, 200, { sites });
        return;
      }

      if (pathname === '/api/netlify/deploy' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const token = extractToken(req, body, settingsPath);
        const generated = generateCompanySiteHtml(body);
        const result = await createAndDeploySite(
          token,
          {
            siteId: body.siteId,
            siteName: body.siteName,
            customDomain: body.customDomain,
            html: generated.html
          },
          fetchImpl
        );
        const dnsGuide = buildDnsGuide(result.site.customDomain, result.site.url);
        const historyRecord = appendHistoryEntry(
          {
            companyName: body.companyName,
            address: body.address,
            phone: body.phone,
            email: body.email,
            country: body.country || 'BD',
            einTaxId: body.einTaxId,
            regNumber: body.regNumber,
            tagline: body.tagline,
            variant: body.variant || 'executive',
            industry: body.industry || 'auto',
            theme: body.theme || 'amber',
            rawHeadTags: body.rawHeadTags || '',
            siteId: result.site.id,
            siteName: result.site.name,
            siteUrl: result.site.url,
            customDomain: result.site.customDomain,
            deployId: result.deploy.deployId,
            deployUrl: result.deploy.deployUrl
          },
          historyPath
        );
        sendJson(res, 200, {
          ...result,
          dnsGuide,
          historyRecord,
          headSection: generated.headSection,
          sha1: generated.sha1
        });
        return;
      }

      if (pathname === '/api/netlify/domain' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const token = extractToken(req, body, settingsPath);
        const updated = await setCustomDomain(token, body.siteId, body.customDomain, fetchImpl);
        const siteUrl = updated.ssl_url || updated.url;
        sendJson(res, 200, {
          site: {
            id: updated.id,
            name: updated.name,
            url: siteUrl,
            customDomain: updated.custom_domain
          },
          dnsGuide: buildDnsGuide(updated.custom_domain, siteUrl)
        });
        return;
      }

      if (pathname.startsWith('/api/netlify/sites/') && req.method === 'DELETE') {
        const siteId = decodeURIComponent(pathname.slice('/api/netlify/sites/'.length));
        const body = await readJsonBody(req);
        const token = extractToken(req, body, settingsPath);
        await deleteSite(token, siteId, fetchImpl);
        sendJson(res, 200, { deleted: true, siteId });
        return;
      }

      if (pathname.startsWith('/api/')) {
        sendJson(res, 404, { error: 'API endpoint not found' });
        return;
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return;
      }

      serveStaticFile(pathname, res);
    } catch (error) {
      if (error instanceof NetlifyApiError) {
        sendJson(res, error.status || 502, {
          error: error.message,
          details: error.details || null
        });
        return;
      }
      sendJson(res, 400, { error: error.message || 'Unexpected server error' });
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3456);
  const server = createAppServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`Netlify Company Site Builder running at http://127.0.0.1:${port}`);
  });
}

module.exports = {
  createAppServer,
  buildDnsGuide
};
