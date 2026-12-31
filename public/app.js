const LOCAL_SETTINGS_KEY = 'netlify_builder_local_settings';
const LOCAL_HISTORY_KEY = 'netlify_builder_local_history';

const state = {
  html: '',
  headSection: '',
  sites: [],
  history: [],
  platform: null,
  currentUser: null,
  userQuota: null,
  emailAuthMode: 'login',
  lastDeployedUrl: '',
  lastDeployedMeta: '',
  localToken: '',
  settings: {
    hasToken: false,
    tokenPreview: '',
    defaultTheme: 'amber',
    defaultIndustry: 'auto',
    defaultCountry: 'BD'
  }
};

const els = {
  form: document.getElementById('siteForm'),
  companyName: document.getElementById('companyName'),
  address: document.getElementById('address'),
  phone: document.getElementById('phone'),
  email: document.getElementById('email'),
  einTaxId: document.getElementById('einTaxId'),
  regNumber: document.getElementById('regNumber'),
  tagline: document.getElementById('tagline'),
  variant: document.getElementById('variant'),
  industry: document.getElementById('industry'),
  theme: document.getElementById('theme'),
  country: document.getElementById('country'),
  officeHours: document.getElementById('officeHours'),
  metaTitle: document.getElementById('metaTitle'),
  metaDescription: document.getElementById('metaDescription'),
  metaKeywords: document.getElementById('metaKeywords'),
  metaRobots: document.getElementById('metaRobots'),
  customMetaRows: document.getElementById('customMetaRows'),
  addMetaRowBtn: document.getElementById('addMetaRowBtn'),
  rawHeadTags: document.getElementById('rawHeadTags'),
  applyMetaBtn: document.getElementById('applyMetaBtn'),
  deployMode: document.getElementById('deployMode'),
  siteNameField: document.getElementById('siteNameField'),
  siteName: document.getElementById('siteName'),
  existingSiteField: document.getElementById('existingSiteField'),
  existingSiteSelect: document.getElementById('existingSiteSelect'),
  customDomain: document.getElementById('customDomain'),
  deployBtn: document.getElementById('deployBtn'),
  statusBanner: document.getElementById('statusBanner'),
  connectCheckBanner: document.getElementById('connectCheckBanner'),
  testConnectionBtn: document.getElementById('testConnectionBtn'),
  verifyLiveRow: document.getElementById('verifyLiveRow'),
  verifyLiveBtn: document.getElementById('verifyLiveBtn'),
  verifyLiveResult: document.getElementById('verifyLiveResult'),
  previewFrame: document.getElementById('previewFrame'),
  previewTitlePill: document.getElementById('previewTitlePill'),
  headCodeView: document.getElementById('headCodeView'),
  downloadHtmlBtn: document.getElementById('downloadHtmlBtn'),
  openNewTabBtn: document.getElementById('openNewTabBtn'),
  copyHeadBtn: document.getElementById('copyHeadBtn'),
  copyFullHtmlBtn: document.getElementById('copyFullHtmlBtn'),
  openHistoryTopBtn: document.getElementById('openHistoryTopBtn'),
  historyCountTop: document.getElementById('historyCountTop'),
  historyCountTab: document.getElementById('historyCountTab'),
  historySearch: document.getElementById('historySearch'),
  clearHistoryBtn: document.getElementById('clearHistoryBtn'),
  historyList: document.getElementById('historyList'),
  refreshSitesBtn: document.getElementById('refreshSitesBtn'),
  sitesList: document.getElementById('sitesList'),
  // Settings UI
  openSettingsBtn: document.getElementById('openSettingsBtn'),
  configureApiInlineBtn: document.getElementById('configureApiInlineBtn'),
  apiStatusDot: document.getElementById('apiStatusDot'),
  apiStatusText: document.getElementById('apiStatusText'),
  savedApiBanner: document.getElementById('savedApiBanner'),
  savedApiSummary: document.getElementById('savedApiSummary'),
  settingsModal: document.getElementById('settingsModal'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  cancelSettingsBtn: document.getElementById('cancelSettingsBtn'),
  settingsTokenInput: document.getElementById('settingsTokenInput'),
  toggleSettingsTokenBtn: document.getElementById('toggleSettingsTokenBtn'),
  settingsTokenHint: document.getElementById('settingsTokenHint'),
  settingsDefaultTheme: document.getElementById('settingsDefaultTheme'),
  settingsDefaultIndustry: document.getElementById('settingsDefaultIndustry'),
  settingsDefaultCountry: document.getElementById('settingsDefaultCountry'),
  settingsStatusBanner: document.getElementById('settingsStatusBanner'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  testModalConnectionBtn: document.getElementById('testModalConnectionBtn'),
  clearTokenBtn: document.getElementById('clearTokenBtn'),
  // User Dashboard, Gmail Auth & Pricing
  openPricingBtn: document.getElementById('openPricingBtn'),
  openAccountBtn: document.getElementById('openAccountBtn'),
  userStatusDot: document.getElementById('userStatusDot'),
  userStatusText: document.getElementById('userStatusText'),
  accountModal: document.getElementById('accountModal'),
  closeAccountBtn: document.getElementById('closeAccountBtn'),
  authSection: document.getElementById('authSection'),
  gmailLoginBox: document.getElementById('gmailLoginBox'),
  gmailDisabledNotice: document.getElementById('gmailDisabledNotice'),
  gmailStep1: document.getElementById('gmailStep1'),
  gmailStep2: document.getElementById('gmailStep2'),
  gmailAddressInput: document.getElementById('gmailAddressInput'),
  gmailNameInput: document.getElementById('gmailNameInput'),
  gmailSendOtpBtn: document.getElementById('gmailSendOtpBtn'),
  gmailOtpSentNote: document.getElementById('gmailOtpSentNote'),
  gmailOtpInput: document.getElementById('gmailOtpInput'),
  gmailVerifyOtpBtn: document.getElementById('gmailVerifyOtpBtn'),
  gmailBackBtn: document.getElementById('gmailBackBtn'),
  tabEmailLoginBtn: document.getElementById('tabEmailLoginBtn'),
  tabEmailSignupBtn: document.getElementById('tabEmailSignupBtn'),
  emailAuthForm: document.getElementById('emailAuthForm'),
  signupNameField: document.getElementById('signupNameField'),
  authNameInput: document.getElementById('authNameInput'),
  authEmailInput: document.getElementById('authEmailInput'),
  authPasswordInput: document.getElementById('authPasswordInput'),
  emailAuthSubmitBtn: document.getElementById('emailAuthSubmitBtn'),
  userDashboardSection: document.getElementById('userDashboardSection'),
  dashUserName: document.getElementById('dashUserName'),
  dashUserEmail: document.getElementById('dashUserEmail'),
  dashAvatar: document.getElementById('dashAvatar'),
  userLogoutBtn: document.getElementById('userLogoutBtn'),
  dashPlanName: document.getElementById('dashPlanName'),
  dashPlanBadge: document.getElementById('dashPlanBadge'),
  dashKpiUsed: document.getElementById('dashKpiUsed'),
  dashKpiRemaining: document.getElementById('dashKpiRemaining'),
  dashKpiDays: document.getElementById('dashKpiDays'),
  dashQuotaPercent: document.getElementById('dashQuotaPercent'),
  dashQuotaFill: document.getElementById('dashQuotaFill'),
  dashQuotaText: document.getElementById('dashQuotaText'),
  dashExpiryText: document.getElementById('dashExpiryText'),
  dashContactActions: document.getElementById('dashContactActions'),
  dashRecentSites: document.getElementById('dashRecentSites'),
  dashRefreshSitesBtn: document.getElementById('dashRefreshSitesBtn'),
  openPricingFromAuthBtn: document.getElementById('openPricingFromAuthBtn'),
  redeemKeyInput: document.getElementById('redeemKeyInput'),
  redeemKeyBtn: document.getElementById('redeemKeyBtn'),
  openPricingFromDashBtn: document.getElementById('openPricingFromDashBtn'),
  accountStatusBanner: document.getElementById('accountStatusBanner'),
  pricingModal: document.getElementById('pricingModal'),
  closePricingBtn: document.getElementById('closePricingBtn'),
  pricingContactNote: document.getElementById('pricingContactNote'),
  pricingGrid: document.getElementById('pricingGrid'),
  pricingActivateBtn: document.getElementById('pricingActivateBtn')
};

function showBanner(el, type, htmlContent) {
  el.className = `status-banner ${type}`;
  el.innerHTML = htmlContent;
  el.classList.remove('hidden');
}

function showStatus(type, htmlContent) {
  showBanner(els.statusBanner, type, htmlContent);
}

function showSettingsStatus(type, htmlContent) {
  showBanner(els.settingsStatusBanner, type, htmlContent);
}

function showAccountStatus(type, htmlContent) {
  showBanner(els.accountStatusBanner, type, htmlContent);
}

async function loadPlatformAndUser() {
  try {
    const [platRes, meRes] = await Promise.all([fetch('/api/platform'), fetch('/api/auth/me')]);
    if (platRes.ok) {
      state.platform = await platRes.json();
      renderPlatformControls();
    }
    if (meRes.ok) {
      const me = await meRes.json();
      state.currentUser = me.user;
      state.userQuota = me.quota;
      renderUserAccountState();
    }
  } catch {
    // Non-fatal
  }
}

function renderPlatformControls() {
  const p = state.platform;
  if (!p) return;
  const gmailOn = Boolean(p.allowGmailLogin);
  els.gmailLoginBox.classList.toggle('hidden', !gmailOn);
  els.gmailDisabledNotice.classList.toggle('hidden', gmailOn);
  els.tabEmailSignupBtn.classList.toggle('hidden', !p.allowEmailSignup);
  if (p.contactNote) {
    els.pricingContactNote.textContent = p.contactNote;
  }
  renderPricingPackages();
}

function renderUserAccountState() {
  const user = state.currentUser;
  const quota = state.userQuota;
  if (!user) {
    els.userStatusDot.className = 'status-dot offline';
    els.userStatusText.textContent = 'Sign In / Dashboard';
    els.authSection.classList.remove('hidden');
    els.userDashboardSection.classList.add('hidden');
    return;
  }

  els.userStatusDot.className = 'status-dot online';
  els.userStatusText.textContent = quota?.active
    ? `${user.name} (${quota.remaining} left)`
    : `${user.name} (No Plan)`;

  els.authSection.classList.add('hidden');
  els.userDashboardSection.classList.remove('hidden');
  els.dashUserName.textContent = user.name;
  els.dashUserEmail.textContent = `${user.email} • Signed in via ${user.authProvider || 'email'}`;

  const parts = String(user.name || user.email || 'U').trim().split(/\s+/);
  const initials = parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : parts[0].slice(0, 2).toUpperCase();
  if (els.dashAvatar) els.dashAvatar.textContent = initials;

  const sub = user.subscription;
  if (sub && sub.packageName) {
    const used = Number(sub.usedSites || 0);
    const max = Number(sub.maxSites || 0);
    const remaining = Number(quota?.remaining ?? Math.max(0, max - used));
    const pct = max > 0 ? Math.min(100, Math.round((used / max) * 100)) : 0;
    const daysLeft = sub.expiresAt
      ? Math.max(0, Math.ceil((new Date(sub.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : null;

    els.dashPlanName.textContent = sub.packageName;
    els.dashPlanBadge.textContent = quota?.active ? 'Active Plan' : quota?.reason || 'Expired';
    els.dashPlanBadge.className = quota?.active ? 'dash-badge' : 'dash-badge inactive';
    if (els.dashKpiUsed) els.dashKpiUsed.textContent = String(used);
    if (els.dashKpiRemaining) els.dashKpiRemaining.textContent = String(remaining);
    if (els.dashKpiDays) els.dashKpiDays.textContent = daysLeft !== null ? `${daysLeft}d left` : 'Active';
    if (els.dashQuotaPercent) els.dashQuotaPercent.textContent = `${pct}% used`;
    els.dashQuotaFill.style.width = `${pct}%`;
    els.dashQuotaText.textContent = `${used} / ${max} sites deployed`;
    els.dashExpiryText.textContent = sub.expiresAt ? `Expires: ${new Date(sub.expiresAt).toLocaleDateString()}` : '';
  } else {
    els.dashPlanName.textContent = 'No Active Plan';
    els.dashPlanBadge.textContent = 'Free Preview';
    els.dashPlanBadge.className = 'dash-badge inactive';
    if (els.dashKpiUsed) els.dashKpiUsed.textContent = '0';
    if (els.dashKpiRemaining) els.dashKpiRemaining.textContent = '0';
    if (els.dashKpiDays) els.dashKpiDays.textContent = 'Inactive';
    if (els.dashQuotaPercent) els.dashQuotaPercent.textContent = '0% used';
    els.dashQuotaFill.style.width = '0%';
    els.dashQuotaText.textContent = 'Activate a license key to start hosting';
    els.dashExpiryText.textContent = '';
  }

  renderDashboardContactButtons();
  loadUserDashboardSites();
}

function renderDashboardContactButtons() {
  if (!els.dashContactActions || !state.platform) return;
  const p = state.platform;
  const waDigits = String(p.whatsappNumber || '').replace(/[^\d]/g, '');
  const tgUser = String(p.telegramUsername || '').replace(/^@/, '');
  const emailTag = state.currentUser?.email ? ` (${state.currentUser.email})` : '';
  const msg = `Hello! I want to activate or renew my subscription key${emailTag}.`;

  let html = '';
  if (waDigits) {
    html += `<a href="https://wa.me/${escapeUi(waDigits)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-whatsapp">WhatsApp &nearr;</a>`;
  }
  if (tgUser) {
    html += `<a href="https://t.me/${escapeUi(tgUser)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-telegram">Telegram (@${escapeUi(tgUser)}) &nearr;</a>`;
  }
  els.dashContactActions.innerHTML = html;
}

async function loadUserDashboardSites() {
  if (!els.dashRecentSites || !state.currentUser) return;
  try {
    const res = await fetch('/api/user/history');
    if (!res.ok) return;
    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];
    if (items.length === 0) {
      els.dashRecentSites.innerHTML = '<div class="empty-mini">No websites deployed from this account yet.</div>';
      return;
    }
    els.dashRecentSites.innerHTML = '';
    items.slice(0, 8).forEach((item) => {
      const row = document.createElement('div');
      row.className = 'dash-site-row';
      row.innerHTML = `
        <div>
          <strong>${escapeUi(item.companyName || item.siteName)}</strong>
          <a href="${escapeUi(item.siteUrl)}" target="_blank" rel="noopener noreferrer">${escapeUi(item.customDomain || item.siteUrl)} &nearr;</a>
        </div>
        <button type="button" class="btn btn-sm btn-secondary dash-load-site">Load</button>
      `;
      row.querySelector('.dash-load-site').addEventListener('click', () => {
        els.companyName.value = item.companyName || '';
        els.address.value = item.address || '';
        els.phone.value = item.phone || '';
        els.email.value = item.email || '';
        els.einTaxId.value = item.einTaxId || '';
        els.regNumber.value = item.regNumber || '';
        els.tagline.value = item.tagline || '';
        if (item.variant) els.variant.value = item.variant;
        if (item.industry) els.industry.value = item.industry;
        if (item.theme) els.theme.value = item.theme;
        if (item.country) els.country.value = item.country;
        els.rawHeadTags.value = item.rawHeadTags || '';
        els.customDomain.value = item.customDomain || '';
        generatePreview();
        els.accountModal.classList.add('hidden');
        activateTab('preview');
      });
      els.dashRecentSites.appendChild(row);
    });
  } catch {
    // Non-fatal
  }
}

function renderPricingPackages() {
  const p = state.platform;
  if (!p || !Array.isArray(p.packages)) return;
  const waDigits = String(p.whatsappNumber || '').replace(/[^\d]/g, '');
  const tgUser = String(p.telegramUsername || '').replace(/^@/, '');
  const buyerEmail = state.currentUser?.email ? ` (My Email: ${state.currentUser.email})` : '';

  els.pricingGrid.innerHTML = p.packages
    .map((pkg) => {
      const orderText = `Hello! I want to buy the ${pkg.name} (${pkg.priceText}, ${pkg.maxSites} sites / ${pkg.durationDays} days)${buyerEmail}. Please send me a license key.`;
      const waUrl = waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(orderText)}` : '';
      const tgUrl = tgUser ? `https://t.me/${encodeURIComponent(tgUser)}` : '';
      return `
        <div class="pkg-card">
          <div>
            ${pkg.badge ? `<span class="url-pill">${escapeUi(pkg.badge)}</span>` : ''}
            <h3 style="margin-top:0.45rem;">${escapeUi(pkg.name)}</h3>
            <div class="pkg-price">${escapeUi(pkg.priceText)}</div>
            <p class="hint" style="margin-bottom:0.7rem;">${pkg.maxSites} Websites &bull; ${pkg.durationDays} Days</p>
            <ul class="pkg-features">
              ${(pkg.features || []).map((f) => `<li>${escapeUi(f)}</li>`).join('')}
            </ul>
          </div>
          <div class="order-btns">
            ${
              waUrl
                ? `<a href="${escapeUi(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-whatsapp">Order on WhatsApp &nearr;</a>`
                : ''
            }
            ${
              tgUrl
                ? `<a href="${escapeUi(tgUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-telegram">Order on Telegram (@${escapeUi(tgUser)}) &nearr;</a>`
                : ''
            }
          </div>
        </div>`;
    })
    .join('');
}

function escapeUi(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getLocalBackup() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_SETTINGS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveLocalBackup(patch) {
  const merged = { ...getLocalBackup(), ...patch };
  localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(merged));
}

function getEffectiveClientHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (state.localToken) {
    headers['X-Netlify-Token'] = state.localToken;
  }
  return headers;
}

function renderApiConnectionStatus() {
  const { hasToken, tokenPreview } = state.settings;
  if (hasToken) {
    els.apiStatusDot.className = 'status-dot online';
    els.apiStatusText.textContent = `Settings (${tokenPreview})`;
    els.savedApiBanner.classList.add('connected');
    els.savedApiSummary.innerHTML = `Netlify API Saved (<strong>${escapeUi(tokenPreview)}</strong>) &mdash; Ready to deploy.`;
    els.configureApiInlineBtn.textContent = 'Settings';
    els.settingsTokenHint.innerHTML = `Saved token: <code>${escapeUi(tokenPreview)}</code>. Leave blank to keep existing token, or paste a new one to replace it.`;
  } else {
    els.apiStatusDot.className = 'status-dot offline';
    els.apiStatusText.textContent = 'Settings (Setup API)';
    els.savedApiBanner.classList.remove('connected');
    els.savedApiSummary.innerHTML = 'No Netlify API token saved yet. Save it once in <strong>Settings</strong>.';
    els.configureApiInlineBtn.textContent = 'Setup API';
    els.settingsTokenHint.innerHTML = 'Stored persistently in server settings (<code>data/settings.json</code>).';
  }
}

async function loadSettings({ applyDefaults = false } = {}) {
  const local = getLocalBackup();
  if (local.netlifyToken) {
    state.localToken = local.netlifyToken;
  }
  try {
    const res = await fetch('/api/settings');
    if (!res.ok) return;
    const data = await res.json();
    state.settings = data;
    if (!data.hasToken && state.localToken) {
      state.settings.hasToken = true;
      state.settings.tokenPreview = `${state.localToken.slice(0, 6)}...${state.localToken.slice(-4)}`;
    }
    const effectiveTheme = data.serverless && local.defaultTheme ? local.defaultTheme : data.defaultTheme;
    const effectiveIndustry = data.serverless && local.defaultIndustry ? local.defaultIndustry : data.defaultIndustry;
    const effectiveCountry = data.serverless && local.defaultCountry ? local.defaultCountry : data.defaultCountry;
    els.settingsDefaultTheme.value = effectiveTheme || 'amber';
    els.settingsDefaultIndustry.value = effectiveIndustry || 'auto';
    els.settingsDefaultCountry.value = effectiveCountry || 'BD';
    if (applyDefaults) {
      if (effectiveTheme) els.theme.value = effectiveTheme;
      if (effectiveIndustry) els.industry.value = effectiveIndustry;
      if (effectiveCountry) els.country.value = effectiveCountry;
    }
    renderApiConnectionStatus();
  } catch {
    // Non-fatal
  }
}

function openSettingsModal() {
  els.settingsStatusBanner.classList.add('hidden');
  els.settingsTokenInput.value = '';
  els.settingsModal.classList.remove('hidden');
}

function closeSettingsModal() {
  els.settingsModal.classList.add('hidden');
}

async function saveSettings() {
  const tokenVal = els.settingsTokenInput.value.trim();
  const payload = {
    defaultTheme: els.settingsDefaultTheme.value,
    defaultIndustry: els.settingsDefaultIndustry.value,
    defaultCountry: els.settingsDefaultCountry.value
  };
  if (tokenVal) {
    payload.netlifyToken = tokenVal;
    payload.verify = true;
  }

  els.saveSettingsBtn.disabled = true;
  showSettingsStatus('info', tokenVal ? 'Verifying token with Netlify and saving...' : 'Saving settings...');

  try {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to save settings.');
    }

    state.settings = data;
    if (tokenVal) {
      state.localToken = tokenVal;
      saveLocalBackup({
        netlifyToken: tokenVal,
        defaultTheme: payload.defaultTheme,
        defaultIndustry: payload.defaultIndustry,
        defaultCountry: payload.defaultCountry
      });
    } else {
      saveLocalBackup({
        defaultTheme: payload.defaultTheme,
        defaultIndustry: payload.defaultIndustry,
        defaultCountry: payload.defaultCountry
      });
    }
    els.theme.value = data.defaultTheme || els.theme.value;
    els.industry.value = data.defaultIndustry || els.industry.value;
    els.country.value = data.defaultCountry || els.country.value;
    els.settingsTokenInput.value = '';
    renderApiConnectionStatus();
    generatePreview();

    const verifiedMsg =
      typeof data.verifiedSiteCount === 'number'
        ? ` Connection verified (${data.verifiedSiteCount} Netlify site(s)).`
        : '';
    showSettingsStatus('success', `Settings saved permanently!${verifiedMsg}`);

    if (data.hasToken) {
      fetchNetlifySites({ silentIfEmpty: true });
    }
  } catch (err) {
    showSettingsStatus('error', `Could not save settings: ${escapeUi(err.message)}`);
  } finally {
    els.saveSettingsBtn.disabled = false;
  }
}

async function clearSavedToken() {
  els.clearTokenBtn.disabled = true;
  try {
    const res = await fetch('/api/settings/token', { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to clear token.');
    state.settings = data;
    state.localToken = '';
    saveLocalBackup({ netlifyToken: '' });
    state.sites = [];
    renderApiConnectionStatus();
    renderSitesDropdown();
    renderSitesList();
    showSettingsStatus('info', 'Saved Netlify API token removed.');
  } catch (err) {
    showSettingsStatus('error', escapeUi(err.message));
  } finally {
    els.clearTokenBtn.disabled = false;
  }
}

async function checkNetlifyConnection({ targetBanner, buttonEl, overrideToken = '' }) {
  buttonEl.disabled = true;
  showBanner(targetBanner, 'info', 'Checking Netlify API connection...');

  try {
    const headers = getEffectiveClientHeaders();
    if (overrideToken) {
      headers['X-Netlify-Token'] = overrideToken;
    }

    const res = await fetch('/api/netlify/verify', {
      method: 'POST',
      headers,
      body: JSON.stringify({})
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Connection check failed.');
    }

    const userLabel = escapeUi(data.user?.fullName || 'Netlify User');
    const emailLabel = data.user?.email ? ` (${escapeUi(data.user.email)})` : '';
    showBanner(
      targetBanner,
      'success',
      `Connect Successful! Connected to Netlify as <strong>${userLabel}</strong>${emailLabel} &mdash; <strong>${data.siteCount}</strong> site(s) found.`
    );
  } catch (err) {
    showBanner(
      targetBanner,
      'error',
      `Connection Failed: ${escapeUi(err.message)}`
    );
  } finally {
    buttonEl.disabled = false;
  }
}

async function verifyLiveUrlAndMeta(url, expectedMeta, resultEl, btnEl) {
  if (!url) return;
  if (btnEl) btnEl.disabled = true;
  if (resultEl) resultEl.textContent = 'Checking live site & <head> meta tag...';

  try {
    const res = await fetch('/api/verify-live', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, expectedMeta })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Verification failed.');
    }

    if (data.ok && data.metaMatched) {
      const tagText = data.matchedTag ? ` (${escapeUi(data.matchedTag)})` : '';
      if (resultEl) {
        resultEl.innerHTML = `<span style="color:#6ee7b7;font-weight:600;">Live Connect Success! HTTP ${data.status} &mdash; Meta tag verified in &lt;head&gt;${tagText}</span>`;
      }
    } else if (data.ok) {
      if (resultEl) {
        resultEl.innerHTML = `<span style="color:#fcd34d;font-weight:600;">Site is Live (HTTP ${data.status}), but that exact meta tag was not found in &lt;head&gt;.</span>`;
      }
    } else {
      if (resultEl) {
        resultEl.innerHTML = `<span style="color:#fca5a5;font-weight:600;">Site returned HTTP ${data.status}.</span>`;
      }
    }
  } catch (err) {
    if (resultEl) {
      resultEl.innerHTML = `<span style="color:#fca5a5;">Check error: ${escapeUi(err.message)}</span>`;
    }
  } finally {
    if (btnEl) btnEl.disabled = false;
  }
}

function addCustomMetaRow(attrType = 'name', key = '', content = '') {
  const row = document.createElement('div');
  row.className = 'meta-row';
  row.innerHTML = `
    <select class="meta-attr-type" aria-label="Meta attribute type">
      <option value="name" ${attrType === 'name' ? 'selected' : ''}>name</option>
      <option value="property" ${attrType === 'property' ? 'selected' : ''}>property</option>
      <option value="http-equiv" ${attrType === 'http-equiv' ? 'selected' : ''}>http-equiv</option>
    </select>
    <input type="text" class="meta-key" placeholder="e.g. author or og:site_name" value="${escapeUi(key)}">
    <input type="text" class="meta-content" placeholder="content value" value="${escapeUi(content)}">
    <button type="button" class="btn btn-sm btn-danger remove-row-btn" title="Remove meta tag">&times;</button>
  `;
  row.querySelector('.remove-row-btn').addEventListener('click', () => {
    row.remove();
    generatePreview();
  });
  row.querySelectorAll('input, select').forEach((input) => {
    input.addEventListener('input', debounceGenerate);
  });
  els.customMetaRows.appendChild(row);
}

function collectPayload() {
  const customMetaTags = Array.from(els.customMetaRows.querySelectorAll('.meta-row'))
    .map((row) => ({
      attrType: row.querySelector('.meta-attr-type').value,
      key: row.querySelector('.meta-key').value.trim(),
      content: row.querySelector('.meta-content').value.trim()
    }))
    .filter((item) => item.key);

  const isExisting = els.deployMode.value === 'existing';

  return {
    companyName: els.companyName.value.trim(),
    address: els.address.value.trim(),
    phone: els.phone.value.trim(),
    email: els.email.value.trim(),
    einTaxId: els.einTaxId.value.trim(),
    regNumber: els.regNumber.value.trim(),
    tagline: els.tagline.value.trim(),
    variant: els.variant.value,
    industry: els.industry.value === 'auto' ? '' : els.industry.value,
    theme: els.theme.value,
    country: els.country.value,
    officeHours: els.officeHours.value.trim(),
    meta: {
      title: els.metaTitle.value.trim(),
      description: els.metaDescription.value.trim(),
      keywords: els.metaKeywords.value.trim(),
      robots: els.metaRobots.value.trim()
    },
    customMetaTags,
    rawHeadTags: els.rawHeadTags.value,
    siteId: isExisting ? els.existingSiteSelect.value : '',
    siteName: !isExisting ? els.siteName.value.trim() : '',
    customDomain: els.customDomain.value.trim()
  };
}

async function generatePreview({ switchToHeadTab = false } = {}) {
  const payload = collectPayload();
  if (!payload.companyName || !payload.address || !payload.phone) {
    return;
  }

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      showStatus('error', escapeUi(data.error || 'Failed to generate HTML.'));
      return;
    }

    state.html = data.html;
    state.headSection = data.headSection;
    els.previewFrame.srcdoc = data.html;
    els.headCodeView.textContent = data.headSection;
    els.previewTitlePill.textContent = `${payload.companyName} — Ready (${data.metaLines.length} head tags)`;

    if (switchToHeadTab) {
      activateTab('head');
      showStatus(
        'info',
        'Meta tag placed inside HTML <code>&lt;head&gt;</code>! Check the right panel or click <strong>Create &amp; Deploy to Netlify</strong>.'
      );
    }
  } catch (err) {
    showStatus('error', `Preview error: ${escapeUi(err.message)}`);
  }
}

let debounceTimer = null;
function debounceGenerate() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => generatePreview(), 220);
}

