const adminState = {
  needsSetup: false,
  authenticated: false,
  overview: null
};

const els = {
  authGate: document.getElementById('authGate'),
  authGateTitle: document.getElementById('authGateTitle'),
  authGateSubtitle: document.getElementById('authGateSubtitle'),
  adminAuthForm: document.getElementById('adminAuthForm'),
  adminEmail: document.getElementById('adminEmail'),
  adminPassword: document.getElementById('adminPassword'),
  adminAuthBtn: document.getElementById('adminAuthBtn'),
  authStatus: document.getElementById('authStatus'),
  adminApp: document.getElementById('adminApp'),
  adminEmailBadge: document.getElementById('adminEmailBadge'),
  adminLogoutBtn: document.getElementById('adminLogoutBtn'),
  refreshAdminBtn: document.getElementById('refreshAdminBtn'),
  globalBanner: document.getElementById('globalBanner'),
  // Overview
  statUsers: document.getElementById('statUsers'),
  statSubs: document.getElementById('statSubs'),
  statUnusedKeys: document.getElementById('statUnusedKeys'),
  statRedeemedKeys: document.getElementById('statRedeemedKeys'),
  statDeploys: document.getElementById('statDeploys'),
  statGmail: document.getElementById('statGmail'),
  quickGmailToggle: document.getElementById('quickGmailToggle'),
  quickSubToggle: document.getElementById('quickSubToggle'),
  quickSharedTokenToggle: document.getElementById('quickSharedTokenToggle'),
  recentDeploysList: document.getElementById('recentDeploysList'),
  // Users
  userSearchInput: document.getElementById('userSearchInput'),
  usersTableWrap: document.getElementById('usersTableWrap'),
  // Packages
  packageForm: document.getElementById('packageForm'),
  pkgId: document.getElementById('pkgId'),
  pkgName: document.getElementById('pkgName'),
  pkgPrice: document.getElementById('pkgPrice'),
  pkgBadge: document.getElementById('pkgBadge'),
  pkgDays: document.getElementById('pkgDays'),
  pkgMaxSites: document.getElementById('pkgMaxSites'),
  pkgFeatures: document.getElementById('pkgFeatures'),
  pkgActive: document.getElementById('pkgActive'),
  resetPkgBtn: document.getElementById('resetPkgBtn'),
  packagesListWrap: document.getElementById('packagesListWrap'),
  // Keys
  keyGenForm: document.getElementById('keyGenForm'),
  keyPackageSelect: document.getElementById('keyPackageSelect'),
  keyCount: document.getElementById('keyCount'),
  keyPrefix: document.getElementById('keyPrefix'),
  keyDaysOverride: document.getElementById('keyDaysOverride'),
  keySitesOverride: document.getElementById('keySitesOverride'),
  keyNote: document.getElementById('keyNote'),
  newKeysBox: document.getElementById('newKeysBox'),
  newKeysOutput: document.getElementById('newKeysOutput'),
  copyNewKeysBtn: document.getElementById('copyNewKeysBtn'),
  keyFilterSelect: document.getElementById('keyFilterSelect'),
  keysTableWrap: document.getElementById('keysTableWrap'),
  // Sites
  siteSearchInput: document.getElementById('siteSearchInput'),
  adminSitesTableWrap: document.getElementById('adminSitesTableWrap'),
  // Settings
  platformSettingsForm: document.getElementById('platformSettingsForm'),
  setBrandName: document.getElementById('setBrandName'),
  setAllowGmail: document.getElementById('setAllowGmail'),
  setAllowSignup: document.getElementById('setAllowSignup'),
  setRequireSub: document.getElementById('setRequireSub'),
  setSharedToken: document.getElementById('setSharedToken'),
  setMaintenance: document.getElementById('setMaintenance'),
  setSmtpHost: document.getElementById('setSmtpHost'),
  setSmtpPort: document.getElementById('setSmtpPort'),
  setSmtpUser: document.getElementById('setSmtpUser'),
  setSmtpPass: document.getElementById('setSmtpPass'),
  setSmtpPassHint: document.getElementById('setSmtpPassHint'),
  setSmtpFromName: document.getElementById('setSmtpFromName'),
  testSmtpBtn: document.getElementById('testSmtpBtn'),
  setNetlifyToken: document.getElementById('setNetlifyToken'),
  setNetlifyTokenHint: document.getElementById('setNetlifyTokenHint'),
  setWhatsapp: document.getElementById('setWhatsapp'),
  setTelegram: document.getElementById('setTelegram'),
  setContactNote: document.getElementById('setContactNote'),
  newAdminEmail: document.getElementById('newAdminEmail'),
  newAdminPass: document.getElementById('newAdminPass'),
  changeAdminPassBtn: document.getElementById('changeAdminPassBtn'),
  // Assign modal
  assignModal: document.getElementById('assignModal'),
  assignModalUser: document.getElementById('assignModalUser'),
  assignForm: document.getElementById('assignForm'),
  assignUserId: document.getElementById('assignUserId'),
  assignPackageId: document.getElementById('assignPackageId'),
  assignDays: document.getElementById('assignDays'),
  assignMaxSites: document.getElementById('assignMaxSites'),
  assignResetUsage: document.getElementById('assignResetUsage'),
  closeAssignBtn: document.getElementById('closeAssignBtn')
};

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showBanner(el, type, msg) {
  el.className = `banner ${type}`;
  el.innerHTML = msg;
  el.classList.remove('hidden');
}

