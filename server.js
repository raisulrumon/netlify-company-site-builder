const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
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
const {
  DEFAULT_PLATFORM_PATH,
  readPlatformData,
  writePlatformData,
  hashPassword,
  verifyPassword,
  ensureSessionSecret,
  signSessionToken,
  verifySessionToken,
  parseCookies,
  formatLicenseKeyCode,
  sanitizeUser,
  getUserQuotaStatus,
  redeemKeyForUser,
  getPublicPlatformConfig,
  getSafeAdminPlatformSettings,
  createOtpStore
} = require('./src/platform-store');
const { sendSmtpEmail } = require('./src/smtp-mailer');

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

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders
  });
  res.end(body);
}

function buildCookieHeader(name, value, maxAgeSeconds = 60 * 60 * 24 * 7) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}`;
}

function clearCookieHeader(name) {
  return `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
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

function extractToken(req, body, settingsPath = DEFAULT_SETTINGS_PATH, { allowSaved = true } = {}) {
  const headerToken = req.headers['x-netlify-token'];
  if (headerToken && String(headerToken).trim()) {
    return String(headerToken).trim();
  }
  if (body && body.token && String(body.token).trim()) {
    return String(body.token).trim();
  }
  if (allowSaved) {
    const savedToken = getSavedNetlifyToken(settingsPath);
    if (savedToken) {
      return savedToken;
    }
  }
  if (process.env.NETLIFY_AUTH_TOKEN) {
    return process.env.NETLIFY_AUTH_TOKEN;
  }
  return '';
}

