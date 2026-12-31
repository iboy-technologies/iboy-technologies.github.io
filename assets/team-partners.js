// iBOY Technologies — Dynamic Team & Partners Renderer
const CATEGORY_LABELS = {
  tech: 'Technology Partners',
  ngo: 'NGOs & Humanitarian',
  ministry: 'Ministries & Regulators',
  supporter: 'Sponsors & Supporters',
};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.addEventListener('DOMContentLoaded', async () => {
  const teamGrid = document.getElementById('teamGrid');
  const partnersGrid = document.getElementById('partnersGrid');
  const partnerTabs = document.querySelectorAll('[data-partner-tab]');

  let allPartners = [];
  let activeFilter = 'all';

  function renderTeam(team) {
    if (!teamGrid) return;
    if (!team.length) {
      teamGrid.innerHTML = '<div class="pillar-card"><p>No team members added yet. Sign in to the Admin Portal to add members.</p></div>';
      return;
    }

    teamGrid.innerHTML = team
      .map((m) => {
        const initials = escapeHtml((m.name || 'IB').slice(0, 2).toUpperCase());
        const media = m.photoUrl
          ? `<img class="team-photo" src="${escapeHtml(m.photoUrl)}" alt="${escapeHtml(m.name)}" loading="lazy" />`
          : `<div class="team-photo" style="display:grid;place-items:center;background:rgba(6,182,212,0.12);color:var(--accent);font-size:2rem;font-weight:700;">${initials}</div>`;
        return `
          <article class="team-card">
            ${media}
            <div class="team-info">
              <h3>${escapeHtml(m.name)}</h3>
              <p style="color:var(--accent);font-weight:600;margin-bottom:6px;">${escapeHtml(m.role)}</p>
              <p>${escapeHtml(m.bio)}</p>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderPartners() {
    if (!partnersGrid) return;
    const list = activeFilter === 'all'
      ? allPartners
      : allPartners.filter((p) => p.category === activeFilter);

    if (!list.length) {
      partnersGrid.innerHTML = '<div class="pillar-card"><p>No partners listed in this category yet.</p></div>';
      return;
    }

    partnersGrid.innerHTML = list
      .map((p) => {
        const label = CATEGORY_LABELS[p.category] || 'Partner';
        const logo = p.logoUrl
          ? `<img src="${escapeHtml(p.logoUrl)}" alt="${escapeHtml(p.name)}" style="width:44px;height:44px;border-radius:10px;object-fit:cover;" />`
          : `<div class="hub-mini-icon icon-tech" style="width:44px;height:44px;">🤝</div>`;
        const link = p.websiteUrl
          ? `<a href="${escapeHtml(p.websiteUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-ghost" style="margin-top:auto;align-self:flex-start;">Visit Partner ↗</a>`
          : '';
        return `
          <article class="pillar-card" style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;align-items:center;gap:12px;">
              ${logo}
              <div>
                <span class="service-tag">${escapeHtml(label)}</span>
                <h3 style="margin:2px 0 0;">${escapeHtml(p.name)}</h3>
              </div>
            </div>
            <p>${escapeHtml(p.description)}</p>
            ${link}
          </article>
        `;
      })
      .join('');
  }

  partnerTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFilter = tab.getAttribute('data-partner-tab') || 'all';
      partnerTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderPartners();
    });
  });

  try {
    const res = await fetch(`data/team-partners.json?t=${Date.now()}`);
    if (!res.ok) throw new Error('Failed to load team-partners.json');
    const data = await res.json();
    renderTeam(Array.isArray(data.team) ? data.team : []);
    allPartners = Array.isArray(data.partners) ? data.partners : [];
    renderPartners();
  } catch (err) {
    if (teamGrid) teamGrid.innerHTML = '<div class="pillar-card"><p>Unable to load team members right now.</p></div>';
    if (partnersGrid) partnersGrid.innerHTML = '<div class="pillar-card"><p>Unable to load partners right now.</p></div>';
  }
});