async function checkAuthStatus() {
  const res = await fetch('/api/admin/status');
  const status = await res.json();
  adminState.needsSetup = status.needsSetup;
  adminState.authenticated = status.authenticated;

  if (status.authenticated) {
    els.authGate.classList.add('hidden');
    els.adminApp.classList.remove('hidden');
    els.adminEmailBadge.textContent = status.adminEmail || 'Admin';
    els.newAdminEmail.value = status.adminEmail || '';
    await loadOverview();
    return;
  }

  els.adminApp.classList.add('hidden');
  els.authGate.classList.remove('hidden');
  if (status.needsSetup) {
    els.authGateTitle.textContent = 'First-Time Admin Setup';
    els.authGateSubtitle.textContent = 'Create your Admin email & password once to protect /admin.';
    els.adminAuthBtn.textContent = 'Create Admin Account & Enter';
  } else {
    els.authGateTitle.textContent = 'Admin Panel Sign In';
    els.authGateSubtitle.textContent = 'Sign in with your admin credentials.';
    els.adminAuthBtn.textContent = 'Sign In to Admin Panel';
  }
}

async function loadOverview() {
  const res = await fetch('/api/admin/overview');
  if (res.status === 401) {
    return checkAuthStatus();
  }
  const data = await res.json();
  adminState.overview = data;
  renderAll();
}

