const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_SETTINGS_PATH = path.join(__dirname, '..', 'data', 'settings.json');

function maskToken(token) {
  const str = String(token || '').trim();
  if (!str) return '';
  if (str.length <= 10) return '****';
  return `${str.slice(0, 6)}...${str.slice(-4)}`;
}

function readSettings(filePath = DEFAULT_SETTINGS_PATH) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (err) {
    if (err.code === 'ENOENT') {
      return {};
    }
    throw err;
  }
}

function writeSettings(nextSettings, filePath = DEFAULT_SETTINGS_PATH) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const current = readSettings(filePath);
  const merged = {
    ...current,
    ...nextSettings,
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(filePath, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

function getPublicSettings(filePath = DEFAULT_SETTINGS_PATH) {
  const settings = readSettings(filePath);
  const token = String(settings.netlifyToken || '').trim();
  return {
    hasToken: Boolean(token),
    tokenPreview: maskToken(token),
    defaultTheme: settings.defaultTheme || 'amber',
    defaultIndustry: settings.defaultIndustry || 'auto',
    defaultCountry: settings.defaultCountry || 'BD',
    defaultRobots: settings.defaultRobots || 'index, follow',
    updatedAt: settings.updatedAt || null
  };
}

function getSavedNetlifyToken(filePath = DEFAULT_SETTINGS_PATH) {
  const settings = readSettings(filePath);
  return String(settings.netlifyToken || '').trim();
}

module.exports = {
  DEFAULT_SETTINGS_PATH,
  maskToken,
  readSettings,
  writeSettings,
  getPublicSettings,
  getSavedNetlifyToken
};
