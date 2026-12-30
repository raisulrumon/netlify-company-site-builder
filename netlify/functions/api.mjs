import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { generateCompanySiteHtml } = require('../../src/generator.js');
const {
  NetlifyApiError,
  buildDnsGuide,
  verifyTokenConnection,
  verifyLiveSiteMeta,
  listSites,
  setCustomDomain,
  deleteSite,
  createAndDeploySite
} = require('../../src/netlify-client.js');

function jsonResponse(statusCode, payload) {
  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

export default async (req) => {
  const url = new URL(req.url);
  const route = url.pathname
    .replace(/^\/\.netlify\/functions\/api/, '')
    .replace(/^\/api/, '');

  try {
    const body = req.method === 'GET' || req.method === 'HEAD' ? {} : await req.json().catch(() => ({}));
    const token =
      req.headers.get('x-netlify-token') ||
      body.token ||
      process.env.NETLIFY_AUTH_TOKEN ||
      '';

    if (route === '/health' && req.method === 'GET') {
      return jsonResponse(200, { ok: true });
    }

    if (route === '/settings' && req.method === 'GET') {
      const envToken = String(process.env.NETLIFY_AUTH_TOKEN || '').trim();
      return jsonResponse(200, {
        hasToken: Boolean(envToken),
        tokenPreview: envToken ? `${envToken.slice(0, 6)}...${envToken.slice(-4)}` : '',
        defaultTheme: 'amber',
        defaultIndustry: 'auto',
        defaultCountry: 'BD',
        serverless: true
      });
    }

    if (route === '/settings' && req.method === 'POST') {
      const cleanToken = typeof body.netlifyToken === 'string' ? body.netlifyToken.trim() : '';
      let verifiedSiteCount = null;
      if (cleanToken && body.verify !== false) {
        const sites = await listSites(cleanToken);
        verifiedSiteCount = sites.length;
      }
      const effectiveToken = cleanToken || String(process.env.NETLIFY_AUTH_TOKEN || '').trim();
      return jsonResponse(200, {
        hasToken: Boolean(effectiveToken),
        tokenPreview: effectiveToken ? `${effectiveToken.slice(0, 6)}...${effectiveToken.slice(-4)}` : '',
        defaultTheme: body.defaultTheme || 'amber',
        defaultIndustry: body.defaultIndustry || 'auto',
        defaultCountry: body.defaultCountry || 'BD',
        verifiedSiteCount,
        serverless: true
      });
    }

    if (route === '/settings/token' && req.method === 'DELETE') {
      return jsonResponse(200, {
        hasToken: false,
        tokenPreview: '',
        defaultTheme: 'amber',
        defaultIndustry: 'auto',
        defaultCountry: 'BD',
        serverless: true
      });
    }

    if (route === '/generate' && req.method === 'POST') {
      return jsonResponse(200, generateCompanySiteHtml(body));
    }

    if (route === '/netlify/verify' && req.method === 'POST') {
      return jsonResponse(200, await verifyTokenConnection(token));
    }

    if (route === '/verify-live' && req.method === 'POST') {
      return jsonResponse(200, await verifyLiveSiteMeta(body.url, body.expectedMeta));
    }

    if (route === '/netlify/sites' && req.method === 'POST') {
      const sites = await listSites(token);
      return jsonResponse(200, { sites });
    }

    if (route === '/netlify/deploy' && req.method === 'POST') {
      const generated = generateCompanySiteHtml(body);
      const result = await createAndDeploySite(token, {
        siteId: body.siteId,
        siteName: body.siteName,
        customDomain: body.customDomain,
        html: generated.html
      });
      return jsonResponse(200, {
        ...result,
        dnsGuide: buildDnsGuide(result.site.customDomain, result.site.url),
        headSection: generated.headSection,
        sha1: generated.sha1
      });
    }

    if (route === '/netlify/domain' && req.method === 'POST') {
      const updated = await setCustomDomain(token, body.siteId, body.customDomain);
      const siteUrl = updated.ssl_url || updated.url;
      return jsonResponse(200, {
        site: {
          id: updated.id,
          name: updated.name,
          url: siteUrl,
          customDomain: updated.custom_domain
        },
        dnsGuide: buildDnsGuide(updated.custom_domain, siteUrl)
      });
    }

    if (route.startsWith('/netlify/sites/') && req.method === 'DELETE') {
      const siteId = decodeURIComponent(route.slice('/netlify/sites/'.length));
      await deleteSite(token, siteId);
      return jsonResponse(200, { deleted: true, siteId });
    }

    return jsonResponse(404, { error: 'Not found' });
  } catch (error) {
    if (error instanceof NetlifyApiError) {
      return jsonResponse(error.status || 502, { error: error.message, details: error.details });
    }
    return jsonResponse(400, { error: error.message || 'Server error' });
  }
};