function renderAll() {
  const d = adminState.overview;
  if (!d) return;

  // Stats
  els.statUsers.textContent = d.stats.totalUsers;
  els.statSubs.textContent = d.stats.activeSubscriptions;
  els.statUnusedKeys.textContent = d.stats.unusedKeys;
  els.statRedeemedKeys.textContent = d.stats.redeemedKeys;
  els.statDeploys.textContent = d.stats.totalDeploys;
  els.statGmail.textContent = d.platformSettings.allowGmailLogin ? 'ON' : 'OFF';

  els.quickGmailToggle.checked = Boolean(d.platformSettings.allowGmailLogin);
  els.quickSubToggle.checked = Boolean(d.platformSettings.requireSubscriptionToDeploy);
  els.quickSharedTokenToggle.checked = Boolean(d.platformSettings.allowSharedNetlifyToken);

  // Settings Form
  const ps = d.platformSettings;
  els.setBrandName.value = ps.brandName || 'Netlify Site Builder';
  els.setAllowGmail.checked = Boolean(ps.allowGmailLogin);
  els.setAllowSignup.checked = Boolean(ps.allowEmailSignup);
  els.setRequireSub.checked = Boolean(ps.requireSubscriptionToDeploy);
  els.setSharedToken.checked = Boolean(ps.allowSharedNetlifyToken);
  els.setMaintenance.checked = Boolean(ps.maintenanceMode);
  els.setSmtpHost.value = ps.smtpHost || 'smtp.gmail.com';
  els.setSmtpPort.value = ps.smtpPort || 465;
  els.setSmtpUser.value = ps.smtpUser || '';
  els.setSmtpFromName.value = ps.smtpFromName || 'Netlify Site Builder';
  els.setSmtpPassHint.textContent = ps.hasSmtpPass
    ? 'App Password saved on server.'
    : 'No App Password saved yet.';
  els.setWhatsapp.value = ps.whatsappNumber || '';
  els.setTelegram.value = ps.telegramUsername || '';
  els.setContactNote.value = ps.contactNote || '';
  els.setNetlifyTokenHint.textContent = d.netlifySettings?.hasToken
    ? `Saved token active: ${d.netlifySettings.tokenPreview}`
    : 'No platform Netlify token saved yet.';

  renderRecentDeploys();
  renderUsersTable();
  renderPackages();
  renderKeysTable();
  renderSitesTable();
}

function renderRecentDeploys() {
  const items = (adminState.overview?.history || []).slice(0, 8);
  if (items.length === 0) {
    els.recentDeploysList.innerHTML = '<p class="hint">No sites hosted yet.</p>';
    return;
  }
  els.recentDeploysList.innerHTML = `
    <table>
      <thead><tr><th>Company</th><th>User</th><th>Live URL</th><th>Domain</th><th>Date</th></tr></thead>
      <tbody>
        ${items
          .map(
            (i) => `
          <tr>
            <td><strong>${esc(i.companyName)}</strong></td>
            <td>${esc(i.userEmail || 'Guest / Admin')}</td>
            <td><a href="${esc(i.siteUrl)}" target="_blank" rel="noopener" style="color:#818cf8">${esc(i.siteUrl)}</a></td>
            <td>${esc(i.customDomain || '-')}</td>
            <td>${esc(new Date(i.deployedAt).toLocaleString())}</td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>`;
}

function renderUsersTable() {
  const users = adminState.overview?.users || [];
  const q = (els.userSearchInput.value || '').trim().toLowerCase();
  const filtered = q
    ? users.filter((u) =>
        [u.name, u.email, u.subscription?.packageName, u.authProvider]
          .filter(Boolean)
          .some((f) => f.toLowerCase().includes(q))
      )
    : users;

  if (filtered.length === 0) {
    els.usersTableWrap.innerHTML = '<p class="hint">No users found.</p>';
    return;
  }

  els.usersTableWrap.innerHTML = `
    <table>
      <thead>
        <tr><th>User</th><th>Auth</th><th>Plan &amp; Quota</th><th>Expires</th><th>Status</th><th>Actions</th></tr>
      </thead>
      <tbody>
        ${filtered
          .map((u) => {
            const sub = u.subscription;
            const planInfo = sub
              ? `<strong>${esc(sub.packageName)}</strong><br><small class="hint">${u.quota.usedSites} / ${u.quota.maxSites} sites</small>`
              : '<span class="hint">No active plan</span>';
            const expInfo = sub?.expiresAt ? new Date(sub.expiresAt).toLocaleDateString() : '-';
            const statusPill =
              u.status === 'suspended'
                ? '<span class="pill red">Suspended</span>'
                : u.quota.active
                  ? '<span class="pill green">Active Plan</span>'
                  : '<span class="pill amber">Free / Expired</span>';
            return `
              <tr>
                <td><strong>${esc(u.name)}</strong><br><small class="hint">${esc(u.email)}</small></td>
                <td><span class="pill blue">${esc(u.authProvider)}</span></td>
                <td>${planInfo}</td>
                <td>${esc(expInfo)}</td>
                <td>${statusPill}</td>
                <td>
                  <div class="btn-row">
                    <button type="button" class="btn btn-sm btn-success assign-user-btn" data-id="${esc(u.id)}">Assign Plan</button>
                    <button type="button" class="btn btn-sm btn-secondary toggle-suspend-btn" data-id="${esc(u.id)}" data-status="${esc(u.status)}">
                      ${u.status === 'suspended' ? 'Activate' : 'Suspend'}
                    </button>
                    <button type="button" class="btn btn-sm btn-danger del-user-btn" data-id="${esc(u.id)}">&times;</button>
                  </div>
                </td>
              </tr>`;
          })
          .join('')}
      </tbody>
    </table>`;

  els.usersTableWrap.querySelectorAll('.assign-user-btn').forEach((btn) => {
    btn.addEventListener('click', () => openAssignModal(btn.dataset.id));
  });
  els.usersTableWrap.querySelectorAll('.toggle-suspend-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextStatus = btn.dataset.status === 'suspended' ? 'active' : 'suspended';
      await fetch(`/api/admin/users/${encodeURIComponent(btn.dataset.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      loadOverview();
    });
  });
  els.usersTableWrap.querySelectorAll('.del-user-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await fetch(`/api/admin/users/${encodeURIComponent(btn.dataset.id)}`, { method: 'DELETE' });
      loadOverview();
    });
  });
}

