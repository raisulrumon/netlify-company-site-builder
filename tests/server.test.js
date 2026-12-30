const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createAppServer } = require('../server');
const { writePlatformData, readPlatformData } = require('../src/platform-store');

async function startTestServer(fetchImpl, { requireSubscriptionToDeploy = false } = {}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'netlify-builder-test-'));
  const settingsPath = path.join(tmpDir, 'settings.json');
  const historyPath = path.join(tmpDir, 'history.json');
  const platformPath = path.join(tmpDir, 'platform.json');
  const pData = readPlatformData(platformPath);
  pData.platformSettings.requireSubscriptionToDeploy = requireSubscriptionToDeploy;
  writePlatformData(pData, platformPath);
  const server = createAppServer({ fetchImpl, settingsPath, historyPath, platformPath });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  return {
    server,
    tmpDir,
    baseUrl: `http://127.0.0.1:${addr.port}`
  };
}

test('HTTP API serves static index.html, generates site HTML, and proxies Netlify deploy', async () => {
  const fakeFetch = async (url, options) => {
    if (url.endsWith('/sites') && options.method === 'POST') {
      return new Response(
        JSON.stringify({
          id: 'site-99',
          name: 'bengal-mart',
          ssl_url: 'https://bengal-mart.netlify.app',
          custom_domain: 'bengalmart.com'
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.endsWith('/sites/site-99/deploys') && options.method === 'POST') {
      return new Response(
        JSON.stringify({
          id: 'dep-99',
          state: 'ready',
          required: [],
          ssl_url: 'https://bengal-mart.netlify.app'
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    throw new Error(`Unexpected fetch: ${options.method} ${url}`);
  };

  const { server, tmpDir, baseUrl } = await startTestServer(fakeFetch);

  try {
    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.match(homeHtml, /Netlify Site Builder/);

    const genRes = await fetch(`${baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: 'Bengal Mart',
        address: 'Banani, Dhaka',
        phone: '+8801811000000',
        rawHeadTags: '<meta name="custom-verify" content="token-77">'
      })
    });
    assert.equal(genRes.status, 200);
    const genData = await genRes.json();
    assert.match(genData.headSection, /<meta name="custom-verify" content="token-77">/);

    const deployRes = await fetch(`${baseUrl}/api/netlify/deploy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Netlify-Token': 'nfp_demo'
      },
      body: JSON.stringify({
        companyName: 'Bengal Mart',
        address: 'Banani, Dhaka',
        phone: '+8801811000000',
        siteName: 'bengal-mart',
        customDomain: 'bengalmart.com',
        rawHeadTags: '<meta name="custom-verify" content="token-77">'
      })
    });
    assert.equal(deployRes.status, 200);
    const deployData = await deployRes.json();
    assert.equal(deployData.site.url, 'https://bengal-mart.netlify.app');
    assert.equal(deployData.dnsGuide.domain, 'bengalmart.com');
    assert.equal(deployData.dnsGuide.recordType, 'A / ALIAS');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Settings API persists Netlify token and allows deploying without sending token header', async () => {
  const seenAuthHeaders = [];
  const fakeFetch = async (url, options) => {
    seenAuthHeaders.push(options.headers.Authorization);
    if (url.includes('/sites?') && options.method === 'GET') {
      return new Response(JSON.stringify([{ id: 's1', name: 'existing', ssl_url: 'https://existing.netlify.app' }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    if (url.endsWith('/sites') && options.method === 'POST') {
      return new Response(
        JSON.stringify({ id: 's2', name: 'build-safe', ssl_url: 'https://build-safe.netlify.app' }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.endsWith('/sites/s2/deploys') && options.method === 'POST') {
      return new Response(
        JSON.stringify({ id: 'd2', state: 'ready', required: [], ssl_url: 'https://build-safe.netlify.app' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    throw new Error(`Unexpected fetch: ${options.method} ${url}`);
  };

  const { server, tmpDir, baseUrl } = await startTestServer(fakeFetch);

  try {
    const initialRes = await fetch(`${baseUrl}/api/settings`);
    const initial = await initialRes.json();
    assert.equal(initial.hasToken, false);

    const saveRes = await fetch(`${baseUrl}/api/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        netlifyToken: 'nfp_saved_secret_123456',
        defaultTheme: 'amber'
      })
    });
    assert.equal(saveRes.status, 200);
    const saved = await saveRes.json();
    assert.equal(saved.hasToken, true);
    assert.equal(saved.verifiedSiteCount, 1);
    assert.doesNotMatch(saved.tokenPreview, /nfp_saved_secret_123456/);

    // Deploy WITHOUT X-Netlify-Token header or token in body
    const deployRes = await fetch(`${baseUrl}/api/netlify/deploy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: 'Build Safe Engineering',
        address: 'Naya Paltan, Dhaka',
        phone: '+8801340741368',
        siteName: 'build-safe'
      })
    });
    assert.equal(deployRes.status, 200);
    assert.ok(seenAuthHeaders.every((h) => h === 'Bearer nfp_saved_secret_123456'));

    const delRes = await fetch(`${baseUrl}/api/settings/token`, { method: 'DELETE' });
    const afterDel = await delRes.json();
    assert.equal(afterDel.hasToken, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Host History records deployments and supports verify, delete, and clear', async () => {
  const fakeFetch = async (url, options) => {
    if (url.endsWith('/user')) {
      return new Response(JSON.stringify({ full_name: 'Raisul', email: 'r@example.com' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    if (url.includes('/sites?') && options.method === 'GET') {
      return new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (url.endsWith('/sites') && options.method === 'POST') {
      return new Response(
        JSON.stringify({ id: 's-hist', name: 'build-safe', ssl_url: 'https://build-safe.netlify.app' }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.endsWith('/sites/s-hist/deploys') && options.method === 'POST') {
      return new Response(
        JSON.stringify({ id: 'd-hist', state: 'ready', required: [], ssl_url: 'https://build-safe.netlify.app' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url === 'https://build-safe.netlify.app') {
      return new Response(
        '<html><head><meta name="facebook-domain-verification" content="3n5eiy1440z60eqo1xmlb5tt23idix"></head></html>',
        { status: 200, headers: { 'Content-Type': 'text/html' } }
      );
    }
    throw new Error(`Unexpected fetch: ${options.method} ${url}`);
  };

  const { server, tmpDir, baseUrl } = await startTestServer(fakeFetch);

  try {
    const verifyRes = await fetch(`${baseUrl}/api/netlify/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Netlify-Token': 'nfp_ok' },
      body: JSON.stringify({})
    });
    assert.equal(verifyRes.status, 200);
    const verifyData = await verifyRes.json();
    assert.equal(verifyData.connected, true);

    const deployRes = await fetch(`${baseUrl}/api/netlify/deploy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Netlify-Token': 'nfp_ok' },
      body: JSON.stringify({
        companyName: 'Build Safe Engineering',
        address: 'Naya Paltan, Dhaka',
        phone: '+8801340741368',
        rawHeadTags: '<meta name="facebook-domain-verification" content="3n5eiy1440z60eqo1xmlb5tt23idix" />'
      })
    });
    assert.equal(deployRes.status, 200);
    const deployData = await deployRes.json();
    assert.ok(deployData.historyRecord.id);

    const histRes = await fetch(`${baseUrl}/api/history`);
    const histData = await histRes.json();
    assert.equal(histData.items.length, 1);
    assert.equal(histData.items[0].companyName, 'Build Safe Engineering');

    const liveRes = await fetch(`${baseUrl}/api/verify-live`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: 'https://build-safe.netlify.app',
        expectedMeta: '<meta name="facebook-domain-verification" content="3n5eiy1440z60eqo1xmlb5tt23idix" />'
      })
    });
    const liveData = await liveRes.json();
    assert.equal(liveData.ok, true);
    assert.equal(liveData.metaMatched, true);

    const delOneRes = await fetch(`${baseUrl}/api/history/${encodeURIComponent(deployData.historyRecord.id)}`, {
      method: 'DELETE'
    });
    const delOneData = await delOneRes.json();
    assert.equal(delOneData.items.length, 0);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
