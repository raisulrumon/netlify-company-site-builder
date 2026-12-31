const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DEFAULT_PLATFORM_PATH = path.join(__dirname, '..', 'data', 'platform.json');

function createDefaultPackages() {
  return [
    {
      id: 'pkg-starter',
      name: 'Starter Plan',
      priceText: '$9 / Month (৳990)',
      durationDays: 30,
      maxSites: 5,
      badge: 'Popular for Small Business',
      features: [
        'Up to 5 Live Netlify Websites',
        'All 4 Layout Variants & 12 Business Categories',
        'HTML <head> Meta Tag Verification',
        'Custom Domain Support & Host History'
      ],
      active: true
    },
    {
      id: 'pkg-pro',
      name: 'Pro Business',
      priceText: '$19 / Month (৳1,990)',
      durationDays: 30,
      maxSites: 25,
      badge: 'Best Value',
      features: [
        'Up to 25 Live Netlify Websites',
        'Priority Live Site & Meta Tag Verification',
        'All Themes, Categories & Tax/EIN Fields',
        'WhatsApp & Telegram Direct Support'
      ],
      active: true
    },
    {
      id: 'pkg-agency',
      name: 'Agency Unlimited',
      priceText: '$49 / Year (৳4,990)',
      durationDays: 365,
      maxSites: 999,
      badge: 'Agency',
      features: [
        'Up to 999 Netlify Websites (Multi-Domain)',
        'Unlimited Re-deploys & Updates',
        'Full Client History & Export Tools',
        '1-Year Priority Support'
      ],
      active: true
    }
  ];
}

function createInitialData() {
  return {
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    admin: null,
    platformSettings: {
      brandName: 'Netlify Site Builder',
      allowGmailLogin: true,
      allowEmailSignup: true,
      requireSubscriptionToDeploy: true,
      allowSharedNetlifyToken: true,
      maintenanceMode: false,
      whatsappNumber: '+8801340741368',
      telegramUsername: 'raisulrumon',
      contactNote:
        'To purchase a subscription or license key, contact us directly on WhatsApp or Telegram. No payment gateway required — instant manual activation!',
      smtpHost: 'smtp.gmail.com',
      smtpPort: 465,
      smtpUser: '',
      smtpPass: '',
      smtpFromName: 'Netlify Site Builder'
    },
    packages: createDefaultPackages(),
    keys: [],
    users: []
  };
}

function readPlatformData(filePath = DEFAULT_PLATFORM_PATH) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    const base = createInitialData();
    return {
      ...base,
      ...parsed,
      platformSettings: {
        ...base.platformSettings,
        ...(parsed.platformSettings || {})
      },
      packages: Array.isArray(parsed.packages) ? parsed.packages : base.packages,
      keys: Array.isArray(parsed.keys) ? parsed.keys : [],
      users: Array.isArray(parsed.users) ? parsed.users : []
    };
  } catch (err) {
    if (err.code === 'ENOENT') {
      return createInitialData();
    }
    throw err;
  }
}

function writePlatformData(data, filePath = DEFAULT_PLATFORM_PATH) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  return data;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  if (!password || !salt || !expectedHash) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function ensureSessionSecret(filePath = DEFAULT_PLATFORM_PATH) {
  const data = readPlatformData(filePath);
  if (!data.sessionSecret) {
    data.sessionSecret = crypto.randomBytes(32).toString('hex');
    writePlatformData(data, filePath);
  }
  return data.sessionSecret;
}

function signSessionToken(payload, secret) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifySessionToken(token, secret) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (decoded.exp && Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers?.cookie || '';
  const map = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      map[k] = decodeURIComponent(v);
    }
  }
  return map;
}

function formatLicenseKeyCode(prefix = 'NSB') {
  const seg = () => crypto.randomBytes(2).toString('hex').toUpperCase();
  const cleanPrefix = String(prefix || 'NSB')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6) || 'NSB';
  return `${cleanPrefix}-${seg()}-${seg()}-${seg()}`;
}

function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    authProvider: user.authProvider || 'email',
    status: user.status || 'active',
    subscription: user.subscription || null,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt
  };
}

function isSubscriptionActive(user) {
  if (!user || user.status === 'suspended') return false;
  const sub = user.subscription;
  if (!sub || !sub.packageId) return false;
  if (sub.expiresAt && new Date(sub.expiresAt).getTime() < Date.now()) {
    return false;
  }
  return true;
}

function getUserQuotaStatus(user) {
  if (!user) {
    return { active: false, reason: 'Not signed in', usedSites: 0, maxSites: 0, remaining: 0 };
  }
  if (user.status === 'suspended') {
    return { active: false, reason: 'Account suspended by admin', usedSites: 0, maxSites: 0, remaining: 0 };
  }
  const sub = user.subscription;
  if (!sub || !sub.packageId) {
    return { active: false, reason: 'No active subscription plan', usedSites: 0, maxSites: 0, remaining: 0 };
  }
  if (sub.expiresAt && new Date(sub.expiresAt).getTime() < Date.now()) {
    return {
      active: false,
      reason: 'Subscription expired',
      usedSites: sub.usedSites || 0,
      maxSites: sub.maxSites || 0,
      remaining: 0
    };
  }
  const used = Number(sub.usedSites || 0);
  const max = Number(sub.maxSites || 0);
  const remaining = Math.max(0, max - used);
  return {
    active: remaining > 0,
    reason: remaining > 0 ? 'Active' : 'Site limit reached for your current plan',
    usedSites: used,
    maxSites: max,
    remaining
  };
}