function renderPackages() {
  const pkgs = adminState.overview?.packages || [];

  // Update dropdowns
  [els.keyPackageSelect, els.assignPackageId].forEach((sel) => {
    sel.innerHTML = '';
    pkgs.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.priceText} • ${p.maxSites} sites / ${p.durationDays}d)`;
      sel.appendChild(opt);
    });
  });

  if (pkgs.length === 0) {
    els.packagesListWrap.innerHTML = '<p class="hint">No packages yet.</p>';
    return;
  }

  els.packagesListWrap.innerHTML = pkgs
    .map(
      (p) => `
      <div class="pkg-item">
        <div class="card-top" style="margin-bottom:0.4rem;">
          <div>
            <strong>${esc(p.name)}</strong> ${p.badge ? `<span class="pill blue">${esc(p.badge)}</span>` : ''}
            ${p.active === false ? '<span class="pill red">Hidden</span>' : '<span class="pill green">Active</span>'}
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-sm btn-secondary edit-pkg-btn" data-id="${esc(p.id)}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger del-pkg-btn" data-id="${esc(p.id)}">&times;</button>
          </div>
        </div>
        <div class="hint">${esc(p.priceText)} &bull; ${p.maxSites} sites &bull; ${p.durationDays} days</div>
      </div>`
    )
    .join('');

  els.packagesListWrap.querySelectorAll('.edit-pkg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pkg = pkgs.find((p) => p.id === btn.dataset.id);
      if (!pkg) return;
      els.pkgId.value = pkg.id;
      els.pkgName.value = pkg.name;
      els.pkgPrice.value = pkg.priceText;
      els.pkgBadge.value = pkg.badge || '';
      els.pkgDays.value = pkg.durationDays;
      els.pkgMaxSites.value = pkg.maxSites;
      els.pkgFeatures.value = (pkg.features || []).join('\n');
      els.pkgActive.checked = pkg.active !== false;
    });
  });

  els.packagesListWrap.querySelectorAll('.del-pkg-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await fetch(`/api/admin/packages/${encodeURIComponent(btn.dataset.id)}`, { method: 'DELETE' });
      loadOverview();
    });
  });
}

function renderKeysTable() {
  const keys = adminState.overview?.keys || [];
  const filter = els.keyFilterSelect.value;
  const filtered = filter === 'all' ? keys : keys.filter((k) => k.status === filter);

  if (filtered.length === 0) {
    els.keysTableWrap.innerHTML = '<p class="hint">No license keys match this filter.</p>';
    return;
  }

  els.keysTableWrap.innerHTML = `
    <table>
      <thead><tr><th>Key Code</th><th>Package</th><th>Status</th><th>Redeemed By</th><th>Actions</th></tr></thead>
      <tbody>
        ${filtered
          .map((k) => {
            const pill =
              k.status === 'unused'
                ? '<span class="pill green">Unused</span>'
                : k.status === 'redeemed'
                  ? '<span class="pill blue">Redeemed</span>'
                  : '<span class="pill red">Revoked</span>';
            return `
              <tr>
                <td><code>${esc(k.code)}</code>${k.note ? `<br><small class="hint">${esc(k.note)}</small>` : ''}</td>
                <td>${esc(k.packageName)}<br><small class="hint">${k.maxSites} sites / ${k.durationDays}d</small></td>
                <td>${pill}</td>
                <td>${esc(k.redeemedBy || '-')}</td>
                <td>
                  <div class="btn-row">
                    <button type="button" class="btn btn-sm btn-secondary copy-key-btn" data-code="${esc(k.code)}">Copy</button>
                    ${
                      k.status !== 'redeemed'
                        ? `<button type="button" class="btn btn-sm btn-ghost toggle-key-btn" data-code="${esc(k.code)}" data-status="${esc(k.status)}">${
                            k.status === 'revoked' ? 'Restore' : 'Revoke'
                          }</button>`
                        : ''
                    }
                    <button type="button" class="btn btn-sm btn-danger del-key-btn" data-code="${esc(k.code)}">&times;</button>
                  </div>
                </td>
              </tr>`;
          })
          .join('')}
      </tbody>
    </table>`;

  els.keysTableWrap.querySelectorAll('.copy-key-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await navigator.clipboard.writeText(btn.dataset.code);
      showBanner(els.globalBanner, 'info', `Copied key <code>${esc(btn.dataset.code)}</code>`);
    });
  });
  els.keysTableWrap.querySelectorAll('.toggle-key-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const next = btn.dataset.status === 'revoked' ? 'unused' : 'revoked';
      await fetch(`/api/admin/keys/${encodeURIComponent(btn.dataset.code)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next })
      });
      loadOverview();
    });
  });
  els.keysTableWrap.querySelectorAll('.del-key-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await fetch(`/api/admin/keys/${encodeURIComponent(btn.dataset.code)}`, { method: 'DELETE' });
      loadOverview();
    });
  });
}