function serveStaticFile(reqPath, res) {
  let safePath = reqPath;
  if (reqPath === '/') safePath = '/index.html';
  else if (reqPath === '/admin' || reqPath === '/admin/') safePath = '/admin.html';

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

function getAuthenticatedSession(req, cookieName, expectedRole, platformPath) {
  const cookies = parseCookies(req);
  const rawToken = cookies[cookieName];
  if (!rawToken) return null;
  const secret = ensureSessionSecret(platformPath);
  const decoded = verifySessionToken(rawToken, secret);
  if (!decoded || decoded.role !== expectedRole) return null;
  return decoded;
}

function createAppServer({
  fetchImpl = fetch,
  sendMailImpl = sendSmtpEmail,
  settingsPath = DEFAULT_SETTINGS_PATH,
  historyPath = DEFAULT_HISTORY_PATH,
  platformPath = DEFAULT_PLATFORM_PATH
} = {}) {
  const otpStore = createOtpStore();
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    try {
      if (pathname === '/api/health' && req.method === 'GET') {
        sendJson(res, 200, { ok: true });
        return;
      }

      // ===== Public Platform & Packages =====
      if (pathname === '/api/platform' && req.method === 'GET') {
        sendJson(res, 200, getPublicPlatformConfig(platformPath));
        return;
      }

      // ===== User Authentication & Dashboard =====
      if (pathname === '/api/auth/me' && req.method === 'GET') {
        const session = getAuthenticatedSession(req, 'user_session', 'user', platformPath);
        if (!session) {
          sendJson(res, 200, { user: null, quota: null });
          return;
        }
        const data = readPlatformData(platformPath);
        const user = data.users.find((u) => u.id === session.userId);
        if (!user) {
          sendJson(res, 200, { user: null, quota: null });
          return;
        }
        sendJson(res, 200, { user: sanitizeUser(user), quota: getUserQuotaStatus(user) });
        return;
      }

      if (pathname === '/api/auth/register' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const data = readPlatformData(platformPath);
        if (!data.platformSettings.allowEmailSignup) {
          sendJson(res, 403, { error: 'Email registration is disabled by Admin.' });
          return;
        }
        const name = String(body.name || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (!name || !email || password.length < 6) {
          sendJson(res, 400, { error: 'Name, valid email, and password (min 6 chars) are required.' });
          return;
        }
        if (data.users.some((u) => u.email === email)) {
          sendJson(res, 409, { error: 'An account with this email already exists.' });
          return;
        }

        const { salt, hash } = hashPassword(password);
        const newUser = {
          id: crypto.randomUUID(),
          name,
          email,
          authProvider: 'email',
          passwordHash: hash,
          salt,
          status: 'active',
          subscription: null,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        };
        data.users.unshift(newUser);
        writePlatformData(data, platformPath);

        const secret = ensureSessionSecret(platformPath);
        const token = signSessionToken(
          { role: 'user', userId: newUser.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 },
          secret
        );
        sendJson(
          res,
          201,
          { user: sanitizeUser(newUser), quota: getUserQuotaStatus(newUser) },
          { 'Set-Cookie': buildCookieHeader('user_session', token) }
        );
        return;
      }

      if (pathname === '/api/auth/login' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        const data = readPlatformData(platformPath);
        const user = data.users.find((u) => u.email === email);
        if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
          sendJson(res, 401, { error: 'Invalid email or password.' });
          return;
        }
        if (user.status === 'suspended') {
          sendJson(res, 403, { error: 'Your account is suspended. Please contact admin.' });
          return;
        }
        user.lastLoginAt = new Date().toISOString();
        writePlatformData(data, platformPath);

        const secret = ensureSessionSecret(platformPath);
        const token = signSessionToken(
          { role: 'user', userId: user.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 },
          secret
        );
        sendJson(
          res,
          200,
          { user: sanitizeUser(user), quota: getUserQuotaStatus(user) },
          { 'Set-Cookie': buildCookieHeader('user_session', token) }
        );
        return;
      }

      if (pathname === '/api/auth/gmail/send-otp' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const data = readPlatformData(platformPath);
        const ps = data.platformSettings;

        if (!ps.allowGmailLogin) {
          sendJson(res, 403, { error: 'Gmail Sign-In is currently turned OFF by Admin.' });
          return;
        }

        const email = String(body.email || '').trim().toLowerCase();
        const name = String(body.name || '').trim();
        if (!/^[^\s@]+@(gmail\.com|googlemail\.com)$/i.test(email)) {
          sendJson(res, 400, { error: 'Please enter a valid @gmail.com address.' });
          return;
        }

        const existingUser = data.users.find((u) => u.email === email);
        if (existingUser && existingUser.status === 'suspended') {
          sendJson(res, 403, { error: 'Your account is suspended. Please contact admin.' });
          return;
        }

        if (!ps.smtpUser || !ps.smtpPass) {
          sendJson(res, 400, {
            error: 'Gmail SMTP is not configured in /admin Settings yet. Please ask Admin to add Gmail SMTP & App Password.'
          });
          return;
        }

        const otpCode = otpStore.issue(email, name);
        const brand = ps.brandName || 'Netlify Site Builder';
        await sendMailImpl({
          host: ps.smtpHost || 'smtp.gmail.com',
          port: Number(ps.smtpPort || 465),
          user: ps.smtpUser,
          pass: ps.smtpPass,
          fromName: ps.smtpFromName || brand,
          to: email,
          subject: `${otpCode} is your ${brand} verification code`,
          html: `
            <div style="font-family:Segoe UI,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
              <h2 style="margin:0 0 12px;color:#0f172a;">${brand} Verification Code</h2>
              <p style="color:#475569;font-size:15px;">Use this 6-digit OTP code to sign in with your Gmail account:</p>
              <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#4f46e5;background:#eef2ff;padding:14px 20px;border-radius:10px;text-align:center;margin:18px 0;">
                ${otpCode}
              </div>
              <p style="color:#64748b;font-size:13px;">This code expires in 10 minutes. If you didn't request this, ignore this email.</p>
            </div>
          `
        });

        sendJson(res, 200, { sent: true, email });
        return;
      }

      if (pathname === '/api/auth/gmail/verify-otp' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const data = readPlatformData(platformPath);
        if (!data.platformSettings.allowGmailLogin) {
          sendJson(res, 403, { error: 'Gmail Sign-In is currently turned OFF by Admin.' });
          return;
        }

        const email = String(body.email || '').trim().toLowerCase();
        const otp = String(body.otp || '').trim();
        if (!/^[^\s@]+@(gmail\.com|googlemail\.com)$/i.test(email)) {
          sendJson(res, 400, { error: 'Please enter a valid @gmail.com address.' });
          return;
        }

        const check = otpStore.verify(email, otp);
        if (!check.ok) {
          sendJson(res, 400, { error: check.error });
          return;
        }

        const fallbackName = String(body.name || check.name || '').trim();
        let user = data.users.find((u) => u.email === email);
        if (user && user.status === 'suspended') {
          sendJson(res, 403, { error: 'Your account is suspended. Please contact admin.' });
          return;
        }
        if (!user) {
          user = {
            id: crypto.randomUUID(),
            name: fallbackName || email.split('@')[0],
            email,
            authProvider: 'gmail',
            passwordHash: '',
            salt: '',
            status: 'active',
            subscription: null,
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
          };
          data.users.unshift(user);
        } else {
          user.lastLoginAt = new Date().toISOString();
          user.authProvider = 'gmail';
          if (fallbackName && !user.name) user.name = fallbackName;
        }

        writePlatformData(data, platformPath);
        const secret = ensureSessionSecret(platformPath);
        const token = signSessionToken(
          { role: 'user', userId: user.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 },
          secret
        );
        sendJson(
          res,
          200,
          { user: sanitizeUser(user), quota: getUserQuotaStatus(user) },
          { 'Set-Cookie': buildCookieHeader('user_session', token) }
        );
        return;
      }

      if (pathname === '/api/auth/logout' && req.method === 'POST') {
        sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookieHeader('user_session') });
        return;
      }

      if (pathname === '/api/user/redeem' && req.method === 'POST') {
        const session = getAuthenticatedSession(req, 'user_session', 'user', platformPath);
        if (!session) {
          sendJson(res, 401, { error: 'Please sign in first to activate a license key.' });
          return;
        }
        const body = await readJsonBody(req);
        const result = redeemKeyForUser(session.userId, body.keyCode, platformPath);
        sendJson(res, 200, {
          ...result,
          quota: getUserQuotaStatus({ ...result.user, subscription: result.subscription })
        });
        return;
      }

      if (pathname === '/api/user/history' && req.method === 'GET') {
        const session = getAuthenticatedSession(req, 'user_session', 'user', platformPath);
        if (!session) {
          sendJson(res, 401, { error: 'Sign in required.' });
          return;
        }
        const items = readHistory(historyPath).filter((item) => item.userId === session.userId);
        sendJson(res, 200, { items });
        return;
      }

      // ===== Admin Authentication & Panel APIs =====
      if (pathname === '/api/admin/status' && req.method === 'GET') {
        const data = readPlatformData(platformPath);
        const adminSession = getAuthenticatedSession(req, 'admin_session', 'admin', platformPath);
        sendJson(res, 200, {
          needsSetup: !data.admin,
          authenticated: Boolean(adminSession && data.admin),
          adminEmail: adminSession && data.admin ? data.admin.email : null
        });
        return;
      }

      if (pathname === '/api/admin/setup' && req.method === 'POST') {
        const data = readPlatformData(platformPath);
        if (data.admin) {
          sendJson(res, 409, { error: 'Admin account already configured. Please sign in.' });
          return;
        }
        const body = await readJsonBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (!email || password.length < 6) {
          sendJson(res, 400, { error: 'Valid admin email and password (min 6 chars) are required.' });
          return;
        }
        const { salt, hash } = hashPassword(password);
        data.admin = { email, passwordHash: hash, salt, createdAt: new Date().toISOString() };
        writePlatformData(data, platformPath);

        const secret = ensureSessionSecret(platformPath);
        const token = signSessionToken(
          { role: 'admin', email, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 },
          secret
        );
        sendJson(
          res,
          201,
          { authenticated: true, adminEmail: email },
          { 'Set-Cookie': buildCookieHeader('admin_session', token) }
        );
        return;
      }

      if (pathname === '/api/admin/login' && req.method === 'POST') {
        const data = readPlatformData(platformPath);
        if (!data.admin) {
          sendJson(res, 400, { error: 'No admin account exists yet. Please complete first-time setup.' });
          return;
        }
        const body = await readJsonBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (email !== data.admin.email || !verifyPassword(password, data.admin.salt, data.admin.passwordHash)) {
          sendJson(res, 401, { error: 'Invalid admin email or password.' });
          return;
        }
        const secret = ensureSessionSecret(platformPath);
        const token = signSessionToken(
          { role: 'admin', email, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 },
          secret
        );
        sendJson(
          res,
          200,
          { authenticated: true, adminEmail: email },
          { 'Set-Cookie': buildCookieHeader('admin_session', token) }
        );
        return;
      }

      if (pathname === '/api/admin/logout' && req.method === 'POST') {
        sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookieHeader('admin_session') });
        return;
      }

      if (pathname.startsWith('/api/admin/')) {
        const adminSession = getAuthenticatedSession(req, 'admin_session', 'admin', platformPath);
        const data = readPlatformData(platformPath);
        if (!adminSession || !data.admin) {
          sendJson(res, 401, { error: 'Admin authentication required.' });
          return;
        }

        if (pathname === '/api/admin/overview' && req.method === 'GET') {
          const history = readHistory(historyPath);
          const users = data.users.map((u) => ({
            ...sanitizeUser(u),
            quota: getUserQuotaStatus(u)
          }));
          const activeSubs = users.filter((u) => u.quota.active).length;
          const unusedKeys = data.keys.filter((k) => k.status === 'unused').length;
          const redeemedKeys = data.keys.filter((k) => k.status === 'redeemed').length;

          sendJson(res, 200, {
            stats: {
              totalUsers: users.length,
              activeSubscriptions: activeSubs,
              totalPackages: data.packages.length,
              unusedKeys,
              redeemedKeys,
              totalDeploys: history.length
            },
            platformSettings: getSafeAdminPlatformSettings(data.platformSettings),
            packages: data.packages,
            keys: data.keys,
            users,
            history,
            netlifySettings: getPublicSettings(settingsPath)
          });
          return;
        }

        if (pathname === '/api/admin/change-password' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const newEmail = String(body.email || data.admin.email).trim().toLowerCase();
          const newPassword = String(body.newPassword || '');
          if (newPassword.length < 6) {
            sendJson(res, 400, { error: 'New password must be at least 6 characters.' });
            return;
          }
          const { salt, hash } = hashPassword(newPassword);
          data.admin = { ...data.admin, email: newEmail, passwordHash: hash, salt };
          writePlatformData(data, platformPath);
          sendJson(res, 200, { ok: true, adminEmail: newEmail });
          return;
        }

        if (pathname === '/api/admin/settings' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const ps = data.platformSettings;
          if (typeof body.brandName === 'string' && body.brandName.trim()) ps.brandName = body.brandName.trim();
          if (typeof body.allowGmailLogin === 'boolean') ps.allowGmailLogin = body.allowGmailLogin;
          if (typeof body.allowEmailSignup === 'boolean') ps.allowEmailSignup = body.allowEmailSignup;
          if (typeof body.requireSubscriptionToDeploy === 'boolean') {
            ps.requireSubscriptionToDeploy = body.requireSubscriptionToDeploy;
          }
          if (typeof body.allowSharedNetlifyToken === 'boolean') {
            ps.allowSharedNetlifyToken = body.allowSharedNetlifyToken;
          }
          if (typeof body.maintenanceMode === 'boolean') ps.maintenanceMode = body.maintenanceMode;
          if (typeof body.whatsappNumber === 'string') ps.whatsappNumber = body.whatsappNumber.trim();
          if (typeof body.telegramUsername === 'string') {
            ps.telegramUsername = body.telegramUsername.trim().replace(/^@/, '');
          }
          if (typeof body.contactNote === 'string') ps.contactNote = body.contactNote.trim();
          if (typeof body.smtpHost === 'string' && body.smtpHost.trim()) ps.smtpHost = body.smtpHost.trim();
          if (body.smtpPort) ps.smtpPort = Number(body.smtpPort) || 465;
          if (typeof body.smtpUser === 'string') ps.smtpUser = body.smtpUser.trim();
          if (typeof body.smtpPass === 'string' && body.smtpPass.trim()) {
            ps.smtpPass = body.smtpPass.replace(/\s+/g, '');
          }
          if (typeof body.smtpFromName === 'string' && body.smtpFromName.trim()) {
            ps.smtpFromName = body.smtpFromName.trim();
          }

          if (typeof body.netlifyToken === 'string' && body.netlifyToken.trim()) {
            const cleanToken = body.netlifyToken.trim();
            if (body.verify !== false) {
              await listSites(cleanToken, fetchImpl);
            }
            writeSettings({ netlifyToken: cleanToken }, settingsPath);
          }

          writePlatformData(data, platformPath);
          sendJson(res, 200, {
            platformSettings: getSafeAdminPlatformSettings(data.platformSettings),
            netlifySettings: getPublicSettings(settingsPath)
          });
          return;
        }

        if (pathname === '/api/admin/test-smtp' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const ps = data.platformSettings;
          const smtpHost = String(body.smtpHost || ps.smtpHost || 'smtp.gmail.com').trim();
          const smtpPort = Number(body.smtpPort || ps.smtpPort || 465);
          const smtpUser = String(body.smtpUser || ps.smtpUser || '').trim();
          const smtpPass = String(body.smtpPass || ps.smtpPass || '').replace(/\s+/g, '');
          const smtpFromName = String(body.smtpFromName || ps.smtpFromName || ps.brandName || 'Netlify Site Builder').trim();
          const testTo = String(body.testTo || smtpUser).trim();

          await sendMailImpl({
            host: smtpHost,
            port: smtpPort,
            user: smtpUser,
            pass: smtpPass,
            fromName: smtpFromName,
            to: testTo,
            subject: `${smtpFromName} — SMTP Test Successful`,
            html: `<p>Your Gmail SMTP configuration is working! OTP emails will be sent from <strong>${smtpUser}</strong>.</p>`
          });
          sendJson(res, 200, { sent: true, to: testTo });
          return;
        }

        if (pathname === '/api/admin/packages' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const name = String(body.name || '').trim();
          const priceText = String(body.priceText || '').trim();
          const durationDays = Number(body.durationDays || 30);
          const maxSites = Number(body.maxSites || 5);
          if (!name || !priceText) {
            sendJson(res, 400, { error: 'Package name and price text are required.' });
            return;
          }
          const features = Array.isArray(body.features)
            ? body.features.map((f) => String(f).trim()).filter(Boolean)
            : String(body.features || '')
                .split(/\r?\n/)
                .map((f) => f.trim())
                .filter(Boolean);

          if (body.id) {
            const existing = data.packages.find((p) => p.id === body.id);
            if (!existing) {
              sendJson(res, 404, { error: 'Package not found.' });
              return;
            }
            existing.name = name;
            existing.priceText = priceText;
            existing.durationDays = Math.max(1, durationDays);
            existing.maxSites = Math.max(1, maxSites);
            existing.badge = String(body.badge || '').trim();
            existing.features = features;
            existing.active = body.active !== false;
          } else {
            data.packages.push({
              id: `pkg-${crypto.randomBytes(4).toString('hex')}`,
              name,
              priceText,
              durationDays: Math.max(1, durationDays),
              maxSites: Math.max(1, maxSites),
              badge: String(body.badge || '').trim(),
              features,
              active: body.active !== false
            });
          }
          writePlatformData(data, platformPath);
          sendJson(res, 200, { packages: data.packages });
          return;
        }

        if (pathname.startsWith('/api/admin/packages/') && req.method === 'DELETE') {
          const pkgId = decodeURIComponent(pathname.slice('/api/admin/packages/'.length));
          data.packages = data.packages.filter((p) => p.id !== pkgId);
          writePlatformData(data, platformPath);
          sendJson(res, 200, { packages: data.packages });
          return;
        }

        if (pathname === '/api/admin/keys' && req.method === 'POST') {
          const body = await readJsonBody(req);
          const pkg = data.packages.find((p) => p.id === body.packageId);
          if (!pkg) {
            sendJson(res, 400, { error: 'Please select a valid subscription package.' });
            return;
          }
          const count = Math.min(50, Math.max(1, Number(body.count || 1)));
          const durationDays = Math.max(1, Number(body.durationDays || pkg.durationDays));
          const maxSites = Math.max(1, Number(body.maxSites || pkg.maxSites));
          const prefix = String(body.prefix || 'NSB').trim();
          const note = String(body.note || '').trim();

          const created = [];
          for (let i = 0; i < count; i += 1) {
            let code = formatLicenseKeyCode(prefix);
            while (data.keys.some((k) => k.code === code)) {
              code = formatLicenseKeyCode(prefix);
            }
            const keyObj = {
              code,
              packageId: pkg.id,
              packageName: pkg.name,
              durationDays,
              maxSites,
              note,
              status: 'unused',
              createdAt: new Date().toISOString(),
              redeemedBy: null,
              redeemedByUserId: null,
              redeemedAt: null
            };
            data.keys.unshift(keyObj);
            created.push(keyObj);
          }
          writePlatformData(data, platformPath);
          sendJson(res, 201, { created, keys: data.keys });
          return;
        }

        if (pathname.startsWith('/api/admin/keys/') && req.method === 'PATCH') {
          const code = decodeURIComponent(pathname.slice('/api/admin/keys/'.length)).toUpperCase();
          const body = await readJsonBody(req);
          const keyObj = data.keys.find((k) => k.code.toUpperCase() === code);
          if (!keyObj) {
            sendJson(res, 404, { error: 'License key not found.' });
            return;
          }
          if (['unused', 'revoked'].includes(body.status)) {
            keyObj.status = body.status;
          }
          writePlatformData(data, platformPath);
          sendJson(res, 200, { key: keyObj, keys: data.keys });
          return;
        }

        if (pathname.startsWith('/api/admin/keys/') && req.method === 'DELETE') {
          const code = decodeURIComponent(pathname.slice('/api/admin/keys/'.length)).toUpperCase();
          data.keys = data.keys.filter((k) => k.code.toUpperCase() !== code);
          writePlatformData(data, platformPath);
          sendJson(res, 200, { keys: data.keys });
          return;
        }

        if (pathname.startsWith('/api/admin/users/') && req.method === 'PATCH') {
          const userId = decodeURIComponent(pathname.slice('/api/admin/users/'.length));
          const body = await readJsonBody(req);
          const user = data.users.find((u) => u.id === userId);
          if (!user) {
            sendJson(res, 404, { error: 'User not found.' });
            return;
          }
          if (['active', 'suspended'].includes(body.status)) {
            user.status = body.status;
          }
          if (body.assignPackageId) {
            const pkg = data.packages.find((p) => p.id === body.assignPackageId);
            if (!pkg) {
              sendJson(res, 400, { error: 'Package not found.' });
              return;
            }
            const days = Math.max(1, Number(body.durationDays || pkg.durationDays));
            const maxSites = Math.max(1, Number(body.maxSites || pkg.maxSites));
            user.subscription = {
              packageId: pkg.id,
              packageName: pkg.name,
              maxSites,
              usedSites: Number(body.resetUsage ? 0 : user.subscription?.usedSites || 0),
              activatedAt: new Date().toISOString(),
              expiresAt: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
              keyCode: 'ADMIN-GRANTED'
            };
          } else if (body.clearSubscription) {
            user.subscription = null;
          }
          writePlatformData(data, platformPath);
          sendJson(res, 200, {
            user: { ...sanitizeUser(user), quota: getUserQuotaStatus(user) }
          });
          return;
        }

        if (pathname.startsWith('/api/admin/users/') && req.method === 'DELETE') {
          const userId = decodeURIComponent(pathname.slice('/api/admin/users/'.length));
          data.users = data.users.filter((u) => u.id !== userId);
          writePlatformData(data, platformPath);
          sendJson(res, 200, { ok: true });
          return;
        }
      }

      // ===== History & Verification =====
      if (pathname === '/api/history' && req.method === 'GET') {
        const userSession = getAuthenticatedSession(req, 'user_session', 'user', platformPath);
        const adminSession = getAuthenticatedSession(req, 'admin_session', 'admin', platformPath);
        const allItems = readHistory(historyPath);
        const items =
          adminSession || !userSession
            ? allItems
            : allItems.filter((item) => !item.userId || item.userId === userSession.userId);
        sendJson(res, 200, { items });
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
        const pData = readPlatformData(platformPath);
        const token = extractToken(req, body, settingsPath, {
          allowSaved: pData.platformSettings.allowSharedNetlifyToken !== false
        });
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
        const pData = readPlatformData(platformPath);
        const token = extractToken(req, body, settingsPath, {
          allowSaved: pData.platformSettings.allowSharedNetlifyToken !== false
        });
        const sites = await listSites(token, fetchImpl);
        sendJson(res, 200, { sites });
        return;
      }

      if (pathname === '/api/netlify/deploy' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const pData = readPlatformData(platformPath);
        const adminSession = getAuthenticatedSession(req, 'admin_session', 'admin', platformPath);
        const userSession = getAuthenticatedSession(req, 'user_session', 'user', platformPath);

        if (pData.platformSettings.maintenanceMode && !adminSession) {
          sendJson(res, 503, { error: 'Platform is currently in maintenance mode.' });
          return;
        }

        let activeUser = null;
        if (userSession) {
          activeUser = pData.users.find((u) => u.id === userSession.userId) || null;
        }

        if (pData.platformSettings.requireSubscriptionToDeploy && !adminSession) {
          if (!activeUser) {
            sendJson(res, 401, {
              error: 'Please sign in and activate a subscription plan before deploying.',
              code: 'AUTH_REQUIRED'
            });
            return;
          }
          const quota = getUserQuotaStatus(activeUser);
          if (!quota.active) {
            sendJson(res, 403, {
              error: `${quota.reason}. Activate a license key or contact us on WhatsApp / Telegram.`,
              code: 'SUBSCRIPTION_REQUIRED',
              quota
            });
            return;
          }
        }

        const token = extractToken(req, body, settingsPath, {
          allowSaved: pData.platformSettings.allowSharedNetlifyToken !== false || Boolean(adminSession)
        });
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

        let updatedQuota = null;
        if (activeUser && activeUser.subscription) {
          if (!body.siteId) {
            activeUser.subscription.usedSites = Number(activeUser.subscription.usedSites || 0) + 1;
            writePlatformData(pData, platformPath);
          }
          updatedQuota = getUserQuotaStatus(activeUser);
        }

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
            deployUrl: result.deploy.deployUrl,
            userId: activeUser?.id || '',
            userEmail: activeUser?.email || ''
          },
          historyPath
        );
        sendJson(res, 200, {
          ...result,
          dnsGuide,
          historyRecord,
          quota: updatedQuota,
          headSection: generated.headSection,
          sha1: generated.sha1
        });
        return;
      }

      if (pathname === '/api/netlify/domain' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const pData = readPlatformData(platformPath);
        const token = extractToken(req, body, settingsPath, {
          allowSaved: pData.platformSettings.allowSharedNetlifyToken !== false
        });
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
        const pData = readPlatformData(platformPath);
        const token = extractToken(req, body, settingsPath, {
          allowSaved: pData.platformSettings.allowSharedNetlifyToken !== false
        });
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
