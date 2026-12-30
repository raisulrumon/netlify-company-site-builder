const crypto = require('node:crypto');

const NETLIFY_API_BASE = 'https://api.netlify.com/api/v1';

class NetlifyApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'NetlifyApiError';
    this.status = status;
    this.details = details;
  }
}

async function parseJsonSafe(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

async function netlifyRequest(token, path, options = {}, fetchImpl = fetch) {
  if (!token || !String(token).trim()) {
    throw new NetlifyApiError('Netlify Personal Access Token is required.', 401);
  }

  const headers = {
    Authorization: `Bearer ${String(token).trim()}`,
    ...(options.headers || {})
  };

  const response = await fetchImpl(`${NETLIFY_API_BASE}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const body = await parseJsonSafe(response);
    const msg =
      body?.message ||
      body?.error ||
      (body?.errors ? JSON.stringify(body.errors) : null) ||
      `Netlify API error (${response.status})`;
    throw new NetlifyApiError(msg, response.status, body);
  }

  if (response.status === 204) {
    return null;
  }

  return parseJsonSafe(response);
}

/**
 * Lists sites on the authenticated Netlify account.
 */
async function listSites(token, fetchImpl = fetch) {
  const sites = await netlifyRequest(token, '/sites?per_page=100', { method: 'GET' }, fetchImpl);
  return (Array.isArray(sites) ? sites : []).map((s) => ({
    id: s.id,
    name: s.name,
    url: s.ssl_url || s.url,
    customDomain: s.custom_domain || null,
    domainAliases: s.domain_aliases || [],
    createdAt: s.created_at,
    updatedAt: s.updated_at,
    adminUrl: s.admin_url
  }));
}

/**
 * Creates a new Netlify site, optionally with a subdomain name and custom domain.
 */
async function createSite(token, { name, customDomain } = {}, fetchImpl = fetch) {
  const payload = {};
  if (name && String(name).trim()) {
    const slug = String(name)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (slug) {
      payload.name = slug;
    }
  }
  if (customDomain && String(customDomain).trim()) {
    payload.custom_domain = String(customDomain).trim().toLowerCase();
  }

  return netlifyRequest(
    token,
    '/sites',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    },
    fetchImpl
  );
}

/**
 * Updates/attaches a custom domain on an existing Netlify site.
 */
async function setCustomDomain(token, siteId, customDomain, fetchImpl = fetch) {
  if (!siteId) {
    throw new NetlifyApiError('Site ID is required.', 400);
  }
  const normalizedDomain = String(customDomain || '').trim().toLowerCase();
  if (!normalizedDomain) {
    throw new NetlifyApiError('Custom domain is required.', 400);
  }

  return netlifyRequest(
    token,
    `/sites/${encodeURIComponent(siteId)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ custom_domain: normalizedDomain })
    },
    fetchImpl
  );
}

/**
 * Deletes a Netlify site by ID.
 */
async function deleteSite(token, siteId, fetchImpl = fetch) {
  if (!siteId) {
    throw new NetlifyApiError('Site ID is required.', 400);
  }
  return netlifyRequest(
    token,
    `/sites/${encodeURIComponent(siteId)}`,
    { method: 'DELETE' },
    fetchImpl
  );
}

/**
 * Deploys a static HTML string as `/index.html` to a Netlify site via the File Digest API.
 */
async function deployHtmlToSite(token, siteId, htmlContent, fetchImpl = fetch) {
  if (!siteId) {
    throw new NetlifyApiError('Site ID is required for deployment.', 400);
  }
  const buffer = Buffer.from(htmlContent, 'utf8');
  const sha1 = crypto.createHash('sha1').update(buffer).digest('hex');

  const deploy = await netlifyRequest(
    token,
    `/sites/${encodeURIComponent(siteId)}/deploys`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        files: {
          '/index.html': sha1
        }
      })
    },
    fetchImpl
  );

  const required = Array.isArray(deploy.required) ? deploy.required : [];
  if (required.includes(sha1)) {
    await netlifyRequest(
      token,
      `/deploys/${encodeURIComponent(deploy.id)}/files/index.html`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: buffer
      },
      fetchImpl
    );
  }

  return {
    deployId: deploy.id,
    state: deploy.state,
    deployUrl: deploy.deploy_ssl_url || deploy.ssl_url || deploy.url,
    siteUrl: deploy.ssl_url || deploy.url,
    sha1
  };
}