function redeemKeyForUser(userId, keyCode, filePath = DEFAULT_PLATFORM_PATH) {
  const data = readPlatformData(filePath);
  const cleanCode = String(keyCode || '').trim().toUpperCase();
  if (!cleanCode) {
    throw new Error('License key is required.');
  }

  const user = data.users.find((u) => u.id === userId);
  if (!user) {
    throw new Error('User account not found.');
  }
  if (user.status === 'suspended') {
    throw new Error('Your account is suspended. Please contact admin.');
  }

  const keyObj = data.keys.find((k) => k.code.toUpperCase() === cleanCode);
  if (!keyObj) {
    throw new Error('Invalid license key.');
  }
  if (keyObj.status === 'revoked') {
    throw new Error('This license key has been revoked by admin.');
  }
  if (keyObj.status === 'redeemed') {
    throw new Error('This license key has already been redeemed.');
  }

  const pkg = data.packages.find((p) => p.id === keyObj.packageId);
  const durationDays = Number(keyObj.durationDays || pkg?.durationDays || 30);
  const maxSites = Number(keyObj.maxSites || pkg?.maxSites || 5);
  const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString();

  user.subscription = {
    packageId: keyObj.packageId,
    packageName: keyObj.packageName || pkg?.name || 'Subscription Plan',
    maxSites,
    usedSites: 0,
    activatedAt: new Date().toISOString(),
    expiresAt,
    keyCode: keyObj.code
  };

  keyObj.status = 'redeemed';
  keyObj.redeemedBy = user.email;
  keyObj.redeemedByUserId = user.id;
  keyObj.redeemedAt = new Date().toISOString();

  writePlatformData(data, filePath);
  return { user: sanitizeUser(user), subscription: user.subscription };
}

function getPublicPlatformConfig(filePath = DEFAULT_PLATFORM_PATH) {
  const data = readPlatformData(filePath);
  const s = data.platformSettings;
  const smtpConfigured = Boolean(String(s.smtpUser || '').trim() && String(s.smtpPass || '').trim());
  return {
    brandName: s.brandName || 'Netlify Site Builder',
    allowGmailLogin: Boolean(s.allowGmailLogin),
    smtpConfigured,
    allowEmailSignup: Boolean(s.allowEmailSignup),
    requireSubscriptionToDeploy: Boolean(s.requireSubscriptionToDeploy),
    allowSharedNetlifyToken: Boolean(s.allowSharedNetlifyToken),
    maintenanceMode: Boolean(s.maintenanceMode),
    whatsappNumber: s.whatsappNumber || '',
    telegramUsername: s.telegramUsername || '',
    contactNote: s.contactNote || '',
    packages: data.packages.filter((p) => p.active !== false)
  };
}

function getSafeAdminPlatformSettings(platformSettings = {}) {
  const hasSmtpPass = Boolean(String(platformSettings.smtpPass || '').trim());
  const { smtpPass, ...rest } = platformSettings;
  return {
    ...rest,
    hasSmtpPass,
    smtpConfigured: Boolean(String(platformSettings.smtpUser || '').trim() && hasSmtpPass)
  };
}

function createOtpStore() {
  const map = new Map();
  return {
    issue(email, name = '') {
      const normalized = String(email || '').trim().toLowerCase();
      const code = String(crypto.randomInt(100000, 1000000));
      map.set(normalized, {
        code,
        name: String(name || '').trim(),
        expiresAt: Date.now() + 10 * 60 * 1000,
        attempts: 0
      });
      return code;
    },
    verify(email, submittedCode) {
      const normalized = String(email || '').trim().toLowerCase();
      const entry = map.get(normalized);
      if (!entry) {
        return { ok: false, error: 'No verification code found. Please request a new OTP code.' };
      }
      if (Date.now() > entry.expiresAt) {
        map.delete(normalized);
        return { ok: false, error: 'Verification code expired. Please request a new OTP code.' };
      }
      entry.attempts += 1;
      if (entry.attempts > 5) {
        map.delete(normalized);
        return { ok: false, error: 'Too many wrong attempts. Please request a new OTP code.' };
      }
      const a = Buffer.from(entry.code);
      const b = Buffer.from(String(submittedCode || '').trim());
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return { ok: false, error: 'Invalid 6-digit OTP code.' };
      }
      map.delete(normalized);
      return { ok: true, name: entry.name };
    }
  };
}

module.exports = {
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
  isSubscriptionActive,
  getUserQuotaStatus,
  redeemKeyForUser,
  getPublicPlatformConfig,
  getSafeAdminPlatformSettings,
  createOtpStore
};
