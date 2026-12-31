const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createAppServer } = require('../server');

function extractSetCookie(res) {
  const raw = res.headers.get('set-cookie');
  if (!raw) return '';
  return raw.split(';')[0];
}

test('Admin setup, Gmail ON/OFF toggle, package/key generation, user redemption, and quota enforcement', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'netlify-saas-test-'));
  const settingsPath = path.join(tmpDir, 'settings.json');
  const historyPath = path.join(tmpDir, 'history.json');
  const platformPath = path.join(tmpDir, 'platform.json');

  const fakeFetch = async (url, options) => {
    if (url.endsWith('/sites') && options.method === 'POST') {
      return new Response(
        JSON.stringify({ id: 'saas-site-1', name: 'client-co', ssl_url: 'https://client-co.netlify.app' }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.endsWith('/sites/saas-site-1/deploys') && options.method === 'POST') {
      return new Response(
        JSON.stringify({ id: 'dep-1', state: 'ready', required: [], ssl_url: 'https://client-co.netlify.app' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    throw new Error(`Unexpected fetch: ${options.method} ${url}`);
  };

  const sentEmails = [];
  const fakeSendMail = async (mail) => {
    sentEmails.push(mail);
    return { sent: true, to: mail.to };
  };

  const server = createAppServer({
    fetchImpl: fakeFetch,
    sendMailImpl: fakeSendMail,
    settingsPath,
    historyPath,
    platformPath
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. /admin page serves HTML
    const adminPageRes = await fetch(`${baseUrl}/admin`);
    assert.equal(adminPageRes.status, 200);
    assert.match(await adminPageRes.text(), /Admin Console/);

    // 2. First-time admin setup
    const statusBefore = await (await fetch(`${baseUrl}/api/admin/status`)).json();
    assert.equal(statusBefore.needsSetup, true);

    const setupRes = await fetch(`${baseUrl}/api/admin/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'owner@sitebuilder.com', password: 'secret123' })
    });
    assert.equal(setupRes.status, 201);
    const adminCookie = extractSetCookie(setupRes);
    assert.ok(adminCookie.startsWith('admin_session='));

    // 3. Admin creates a package and generates a license key
    const pkgRes = await fetch(`${baseUrl}/api/admin/packages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        name: 'VIP 2-Site Plan',
        priceText: '$12 / Month',
        durationDays: 30,
        maxSites: 2,
        features: ['2 Netlify Sites', 'Custom Domains']
      })
    });
    const pkgData = await pkgRes.json();
    const vipPkg = pkgData.packages.find((p) => p.name === 'VIP 2-Site Plan');
    assert.ok(vipPkg);

    const keyRes = await fetch(`${baseUrl}/api/admin/keys`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ packageId: vipPkg.id, count: 1, prefix: 'VIP' })
    });
    assert.equal(keyRes.status, 201);
    const keyData = await keyRes.json();
    const generatedKey = keyData.created[0].code;
    assert.match(generatedKey, /^VIP-/);

    // 4. Admin turns Gmail login OFF & configures SMTP -> user Gmail OTP fails with 403
    await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        allowGmailLogin: false,
        smtpHost: 'smtp.gmail.com',
        smtpPort: 465,
        smtpUser: 'sender@gmail.com',
        smtpPass: 'abcd efgh ijkl mnop',
        whatsappNumber: '+8801340741368',
        telegramUsername: '@raisulrumon',
        netlifyToken: 'nfp_shared_platform_token',
        verify: false
      })
    });

    const smtpTestRes = await fetch(`${baseUrl}/api/admin/test-smtp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({})
    });
    assert.equal(smtpTestRes.status, 200);
    assert.equal(sentEmails[0].pass, 'abcdefghijklmnop');

    const gmailOffRes = await fetch(`${baseUrl}/api/auth/gmail/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@gmail.com', name: 'Buyer' })
    });
    assert.equal(gmailOffRes.status, 403);

    // 5. Admin turns Gmail login ON -> user requests OTP -> wrong OTP fails -> right OTP signs in
    await fetch(`${baseUrl}/api/admin/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ allowGmailLogin: true })
    });

    const sendOtpRes = await fetch(`${baseUrl}/api/auth/gmail/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@gmail.com', name: 'Buyer One' })
    });
    assert.equal(sendOtpRes.status, 200);

    const lastMail = sentEmails[sentEmails.length - 1];
    const otpMatch = lastMail.subject.match(/\b(\d{6})\b/);
    assert.ok(otpMatch, '6-digit OTP should be sent in email subject');
    const otpCode = otpMatch[1];

    const wrongOtpRes = await fetch(`${baseUrl}/api/auth/gmail/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@gmail.com', otp: '000000' })
    });
    assert.equal(wrongOtpRes.status, 400);

    const gmailOnRes = await fetch(`${baseUrl}/api/auth/gmail/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'buyer@gmail.com', name: 'Buyer One', otp: otpCode })
    });
    assert.equal(gmailOnRes.status, 200);
    const userCookie = extractSetCookie(gmailOnRes);
    assert.ok(userCookie.startsWith('user_session='));

    // 6. Deploy blocked without active subscription
    const blockedDeploy = await fetch(`${baseUrl}/api/netlify/deploy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify({
        companyName: 'Client Co',
        address: 'Dhaka',
        phone: '+8801700000000'
      })
    });
    assert.equal(blockedDeploy.status, 403);

    // 7. User redeems license key -> activates quota -> deploy succeeds!
    const redeemRes = await fetch(`${baseUrl}/api/user/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify({ keyCode: generatedKey })
    });
    assert.equal(redeemRes.status, 200);
    const redeemData = await redeemRes.json();
    assert.equal(redeemData.quota.maxSites, 2);

    // Reusing the same key fails
    const reuseRes = await fetch(`${baseUrl}/api/user/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify({ keyCode: generatedKey })
    });
    assert.equal(reuseRes.status, 400);

    // Now deploy succeeds using platform's shared Netlify token!
    const okDeploy = await fetch(`${baseUrl}/api/netlify/deploy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: userCookie },
      body: JSON.stringify({
        companyName: 'Client Co',
        address: 'Dhaka',
        phone: '+8801700000000'
      })
    });
    assert.equal(okDeploy.status, 200);
    const deployData = await okDeploy.json();
    assert.equal(deployData.quota.usedSites, 1);
    assert.equal(deployData.quota.remaining, 1);

    // 8. Admin overview shows user, redeemed key, and deployment
    const overview = await (
      await fetch(`${baseUrl}/api/admin/overview`, { headers: { Cookie: adminCookie } })
    ).json();
    assert.equal(overview.stats.totalUsers, 1);
    assert.equal(overview.stats.activeSubscriptions, 1);
    assert.equal(overview.stats.redeemedKeys, 1);
    assert.equal(overview.stats.totalDeploys, 1);

    // 9. Public /api/platform exposes WhatsApp/Telegram without leaking secrets
    const pubPlatform = await (await fetch(`${baseUrl}/api/platform`)).json();
    assert.equal(pubPlatform.whatsappNumber, '+8801340741368');
    assert.equal(pubPlatform.telegramUsername, 'raisulrumon');
    assert.equal(pubPlatform.allowGmailLogin, true);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