/**
 * High-level helper: creates a new site (or targets existing siteId), optionally attaches
 * a custom domain, and deploys the generated HTML.
 */
async function createAndDeploySite(
  token,
  { siteId, siteName, customDomain, html },
  fetchImpl = fetch
) {
  let site;
  if (siteId && String(siteId).trim()) {
    site = await netlifyRequest(
      token,
      `/sites/${encodeURIComponent(String(siteId).trim())}`,
      { method: 'GET' },
      fetchImpl
    );
    if (customDomain && String(customDomain).trim()) {
      site = await setCustomDomain(token, site.id, customDomain, fetchImpl);
    }
  } else {
    site = await createSite(token, { name: siteName, customDomain }, fetchImpl);
  }

  const deployResult = await deployHtmlToSite(token, site.id, html, fetchImpl);

  return {
    site: {
      id: site.id,
      name: site.name,
      url: site.ssl_url || site.url,
      customDomain: site.custom_domain || (customDomain ? String(customDomain).trim().toLowerCase() : null),
      adminUrl: site.admin_url
    },
    deploy: deployResult
  };
}

/**
 * Verifies a Netlify Personal Access Token by fetching the authenticated user & site count.
 */
async function verifyTokenConnection(token, fetchImpl = fetch) {
  const user = await netlifyRequest(token, '/user', { method: 'GET' }, fetchImpl);
  const sites = await listSites(token, fetchImpl);
  return {
    connected: true,
    user: {
      id: user.id || '',
      fullName: user.full_name || user.slug || 'Netlify User',
      email: user.email || '',
      slug: user.slug || ''
    },
    siteCount: sites.length
  };
}

/**
 * Normalizes a URL string and fetches the live page to verify reachability and
 * whether an expected `<meta ...>` tag or verification content exists in `<head>`.
 */
async function verifyLiveSiteMeta(targetUrl, expectedMeta = '', fetchImpl = fetch) {
  let rawUrl = String(targetUrl || '').trim();
  if (!rawUrl) {
    throw new NetlifyApiError('Website URL is required to verify.', 400);
  }
  if (!/^https?:\/\//i.test(rawUrl)) {
    rawUrl = `https://${rawUrl}`;
  }

  const response = await fetchImpl(rawUrl, {
    method: 'GET',
    headers: { 'User-Agent': 'NetlifyCompanySiteBuilder/1.0' }
  });
  const html = await response.text();
  const headMatch = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
  const headHtml = headMatch ? headMatch[1] : '';

  const expected = String(expectedMeta || '').trim();
  let metaMatched = false;
  let matchedTag = '';

  if (expected) {
    const contentMatch = expected.match(/content\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const needle = contentMatch ? (contentMatch[1] ?? contentMatch[2] ?? '').trim() : expected;
    if (needle && headHtml.includes(needle)) {
      metaMatched = true;
      const lineMatch = headHtml
        .split(/\r?\n/)
        .find((line) => line.includes(needle));
      matchedTag = lineMatch ? lineMatch.trim() : needle;
    }
  } else {
    metaMatched = Boolean(headMatch);
  }

  return {
    ok: response.ok,
    status: response.status,
    url: rawUrl,
    headFound: Boolean(headMatch),
    metaMatched,
    matchedTag
  };
}

function buildDnsGuide(customDomain, netlifySubdomainUrl) {
  if (!customDomain) return null;
  const domain = String(customDomain).trim().toLowerCase();
  const hostPart = netlifySubdomainUrl
    ? netlifySubdomainUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : 'your-site.netlify.app';
  const isApex = domain.split('.').length === 2;
  return isApex
    ? {
        domain,
        recordType: 'A / ALIAS',
        host: '@',
        value: '75.2.60.5',
        note: `Point apex domain ${domain} A record to 75.2.60.5 (Netlify load balancer), or set www CNAME to ${hostPart}.`
      }
    : {
        domain,
        recordType: 'CNAME',
        host: domain.split('.')[0],
        value: hostPart,
        note: `Point CNAME for ${domain} to ${hostPart} in your DNS provider.`
      };
}

module.exports = {
  NETLIFY_API_BASE,
  NetlifyApiError,
  buildDnsGuide,
  verifyTokenConnection,
  verifyLiveSiteMeta,
  listSites,
  createSite,
  setCustomDomain,
  deleteSite,
  deployHtmlToSite,
  createAndDeploySite
};