function activateTab(tabName) {
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-content').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });
}

async function loadHistory() {
  try {
    if (state.settings.serverless) {
      state.history = JSON.parse(localStorage.getItem(LOCAL_HISTORY_KEY) || '[]');
    } else {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        state.history = Array.isArray(data.items) ? data.items : [];
      }
    }
  } catch {
    state.history = [];
  }
  renderHistoryList();
}

function updateHistoryCounters() {
  const count = String(state.history.length);
  els.historyCountTop.textContent = count;
  els.historyCountTab.textContent = count;
}

function renderHistoryList() {
  updateHistoryCounters();
  const query = (els.historySearch.value || '').trim().toLowerCase();
  const filtered = query
    ? state.history.filter((item) =>
        [item.companyName, item.siteName, item.siteUrl, item.customDomain, item.rawHeadTags, item.phone]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(query))
      )
    : state.history;

  if (filtered.length === 0) {
    els.historyList.innerHTML = query
      ? '<div class="empty-state">No matching hosted sites found for your search.</div>'
      : '<div class="empty-state">No deployments recorded yet. Once you deploy a site, its link, domain, and meta tag will stay saved here.</div>';
    return;
  }

  els.historyList.innerHTML = '';
  filtered.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'site-card';
    const dateLabel = item.deployedAt ? new Date(item.deployedAt).toLocaleString() : '';
    const checkUrl = item.customDomain ? `https://${item.customDomain}` : item.siteUrl;
    card.innerHTML = `
      <div class="site-card-top">
        <div>
          <h4>${escapeUi(item.companyName || item.siteName)}</h4>
          <div class="site-links">
            ${
              item.siteUrl
                ? `<a href="${escapeUi(item.siteUrl)}" target="_blank" rel="noopener noreferrer">${escapeUi(item.siteUrl)} &nearr;</a>`
                : ''
            }
            ${
              item.customDomain
                ? `<span>Domain: <a href="https://${escapeUi(item.customDomain)}" target="_blank" rel="noopener noreferrer">${escapeUi(item.customDomain)} &nearr;</a></span>`
                : ''
            }
            <span class="hint">${escapeUi(item.phone)} &bull; ${escapeUi(dateLabel)}</span>
          </div>
        </div>
        <div class="history-actions">
          <button type="button" class="btn btn-sm btn-success-outline verify-item-btn">Check Connect</button>
          <button type="button" class="btn btn-sm btn-secondary load-item-btn">Load</button>
          <button type="button" class="btn btn-sm btn-danger delete-item-btn">&times;</button>
        </div>
      </div>
      ${
        item.rawHeadTags
          ? `<div class="history-meta-box">${escapeUi(item.rawHeadTags)}</div>`
          : '<span class="hint">No custom raw &lt;meta&gt; tag pasted</span>'
      }
      <div class="verify-item-result hint"></div>
    `;

    const resultLine = card.querySelector('.verify-item-result');
    const verifyBtn = card.querySelector('.verify-item-btn');
    verifyBtn.addEventListener('click', () => {
      verifyLiveUrlAndMeta(checkUrl, item.rawHeadTags, resultLine, verifyBtn);
    });

    card.querySelector('.load-item-btn').addEventListener('click', () => {
      els.companyName.value = item.companyName || '';
      els.address.value = item.address || '';
      els.phone.value = item.phone || '';
      els.email.value = item.email || '';
      els.einTaxId.value = item.einTaxId || '';
      els.regNumber.value = item.regNumber || '';
      els.tagline.value = item.tagline || '';
      if (item.variant) els.variant.value = item.variant;
      if (item.industry) els.industry.value = item.industry;
      if (item.theme) els.theme.value = item.theme;
      if (item.country) els.country.value = item.country;
      els.rawHeadTags.value = item.rawHeadTags || '';
      els.customDomain.value = item.customDomain || '';
      generatePreview();
      activateTab('preview');
      showStatus('info', `Loaded <strong>${escapeUi(item.companyName)}</strong> from history into editor.`);
    });

    card.querySelector('.delete-item-btn').addEventListener('click', async () => {
      if (state.settings.serverless) {
        state.history = state.history.filter((x) => x.id !== item.id);
        localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(state.history));
        renderHistoryList();
        return;
      }
      const res = await fetch(`/api/history/${encodeURIComponent(item.id)}`, { method: 'DELETE' });
      if (res.ok) {
        const data = await res.json();
        state.history = data.items || [];
        renderHistoryList();
      }
    });

    els.historyList.appendChild(card);
  });
}

