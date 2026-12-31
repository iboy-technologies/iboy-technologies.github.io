// iBOY Technologies — Admin Account Portal (Team & Partners Management)
const REPO_OWNER = 'iboy-technologies';
const REPO_NAME = 'iboy-technologies.github.io';
const DATA_PATH = 'data/team-partners.json';
const TOKEN_KEY = 'iboy_admin_gh_token';

const PARTNER_CATEGORIES = {
  tech: 'Technology Partner',
  ngo: 'NGO & Humanitarian',
  ministry: 'Ministry / Government',
  supporter: 'Sponsor & Supporter',
};

function encodeBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

function decodeBase64Utf8(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.addEventListener('DOMContentLoaded', () => {
  const loginPanel = document.getElementById('adminLoginPanel');
  const dashboardPanel = document.getElementById('adminDashboardPanel');
  const loginForm = document.getElementById('adminLoginForm');
  const tokenInput = document.getElementById('ghTokenInput');
  const rememberCheck = document.getElementById('rememberToken');
  const loginStatus = document.getElementById('loginStatus');
  const adminUserBadge = document.getElementById('adminUserBadge');
  const logoutBtn = document.getElementById('adminLogoutBtn');
  const globalStatus = document.getElementById('adminGlobalStatus');

  const addTeamForm = document.getElementById('addTeamForm');
  const teamListEl = document.getElementById('adminTeamList');
  const teamCountEl = document.getElementById('teamCount');

  const addPartnerForm = document.getElementById('addPartnerForm');
  const partnerListEl = document.getElementById('adminPartnerList');
  const partnerCountEl = document.getElementById('partnerCount');

  let activeToken = '';
  let currentSha = '';
  let state = { team: [], partners: [] };

  function setStatus(msg, isError = false) {
    if (!globalStatus) return;
    globalStatus.textContent = msg;
    globalStatus.style.color = isError ? '#fb7185' : '#34d399';
  }

  async function ghRequest(path, options = {}) {
    const res = await fetch(`https://api.github.com/${path}`, {
      ...options,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${activeToken}`,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `GitHub API error (${res.status})`);
    }
    return data;
  }

  async function uploadImageToRepo(file, folder) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
    const filePath = `images/uploads/${folder}-${Date.now()}-${safeName}`;
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 1) {
      bin += String.fromCharCode(bytes[i]);
    }
    await ghRequest(`repos/${REPO_OWNER}/${REPO_NAME}/contents/${filePath}`, {
      method: 'PUT',
      body: JSON.stringify({
        message: `Upload ${folder} image ${safeName}`,
        content: btoa(bin),
        branch: 'main',
      }),
    });
    return filePath;
  }

  async function loadFromGitHub() {
    const file = await ghRequest(`repos/${REPO_OWNER}/${REPO_NAME}/contents/${DATA_PATH}?ref=main&t=${Date.now()}`);
    currentSha = file.sha;
    const parsed = JSON.parse(decodeBase64Utf8(file.content));
    state = {
      team: Array.isArray(parsed.team) ? parsed.team : [],
      partners: Array.isArray(parsed.partners) ? parsed.partners : [],
    };
    renderLists();
  }

  async function saveToGitHub(commitMessage) {
    setStatus('Saving changes to GitHub Pages...');
    const content = encodeBase64Utf8(JSON.stringify(state, null, 2) + '\n');
    const res = await ghRequest(`repos/${REPO_OWNER}/${REPO_NAME}/contents/${DATA_PATH}`, {
      method: 'PUT',
      body: JSON.stringify({
        message: commitMessage,
        content,
        sha: currentSha,
        branch: 'main',
      }),
    });
    currentSha = res.content.sha;
    renderLists();
    setStatus('Saved! Changes are pushed to main and will go live on iboytechnologies.me shortly.');
  }

  function renderLists() {
    if (teamCountEl) teamCountEl.textContent = String(state.team.length);
    if (partnerCountEl) partnerCountEl.textContent = String(state.partners.length);

    if (teamListEl) {
      if (!state.team.length) {
        teamListEl.innerHTML = '<p style="color:var(--text-muted);font-size:0.9rem;">No team members yet.</p>';
      } else {
        teamListEl.innerHTML = state.team
          .map((m) => `
            <div class="hub-mini-card" style="align-items:flex-start;">
              <div class="hub-mini-left">
                ${m.photoUrl
                  ? `<img src="${escapeHtml(m.photoUrl)}" alt="${escapeHtml(m.name)}" style="width:46px;height:46px;border-radius:10px;object-fit:cover;flex-shrink:0;" />`
                  : `<div class="hub-mini-icon icon-tech">${escapeHtml((m.name || 'IB').slice(0, 2).toUpperCase())}</div>`}
                <div>
                  <div class="hub-mini-title">${escapeHtml(m.name)}</div>
                  <div class="hub-mini-sub" style="color:var(--accent);">${escapeHtml(m.role)}</div>
                  <div class="hub-mini-sub">${escapeHtml(m.bio)}</div>
                </div>
              </div>
              <button type="button" class="btn btn-sm btn-ghost" data-remove-team="${escapeHtml(m.id)}" style="color:#fb7185;border-color:rgba(244,63,94,0.35);">Remove</button>
            </div>
          `)
          .join('');
      }
    }

    if (partnerListEl) {
      if (!state.partners.length) {
        partnerListEl.innerHTML = '<p style="color:var(--text-muted);font-size:0.9rem;">No partners yet.</p>';
      } else {
        partnerListEl.innerHTML = state.partners
          .map((p) => `
            <div class="hub-mini-card" style="align-items:flex-start;">
              <div class="hub-mini-left">
                ${p.logoUrl
                  ? `<img src="${escapeHtml(p.logoUrl)}" alt="${escapeHtml(p.name)}" style="width:46px;height:46px;border-radius:10px;object-fit:cover;flex-shrink:0;" />`
                  : `<div class="hub-mini-icon icon-care">🤝</div>`}
                <div>
                  <div class="hub-mini-title">${escapeHtml(p.name)} <span class="pill" style="margin-left:6px;">${escapeHtml(PARTNER_CATEGORIES[p.category] || p.category)}</span></div>
                  <div class="hub-mini-sub">${escapeHtml(p.description)}</div>
                  ${p.websiteUrl ? `<div class="hub-mini-sub" style="color:var(--accent);">${escapeHtml(p.websiteUrl)}</div>` : ''}
                </div>
              </div>
              <button type="button" class="btn btn-sm btn-ghost" data-remove-partner="${escapeHtml(p.id)}" style="color:#fb7185;border-color:rgba(244,63,94,0.35);">Remove</button>
            </div>
          `)
          .join('');
      }
    }
  }

  async function authenticate(token, persist) {
    activeToken = token.trim();
    if (!activeToken) return;
    if (loginStatus) {
      loginStatus.textContent = 'Verifying admin access...';
      loginStatus.style.color = 'var(--text-muted)';
    }

    try {
      const [user, repo] = await Promise.all([
        ghRequest('user'),
        ghRequest(`repos/${REPO_OWNER}/${REPO_NAME}`),
      ]);

      if (repo.permissions && repo.permissions.push === false) {
        throw new Error('This token does not have write access to iboy-technologies.github.io.');
      }

      if (persist) {
        localStorage.setItem(TOKEN_KEY, activeToken);
      } else {
        sessionStorage.setItem(TOKEN_KEY, activeToken);
      }

      if (adminUserBadge) adminUserBadge.textContent = `Signed in as @${user.login}`;
      await loadFromGitHub();

      if (loginPanel) loginPanel.style.display = 'none';
      if (dashboardPanel) dashboardPanel.style.display = 'block';
      setStatus('Connected to iboy-technologies.github.io (main).');
    } catch (err) {
      activeToken = '';
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      if (loginStatus) {
        loginStatus.textContent = err.message || 'Authentication failed.';
        loginStatus.style.color = '#fb7185';
      }
    }
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      authenticate(tokenInput?.value || '', Boolean(rememberCheck?.checked));
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      activeToken = '';
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      if (dashboardPanel) dashboardPanel.style.display = 'none';
      if (loginPanel) loginPanel.style.display = 'block';
      if (tokenInput) tokenInput.value = '';
      if (loginStatus) loginStatus.textContent = '';
    });
  }

  if (addTeamForm) {
    addTeamForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('memberName')?.value.trim() || '';
      const role = document.getElementById('memberRole')?.value.trim() || '';
      const bio = document.getElementById('memberBio')?.value.trim() || '';
      let photoUrl = document.getElementById('memberPhotoUrl')?.value.trim() || '';
      const fileInput = document.getElementById('memberPhotoFile');

      if (!name || !role) return;

      try {
        if (fileInput?.files?.[0]) {
          setStatus('Uploading team member photo...');
          photoUrl = await uploadImageToRepo(fileInput.files[0], 'team');
        }
        state.team.push({
          id: `team-${Date.now()}`,
          name,
          role,
          bio,
          photoUrl,
        });
        await saveToGitHub(`Add team member: ${name}`);
        addTeamForm.reset();
      } catch (err) {
        setStatus(err.message || 'Failed to add team member.', true);
      }
    });
  }

  if (addPartnerForm) {
    addPartnerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('partnerName')?.value.trim() || '';
      const category = document.getElementById('partnerCategory')?.value || 'tech';
      const description = document.getElementById('partnerDesc')?.value.trim() || '';
      const websiteUrl = document.getElementById('partnerUrl')?.value.trim() || '';
      let logoUrl = document.getElementById('partnerLogoUrl')?.value.trim() || '';
      const fileInput = document.getElementById('partnerLogoFile');

      if (!name || !description) return;

      try {
        if (fileInput?.files?.[0]) {
          setStatus('Uploading partner logo...');
          logoUrl = await uploadImageToRepo(fileInput.files[0], 'partner');
        }
        state.partners.push({
          id: `partner-${Date.now()}`,
          name,
          category,
          description,
          websiteUrl,
          logoUrl,
        });
        await saveToGitHub(`Add partner: ${name}`);
        addPartnerForm.reset();
      } catch (err) {
        setStatus(err.message || 'Failed to add partner.', true);
      }
    });
  }

  document.addEventListener('click', async (e) => {
    const teamBtn = e.target.closest('[data-remove-team]');
    if (teamBtn) {
      const id = teamBtn.getAttribute('data-remove-team');
      const member = state.team.find((m) => m.id === id);
      if (!member || !window.confirm(`Remove team member "${member.name}"?`)) return;
      try {
        state.team = state.team.filter((m) => m.id !== id);
        await saveToGitHub(`Remove team member: ${member.name}`);
      } catch (err) {
        setStatus(err.message || 'Failed to remove team member.', true);
      }
      return;
    }

    const partnerBtn = e.target.closest('[data-remove-partner]');
    if (partnerBtn) {
      const id = partnerBtn.getAttribute('data-remove-partner');
      const partner = state.partners.find((p) => p.id === id);
      if (!partner || !window.confirm(`Remove partner "${partner.name}"?`)) return;
      try {
        state.partners = state.partners.filter((p) => p.id !== id);
        await saveToGitHub(`Remove partner: ${partner.name}`);
      } catch (err) {
        setStatus(err.message || 'Failed to remove partner.', true);
      }
    }
  });

  const saved = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  if (saved) {
    authenticate(saved, Boolean(localStorage.getItem(TOKEN_KEY)));
  }
});
