const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {
  createAndDeploySite,
  verifyTokenConnection,
  verifyLiveSiteMeta,
  listSites,
  setCustomDomain,
  buildDnsGuide,
  NetlifyApiError
} = require('../src/netlify-client');

function mockJsonResponse(status, body) {
  return new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

test('createAndDeploySite creates a site, attaches custom domain, and uploads index.html via SHA1', async () => {
  const html = '<!DOCTYPE html><html><head></head><body>Hi</body></html>';
  const expectedSha1 = crypto.createHash('sha1').update(html, 'utf8').digest('hex');
  const calls = [];

  const fakeFetch = async (url, options) => {
    calls.push({ url, method: options.method, body: options.body, headers: options.headers });

    if (url.endsWith('/sites') && options.method === 'POST') {
      const parsed = JSON.parse(options.body);
      assert.equal(parsed.name, 'acme-dhaka');
      assert.equal(parsed.custom_domain, 'acme.com.bd');
      return mockJsonResponse(201, {
        id: 'site-123',
        name: 'acme-dhaka',
        ssl_url: 'https://acme-dhaka.netlify.app',
        custom_domain: 'acme.com.bd',
        admin_url: 'https://app.netlify.com/sites/acme-dhaka'
      });
    }

    if (url.endsWith('/sites/site-123/deploys') && options.method === 'POST') {
      const parsed = JSON.parse(options.body);
      assert.equal(parsed.files['/index.html'], expectedSha1);
      return mockJsonResponse(200, {
        id: 'deploy-456',
        state: 'ready',
        required: [expectedSha1],
        ssl_url: 'https://acme-dhaka.netlify.app',
        deploy_ssl_url: 'https://deploy-456--acme-dhaka.netlify.app'
      });
    }

    if (url.endsWith('/deploys/deploy-456/files/index.html') && options.method === 'PUT') {
      assert.equal(options.headers['Content-Type'], 'application/octet-stream');
      assert.equal(Buffer.from(options.body).toString('utf8'), html);
      return mockJsonResponse(200, { id: 'file-ok' });
    }

    throw new Error(`Unexpected fetch: ${options.method} ${url}`);
  };

  const result = await createAndDeploySite(
    'nfp_test_token',
    {
      siteName: 'Acme Dhaka!',
      customDomain: 'ACME.COM.BD',
      html
    },
    fakeFetch
  );

  assert.equal(calls.length, 3);
  assert.equal(result.site.id, 'site-123');
  assert.equal(result.site.customDomain, 'acme.com.bd');
  assert.equal(result.deploy.deployId, 'deploy-456');
  assert.equal(result.deploy.sha1, expectedSha1);
});

test('listSites normalizes returned site records and throws on missing token', async () => {
  await assert.rejects(() => listSites(''), NetlifyApiError);

  const fakeFetch = async () =>
    mockJsonResponse(200, [
      {
        id: 's1',
        name: 'site-one',
        ssl_url: 'https://site-one.netlify.app',
        custom_domain: 'one.example.com'
      }
    ]);

  const sites = await listSites('nfp_abc', fakeFetch);
  assert.equal(sites.length, 1);
  assert.equal(sites[0].customDomain, 'one.example.com');
});

test('setCustomDomain sends PATCH request and buildDnsGuide gives A vs CNAME guidance', async () => {
  const fakeFetch = async (url, options) => {
    assert.equal(options.method, 'PATCH');
    assert.match(url, /\/sites\/s1$/);
    return mockJsonResponse(200, {
      id: 's1',
      name: 'site-one',
      ssl_url: 'https://site-one.netlify.app',
      custom_domain: 'shop.example.com'
    });
  };

  const updated = await setCustomDomain('nfp_abc', 's1', 'SHOP.EXAMPLE.COM', fakeFetch);
  assert.equal(updated.custom_domain, 'shop.example.com');

  const subGuide = buildDnsGuide('shop.example.com', 'https://site-one.netlify.app');
  assert.equal(subGuide.recordType, 'CNAME');
  assert.equal(subGuide.value, 'site-one.netlify.app');

  const apexGuide = buildDnsGuide('example.com', 'https://site-one.netlify.app');
  assert.equal(apexGuide.recordType, 'A / ALIAS');
  assert.equal(apexGuide.value, '75.2.60.5');
});

test('verifyTokenConnection returns user profile and verifyLiveSiteMeta detects meta tag in <head>', async () => {
  const fakeNetlifyFetch = async (url) => {
    if (url.endsWith('/user')) {
      return mockJsonResponse(200, { full_name: 'Raisul Rumon', email: 'r@example.com', slug: 'raisul' });
    }
    if (url.includes('/sites?')) {
      return mockJsonResponse(200, [{ id: 's1', name: 'one', ssl_url: 'https://one.netlify.app' }]);
    }
    throw new Error(`Unexpected: ${url}`);
  };

  const conn = await verifyTokenConnection('nfp_ok', fakeNetlifyFetch);
  assert.equal(conn.connected, true);
  assert.equal(conn.user.fullName, 'Raisul Rumon');
  assert.equal(conn.siteCount, 1);

  const fakePageFetch = async () =>
    new Response(
      '<!DOCTYPE html><html><head><meta name="facebook-domain-verification" content="3n5eiy1440z60eqo1xmlb5tt23idix"></head><body>OK</body></html>',
      { status: 200, headers: { 'Content-Type': 'text/html' } }
    );

  const liveCheck = await verifyLiveSiteMeta(
    'example.netlify.app',
    '<meta name="facebook-domain-verification" content="3n5eiy1440z60eqo1xmlb5tt23idix" />',
    fakePageFetch
  );
  assert.equal(liveCheck.ok, true);
  assert.equal(liveCheck.url, 'https://example.netlify.app');
  assert.equal(liveCheck.metaMatched, true);
});