async function fetchNetlifySites({ silentIfEmpty = false } = {}) {
  if (!state.settings.hasToken) {
    if (!silentIfEmpty) {
      openSettingsModal();
      showSettingsStatus('info', 'Please save your Netlify Personal Access Token here once.');
    }
    return;
  }

  els.refreshSitesBtn.disabled = true;

  try {
    const res = await fetch('/api/netlify/sites', {
      method: 'POST',
      headers: getEffectiveClientHeaders(),
      body: JSON.stringify({})
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to load Netlify sites.');
    }

    state.sites = data.sites || [];
    renderSitesDropdown();
    renderSitesList();
    if (!silentIfEmpty) {
      showStatus('info', `Loaded <strong>${state.sites.length}</strong> Netlify site(s) from your account.`);
    }
  } catch (err) {
    showStatus('error', `Netlify sync error: ${escapeUi(err.message)}`);
  } finally {
    els.refreshSitesBtn.disabled = false;
  }
}

function renderSitesDropdown() {
  els.existingSiteSelect.innerHTML = '';
  if (state.sites.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = '-- No sites loaded --';
    els.existingSiteSelect.appendChild(opt);
    return;
  }

  state.sites.forEach((site) => {
    const opt = document.createElement('option');
    opt.value = site.id;
    opt.textContent = site.customDomain
      ? `${site.name} (${site.customDomain})`
      : `${site.name} (${site.url})`;
    els.existingSiteSelect.appendChild(opt);
  });
}

function renderSitesList() {
  if (state.sites.length === 0) {
    els.sitesList.innerHTML = state.settings.hasToken
      ? '<div class="empty-state">No Netlify sites found yet. Create your first site on the left!</div>'
      : '<div class="empty-state">Save your Netlify API Token in <strong>Settings</strong>, then click <strong>Refresh Sites</strong>.</div>';
    return;
  }

  els.sitesList.innerHTML = '';
  state.sites.forEach((site) => {
    const card = document.createElement('div');
    card.className = 'site-card';
    card.innerHTML = `
      <div class="site-card-top">
        <div>
          <h4>${escapeUi(site.name)}</h4>
          <div class="site-links">
            <a href="${escapeUi(site.url)}" target="_blank" rel="noopener noreferrer">${escapeUi(site.url)} &nearr;</a>
            ${
              site.customDomain
                ? `<span>Custom Domain: <a href="https://${escapeUi(site.customDomain)}" target="_blank" rel="noopener noreferrer">${escapeUi(site.customDomain)} &nearr;</a></span>`
                : '<span class="hint">No custom domain attached</span>'
            }
          </div>
        </div>
        <button type="button" class="btn btn-sm btn-secondary use-site-btn">Update This Site</button>
      </div>
      <div class="domain-attach-row">
        <input type="text" class="attach-domain-input" placeholder="Attach custom domain (e.g. brand.com)" value="${escapeUi(site.customDomain || '')}">
        <button type="button" class="btn btn-sm btn-primary-outline attach-domain-btn">Save Domain</button>
      </div>
    `;

    card.querySelector('.use-site-btn').addEventListener('click', () => {
      els.deployMode.value = 'existing';
      toggleDeployModeFields();
      els.existingSiteSelect.value = site.id;
      els.customDomain.value = site.customDomain || '';
      showStatus('info', `Selected existing site <strong>${escapeUi(site.name)}</strong> for update.`);
    });

    card.querySelector('.attach-domain-btn').addEventListener('click', async () => {
      const domainInput = card.querySelector('.attach-domain-input').value.trim();
      if (!domainInput) {
        showStatus('error', 'Please enter a domain name.');
        return;
      }

      try {
        const res = await fetch('/api/netlify/domain', {
          method: 'POST',
          headers: getEffectiveClientHeaders(),
          body: JSON.stringify({ siteId: site.id, customDomain: domainInput })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to attach domain.');

        const guideHtml = data.dnsGuide
          ? `<br><small>${escapeUi(data.dnsGuide.note)}</small>`
          : '';
        showStatus(
          'success',
          `Domain <strong>${escapeUi(data.site.customDomain)}</strong> attached to <strong>${escapeUi(data.site.name)}</strong>.${guideHtml}`
        );
        fetchNetlifySites({ silentIfEmpty: true });
      } catch (err) {
        showStatus('error', `Domain error: ${escapeUi(err.message)}`);
      }
    });

    els.sitesList.appendChild(card);
  });
}

function toggleDeployModeFields() {
  const isExisting = els.deployMode.value === 'existing';
  els.siteNameField.classList.toggle('hidden', isExisting);
  els.existingSiteField.classList.toggle('hidden', !isExisting);
  els.deployBtn.textContent = isExisting
    ? 'Update & Re-deploy to Netlify'
    : 'Create & Deploy to Netlify';
}

async function handleDeploySubmit(event) {
  event.preventDefault();
  const payload = collectPayload();

  if (!payload.companyName || !payload.address || !payload.phone) {
    showStatus('error', 'Company Name, Address, and Phone Number are all required.');
    return;
  }
  const hasSavedOrPlatformToken = state.settings.hasToken || state.platform?.allowSharedNetlifyToken;
  if (!hasSavedOrPlatformToken) {
    openSettingsModal();
    showSettingsStatus('info', 'Please save your Netlify Personal Access Token here once before deploying.');
    return;
  }
  if (els.deployMode.value === 'existing' && !payload.siteId) {
    showStatus('error', 'Please select an existing Netlify site, or switch to Create Brand New Netlify Site.');
    return;
  }

  els.deployBtn.disabled = true;
  els.verifyLiveRow.classList.add('hidden');
  showStatus('info', 'Deploying website with your &lt;head&gt; meta tag to Netlify...');

  try {
    const res = await fetch('/api/netlify/deploy', {
      method: 'POST',
      headers: getEffectiveClientHeaders(),
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      if (data.code === 'AUTH_REQUIRED' || data.code === 'SUBSCRIPTION_REQUIRED') {
        els.accountStatusBanner.classList.add('hidden');
        els.accountModal.classList.remove('hidden');
        showAccountStatus('error', escapeUi(data.error));
      }
      throw new Error(data.error || 'Deployment failed.');
    }

    if (data.quota) {
      state.userQuota = data.quota;
      if (state.currentUser?.subscription) {
        state.currentUser.subscription.usedSites = data.quota.usedSites;
      }
      renderUserAccountState();
    }

    const liveUrl = data.site.url || data.deploy.siteUrl;
    state.lastDeployedUrl = liveUrl;
    state.lastDeployedMeta = payload.rawHeadTags || '';

    const customDomainBlock = data.site.customDomain
      ? `<br>Custom Domain: <strong>${escapeUi(data.site.customDomain)}</strong>`
      : '';
    const dnsBlock = data.dnsGuide
      ? `<br><small>DNS Setup (${escapeUi(data.dnsGuide.recordType)}): ${escapeUi(data.dnsGuide.note)}</small>`
      : '';

    showStatus(
      'success',
      `Deployed successfully! Live site: <a href="${escapeUi(liveUrl)}" target="_blank" rel="noopener noreferrer">${escapeUi(liveUrl)} &nearr;</a>${customDomainBlock}${dnsBlock}`
    );

    els.verifyLiveResult.textContent = '';
    els.verifyLiveRow.classList.remove('hidden');

    if (state.settings.serverless) {
      const localRecord = {
        id: String(Date.now()),
        deployedAt: new Date().toISOString(),
        ...payload,
        siteId: data.site.id,
        siteName: data.site.name,
        siteUrl: liveUrl,
        customDomain: data.site.customDomain,
        deployId: data.deploy.deployId
      };
      state.history = [localRecord, ...state.history].slice(0, 500);
      localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(state.history));
      renderHistoryList();
    } else if (data.historyRecord) {
      state.history = [data.historyRecord, ...state.history].slice(0, 500);
      renderHistoryList();
    }

    fetchNetlifySites({ silentIfEmpty: true });
  } catch (err) {
    showStatus('error', `Deployment failed: ${escapeUi(err.message)}`);
  } finally {
    els.deployBtn.disabled = false;
  }
}

function downloadHtml() {
  if (!state.html) return;
  const slug = (els.companyName.value.trim() || 'company-site')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const blob = new Blob([state.html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug || 'company'}-index.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Event bindings
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    activateTab(btn.dataset.tab);
    if (btn.dataset.tab === 'sites' && state.settings.hasToken && state.sites.length === 0) {
      fetchNetlifySites({ silentIfEmpty: true });
    }
    if (btn.dataset.tab === 'history') {
      loadHistory();
    }
  });
});

els.form.querySelectorAll('input, select, textarea').forEach((el) => {
  el.addEventListener('input', debounceGenerate);
});

els.addMetaRowBtn.addEventListener('click', () => addCustomMetaRow('name', '', ''));
els.applyMetaBtn.addEventListener('click', () => generatePreview({ switchToHeadTab: true }));
els.deployMode.addEventListener('change', toggleDeployModeFields);
els.form.addEventListener('submit', handleDeploySubmit);
els.downloadHtmlBtn.addEventListener('click', downloadHtml);
els.openHistoryTopBtn.addEventListener('click', () => {
  activateTab('history');
  loadHistory();
});
els.historySearch.addEventListener('input', renderHistoryList);
els.clearHistoryBtn.addEventListener('click', async () => {
  if (state.settings.serverless) {
    state.history = [];
    localStorage.setItem(LOCAL_HISTORY_KEY, '[]');
    renderHistoryList();
    return;
  }
  const res = await fetch('/api/history', { method: 'DELETE' });
  if (res.ok) {
    state.history = [];
    renderHistoryList();
  }
});

els.refreshSitesBtn.addEventListener('click', () => fetchNetlifySites());
els.testConnectionBtn.addEventListener('click', () => {
  checkNetlifyConnection({
    targetBanner: els.connectCheckBanner,
    buttonEl: els.testConnectionBtn
  });
});
els.testModalConnectionBtn.addEventListener('click', () => {
  checkNetlifyConnection({
    targetBanner: els.settingsStatusBanner,
    buttonEl: els.testModalConnectionBtn,
    overrideToken: els.settingsTokenInput.value.trim()
  });
});
els.verifyLiveBtn.addEventListener('click', () => {
  verifyLiveUrlAndMeta(
    state.lastDeployedUrl,
    state.lastDeployedMeta,
    els.verifyLiveResult,
    els.verifyLiveBtn
  );
});

els.openSettingsBtn.addEventListener('click', openSettingsModal);
els.configureApiInlineBtn.addEventListener('click', openSettingsModal);
els.closeSettingsBtn.addEventListener('click', closeSettingsModal);
els.cancelSettingsBtn.addEventListener('click', closeSettingsModal);
els.saveSettingsBtn.addEventListener('click', saveSettings);
els.clearTokenBtn.addEventListener('click', clearSavedToken);

els.settingsModal.addEventListener('click', (e) => {
  if (e.target === els.settingsModal) closeSettingsModal();
});

els.toggleSettingsTokenBtn.addEventListener('click', () => {
  const isPwd = els.settingsTokenInput.type === 'password';
  els.settingsTokenInput.type = isPwd ? 'text' : 'password';
  els.toggleSettingsTokenBtn.textContent = isPwd ? 'Hide' : 'Show';
});

els.openNewTabBtn.addEventListener('click', () => {
  if (!state.html) return;
  const blob = new Blob([state.html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
});

els.copyHeadBtn.addEventListener('click', async () => {
  if (!state.headSection) return;
  await navigator.clipboard.writeText(state.headSection);
  showStatus('info', 'Copied HTML <code>&lt;head&gt;</code> section to clipboard.');
});

els.copyFullHtmlBtn.addEventListener('click', async () => {
  if (!state.html) return;
  await navigator.clipboard.writeText(state.html);
  showStatus('info', 'Copied full <code>index.html</code> source to clipboard.');
});

// Account, Gmail Login, Key Activation & Pricing Events
els.openAccountBtn.addEventListener('click', () => {
  els.accountStatusBanner.classList.add('hidden');
  els.accountModal.classList.remove('hidden');
});
els.closeAccountBtn.addEventListener('click', () => els.accountModal.classList.add('hidden'));
els.accountModal.addEventListener('click', (e) => {
  if (e.target === els.accountModal) els.accountModal.classList.add('hidden');
});

els.openPricingBtn.addEventListener('click', () => {
  renderPricingPackages();
  els.pricingModal.classList.remove('hidden');
});
els.closePricingBtn.addEventListener('click', () => els.pricingModal.classList.add('hidden'));
els.pricingModal.addEventListener('click', (e) => {
  if (e.target === els.pricingModal) els.pricingModal.classList.add('hidden');
});
els.openPricingFromDashBtn.addEventListener('click', () => {
  els.accountModal.classList.add('hidden');
  renderPricingPackages();
  els.pricingModal.classList.remove('hidden');
});
if (els.openPricingFromAuthBtn) {
  els.openPricingFromAuthBtn.addEventListener('click', () => {
    els.accountModal.classList.add('hidden');
    renderPricingPackages();
    els.pricingModal.classList.remove('hidden');
  });
}
if (els.dashRefreshSitesBtn) {
  els.dashRefreshSitesBtn.addEventListener('click', loadUserDashboardSites);
}
els.pricingActivateBtn.addEventListener('click', () => {
  els.pricingModal.classList.add('hidden');
  els.accountModal.classList.remove('hidden');
});

els.tabEmailLoginBtn.addEventListener('click', () => {
  state.emailAuthMode = 'login';
  els.tabEmailLoginBtn.classList.add('active');
  els.tabEmailSignupBtn.classList.remove('active');
  els.signupNameField.classList.add('hidden');
  els.emailAuthSubmitBtn.textContent = 'Sign In with Email';
});
els.tabEmailSignupBtn.addEventListener('click', () => {
  state.emailAuthMode = 'register';
  els.tabEmailSignupBtn.classList.add('active');
  els.tabEmailLoginBtn.classList.remove('active');
  els.signupNameField.classList.remove('hidden');
  els.emailAuthSubmitBtn.textContent = 'Create Account';
});

els.gmailSendOtpBtn.addEventListener('click', async () => {
  const email = els.gmailAddressInput.value.trim();
  const name = els.gmailNameInput.value.trim();
  els.gmailSendOtpBtn.disabled = true;
  showAccountStatus('info', 'Sending 6-digit OTP code to your Gmail...');
  try {
    const res = await fetch('/api/auth/gmail/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not send OTP code.');
    els.gmailStep1.classList.add('hidden');
    els.gmailStep2.classList.remove('hidden');
    els.gmailOtpSentNote.textContent = `Enter the 6-digit code sent to ${data.email}`;
    els.gmailOtpInput.value = '';
    showAccountStatus('success', `OTP sent to <strong>${escapeUi(data.email)}</strong>. Check your Gmail inbox (or spam).`);
  } catch (err) {
    showAccountStatus('error', escapeUi(err.message));
  } finally {
    els.gmailSendOtpBtn.disabled = false;
  }
});

els.gmailBackBtn.addEventListener('click', () => {
  els.gmailStep2.classList.add('hidden');
  els.gmailStep1.classList.remove('hidden');
  els.accountStatusBanner.classList.add('hidden');
});

els.gmailVerifyOtpBtn.addEventListener('click', async () => {
  const email = els.gmailAddressInput.value.trim();
  const name = els.gmailNameInput.value.trim();
  const otp = els.gmailOtpInput.value.trim();
  els.gmailVerifyOtpBtn.disabled = true;
  try {
    const res = await fetch('/api/auth/gmail/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, otp })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Invalid OTP code.');
    state.currentUser = data.user;
    state.userQuota = data.quota;
    els.gmailStep2.classList.add('hidden');
    els.gmailStep1.classList.remove('hidden');
    renderUserAccountState();
    showAccountStatus('success', `Verified & signed in with Gmail (${escapeUi(data.user.email)})!`);
    loadHistory();
  } catch (err) {
    showAccountStatus('error', escapeUi(err.message));
  } finally {
    els.gmailVerifyOtpBtn.disabled = false;
  }
});

els.emailAuthForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const endpoint = state.emailAuthMode === 'register' ? '/api/auth/register' : '/api/auth/login';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: els.authNameInput.value.trim(),
        email: els.authEmailInput.value.trim(),
        password: els.authPasswordInput.value
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Authentication failed.');
    state.currentUser = data.user;
    state.userQuota = data.quota;
    els.authPasswordInput.value = '';
    renderUserAccountState();
    showAccountStatus('success', `Welcome, ${escapeUi(data.user.name)}!`);
    loadHistory();
  } catch (err) {
    showAccountStatus('error', escapeUi(err.message));
  }
});