function renderSitesTable() {
  const items = adminState.overview?.history || [];
  const q = (els.siteSearchInput.value || '').trim().toLowerCase();
  const filtered = q
    ? items.filter((i) =>
        [i.companyName, i.userEmail, i.siteUrl, i.customDomain, i.rawHeadTags]
          .filter(Boolean)
          .some((f) => f.toLowerCase().includes(q))
      )
    : items;

  if (filtered.length === 0) {
    els.adminSitesTableWrap.innerHTML = '<p class="hint">No hosted sites recorded yet.</p>';
    return;
  }

  els.adminSitesTableWrap.innerHTML = `
    <table>
      <thead><tr><th>Company</th><th>Owner</th><th>URL / Domain</th><th>Meta Tag</th><th>Date</th></tr></thead>
      <tbody>
        ${filtered
          .map(
            (i) => `
          <tr>
            <td><strong>${esc(i.companyName)}</strong><br><small class="hint">${esc(i.phone)}</small></td>
            <td>${esc(i.userEmail || 'Admin / Direct')}</td>
            <td>
              <a href="${esc(i.siteUrl)}" target="_blank" rel="noopener" style="color:#818cf8">${esc(i.siteUrl)}</a>
              ${i.customDomain ? `<br><small class="hint">${esc(i.customDomain)}</small>` : ''}
            </td>
            <td><code>${esc(i.rawHeadTags || '-')}</code></td>
            <td>${esc(new Date(i.deployedAt).toLocaleString())}</td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>`;
}

function openAssignModal(userId) {
  const user = (adminState.overview?.users || []).find((u) => u.id === userId);
  if (!user) return;
  els.assignUserId.value = user.id;
  els.assignModalUser.textContent = `${user.name} (${user.email})`;
  const firstPkg = adminState.overview?.packages?.[0];
  if (firstPkg) {
    els.assignPackageId.value = firstPkg.id;
    els.assignDays.value = firstPkg.durationDays;
    els.assignMaxSites.value = firstPkg.maxSites;
  }
  els.assignModal.classList.remove('hidden');
}

// Event Listeners
document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.admin-section').forEach((s) => s.classList.remove('active'));
    document.getElementById(`sec-${btn.dataset.section}`).classList.add('active');
  });
});

els.adminAuthForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const endpoint = adminState.needsSetup ? '/api/admin/setup' : '/api/admin/login';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: els.adminEmail.value.trim(),
      password: els.adminPassword.value
    })
  });
  const data = await res.json();
  if (!res.ok) {
    showBanner(els.authStatus, 'error', esc(data.error || 'Authentication failed.'));
    return;
  }
  els.adminPassword.value = '';
  checkAuthStatus();
});

els.adminLogoutBtn.addEventListener('click', async () => {
  await fetch('/api/admin/logout', { method: 'POST' });
  checkAuthStatus();
});

els.refreshAdminBtn.addEventListener('click', loadOverview);
els.userSearchInput.addEventListener('input', renderUsersTable);
els.siteSearchInput.addEventListener('input', renderSitesTable);
els.keyFilterSelect.addEventListener('change', renderKeysTable);

[els.quickGmailToggle, els.quickSubToggle, els.quickSharedTokenToggle].forEach((cb) => {
  cb.addEventListener('change', async () => {
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        allowGmailLogin: els.quickGmailToggle.checked,
        requireSubscriptionToDeploy: els.quickSubToggle.checked,
        allowSharedNetlifyToken: els.quickSharedTokenToggle.checked
      })
    });
    showBanner(els.globalBanner, 'success', 'Platform access settings updated!');
    loadOverview();
  });
});

els.packageForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/admin/packages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: els.pkgId.value || undefined,
      name: els.pkgName.value.trim(),
      priceText: els.pkgPrice.value.trim(),
      badge: els.pkgBadge.value.trim(),
      durationDays: Number(els.pkgDays.value),
      maxSites: Number(els.pkgMaxSites.value),
      features: els.pkgFeatures.value,
      active: els.pkgActive.checked
    })
  });
  const data = await res.json();
  if (!res.ok) {
    showBanner(els.globalBanner, 'error', esc(data.error || 'Failed to save package.'));
    return;
  }
  els.pkgId.value = '';
  els.packageForm.reset();
  els.pkgActive.checked = true;
  showBanner(els.globalBanner, 'success', 'Subscription package saved!');
  loadOverview();
});

els.resetPkgBtn.addEventListener('click', () => {
  els.pkgId.value = '';
  els.packageForm.reset();
  els.pkgActive.checked = true;
});

els.keyGenForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/admin/keys', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      packageId: els.keyPackageSelect.value,
      count: Number(els.keyCount.value || 1),
      prefix: els.keyPrefix.value.trim() || 'NSB',
      durationDays: els.keyDaysOverride.value ? Number(els.keyDaysOverride.value) : undefined,
      maxSites: els.keySitesOverride.value ? Number(els.keySitesOverride.value) : undefined,
      note: els.keyNote.value.trim()
    })
  });
  const data = await res.json();
  if (!res.ok) {
    showBanner(els.globalBanner, 'error', esc(data.error || 'Failed to generate keys.'));
    return;
  }
  els.newKeysOutput.textContent = data.created.map((k) => k.code).join('\n');
  els.newKeysBox.classList.remove('hidden');
  showBanner(els.globalBanner, 'success', `Generated ${data.created.length} new license key(s)!`);
  loadOverview();
});

els.copyNewKeysBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(els.newKeysOutput.textContent);
  showBanner(els.globalBanner, 'info', 'Copied all newly generated keys.');
});

els.platformSettingsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    brandName: els.setBrandName.value.trim(),
    allowGmailLogin: els.setAllowGmail.checked,
    allowEmailSignup: els.setAllowSignup.checked,
    requireSubscriptionToDeploy: els.setRequireSub.checked,
    allowSharedNetlifyToken: els.setSharedToken.checked,
    maintenanceMode: els.setMaintenance.checked,
    smtpHost: els.setSmtpHost.value.trim(),
    smtpPort: Number(els.setSmtpPort.value || 465),
    smtpUser: els.setSmtpUser.value.trim(),
    smtpFromName: els.setSmtpFromName.value.trim(),
    whatsappNumber: els.setWhatsapp.value.trim(),
    telegramUsername: els.setTelegram.value.trim(),
    contactNote: els.setContactNote.value.trim()
  };
  if (els.setSmtpPass.value.trim()) {
    payload.smtpPass = els.setSmtpPass.value.trim();
  }
  if (els.setNetlifyToken.value.trim()) {
    payload.netlifyToken = els.setNetlifyToken.value.trim();
  }
  const res = await fetch('/api/admin/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) {
    showBanner(els.globalBanner, 'error', esc(data.error || 'Failed to save platform settings.'));
    return;
  }
  els.setSmtpPass.value = '';
  els.setNetlifyToken.value = '';
  showBanner(els.globalBanner, 'success', 'Platform settings saved!');
  loadOverview();
});

els.testSmtpBtn.addEventListener('click', async () => {
  els.testSmtpBtn.disabled = true;
  showBanner(els.globalBanner, 'info', 'Sending test email via Gmail SMTP...');
  try {
    const res = await fetch('/api/admin/test-smtp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        smtpHost: els.setSmtpHost.value.trim(),
        smtpPort: Number(els.setSmtpPort.value || 465),
        smtpUser: els.setSmtpUser.value.trim(),
        smtpPass: els.setSmtpPass.value.trim() || undefined,
        smtpFromName: els.setSmtpFromName.value.trim()
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'SMTP test failed.');
    showBanner(els.globalBanner, 'success', `SMTP Test Passed! Test email sent to <strong>${esc(data.to)}</strong>.`);
  } catch (err) {
    showBanner(els.globalBanner, 'error', `SMTP Test Failed: ${esc(err.message)}`);
  } finally {
    els.testSmtpBtn.disabled = false;
  }
});

els.changeAdminPassBtn.addEventListener('click', async () => {
  const res = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: els.newAdminEmail.value.trim(),
      newPassword: els.newAdminPass.value
    })
  });
  const data = await res.json();
  if (!res.ok) {
    showBanner(els.globalBanner, 'error', esc(data.error || 'Failed to update admin password.'));
    return;
  }
  els.newAdminPass.value = '';
  showBanner(els.globalBanner, 'success', `Admin credentials updated (${esc(data.adminEmail)}).`);
});

els.assignPackageId.addEventListener('change', () => {
  const pkg = (adminState.overview?.packages || []).find((p) => p.id === els.assignPackageId.value);
  if (pkg) {
    els.assignDays.value = pkg.durationDays;
    els.assignMaxSites.value = pkg.maxSites;
  }
});

els.assignForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch(`/api/admin/users/${encodeURIComponent(els.assignUserId.value)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      assignPackageId: els.assignPackageId.value,
      durationDays: Number(els.assignDays.value),
      maxSites: Number(els.assignMaxSites.value),
      resetUsage: els.assignResetUsage.checked
    })
  });
  if (res.ok) {
    els.assignModal.classList.add('hidden');
    showBanner(els.globalBanner, 'success', 'User subscription plan activated!');
    loadOverview();
  }
});

els.closeAssignBtn.addEventListener('click', () => els.assignModal.classList.add('hidden'));

checkAuthStatus();
