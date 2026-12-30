const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DEFAULT_HISTORY_PATH = path.join(__dirname, '..', 'data', 'history.json');

function readHistory(filePath = DEFAULT_HISTORY_PATH) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

function writeHistory(items, filePath = DEFAULT_HISTORY_PATH) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(items, null, 2), 'utf8');
  return items;
}

function appendHistoryEntry(entry, filePath = DEFAULT_HISTORY_PATH) {
  const current = readHistory(filePath);
  const record = {
    id: entry.id || crypto.randomUUID(),
    deployedAt: entry.deployedAt || new Date().toISOString(),
    companyName: String(entry.companyName || ''),
    address: String(entry.address || ''),
    phone: String(entry.phone || ''),
    email: String(entry.email || ''),
    country: String(entry.country || 'BD'),
    einTaxId: String(entry.einTaxId || ''),
    regNumber: String(entry.regNumber || ''),
    tagline: String(entry.tagline || ''),
    variant: String(entry.variant || 'executive'),
    industry: String(entry.industry || 'auto'),
    theme: String(entry.theme || 'amber'),
    rawHeadTags: String(entry.rawHeadTags || ''),
    siteId: String(entry.siteId || ''),
    siteName: String(entry.siteName || ''),
    siteUrl: String(entry.siteUrl || ''),
    customDomain: entry.customDomain ? String(entry.customDomain) : null,
    deployId: String(entry.deployId || ''),
    deployUrl: String(entry.deployUrl || ''),
    userId: String(entry.userId || ''),
    userEmail: String(entry.userEmail || '')
  };

  const next = [record, ...current].slice(0, 500);
  writeHistory(next, filePath);
  return record;
}

function deleteHistoryEntry(id, filePath = DEFAULT_HISTORY_PATH) {
  const current = readHistory(filePath);
  const next = current.filter((item) => item.id !== id);
  writeHistory(next, filePath);
  return next;
}

function clearHistory(filePath = DEFAULT_HISTORY_PATH) {
  writeHistory([], filePath);
  return [];
}

module.exports = {
  DEFAULT_HISTORY_PATH,
  readHistory,
  appendHistoryEntry,
  deleteHistoryEntry,
  clearHistory
};