els.userLogoutBtn.addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' });
  state.currentUser = null;
  state.userQuota = null;
  renderUserAccountState();
  showAccountStatus('info', 'Signed out successfully.');
});

els.redeemKeyBtn.addEventListener('click', async () => {
  const keyCode = els.redeemKeyInput.value.trim();
  if (!keyCode) {
    showAccountStatus('error', 'Please enter your license key.');
    return;
  }
  els.redeemKeyBtn.disabled = true;
  try {
    const res = await fetch('/api/user/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ keyCode })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Key activation failed.');
    state.currentUser = data.user;
    state.userQuota = data.quota;
    els.redeemKeyInput.value = '';
    renderUserAccountState();
    showAccountStatus('success', `Plan activated: <strong>${escapeUi(data.subscription.packageName)}</strong>!`);
  } catch (err) {
    showAccountStatus('error', escapeUi(err.message));
  } finally {
    els.redeemKeyBtn.disabled = false;
  }
});

// Initialize
(async function init() {
  await Promise.all([loadSettings({ applyDefaults: true }), loadPlatformAndUser()]);
  await loadHistory();
  toggleDeployModeFields();
  await generatePreview();
  if (state.settings.hasToken) {
    fetchNetlifySites({ silentIfEmpty: true });
  }
})();
