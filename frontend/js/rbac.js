// ─── RBAC — Role-Based Access Control ────────────────────────────────────────
// Roles: administrator | clinician | receptionist
// Permissions matrix is additive: each role is granted specific abilities.

const ROLES = {
  administrator: {
    label:      'Администратор',
    icon:       '🛡️',
    color:      '#6366f1',        // indigo
    bg:         '#eef2ff',
    description: 'Полный доступ ко всем функциям системы',
    canCreate:  { doctors: true,  patients: true,  diagnoses: true  },
    canUpdate:  { doctors: true,  patients: true,  diagnoses: true  },
    canDelete:  { doctors: true,  patients: true,  diagnoses: true  },
    canView:    { doctors: true,  patients: true,  diagnoses: true  },
    canManage:  { doctors: true },   // access to Doctors CRUD page
    canAccess:  ['dashboard', 'doctors', 'patients', 'diagnoses', 'patient-profile'],
  },
  clinician: {
    label:      'Врач (Клиницист)',
    icon:       '🩺',
    color:      '#0284c7',        // cyan
    bg:         '#e0f2fe',
    description: 'Просмотр и редактирование пациентов и диагнозов. Без удалений.',
    canCreate:  { doctors: false, patients: false,  diagnoses: true  },
    canUpdate:  { doctors: false, patients: true,   diagnoses: true  },
    canDelete:  { doctors: false, patients: false,  diagnoses: false },
    canView:    { doctors: true,  patients: true,   diagnoses: true  },
    canManage:  { doctors: false },
    canAccess:  ['dashboard', 'doctors', 'patients', 'diagnoses', 'patient-profile'],
  },
  receptionist: {
    label:      'Регистратор',
    icon:       '📋',
    color:      '#10b981',        // green
    bg:         '#d1fae5',
    description: 'Регистрация пациентов и просмотр расписания врачей. Без диагнозов.',
    canCreate:  { doctors: false, patients: true,   diagnoses: false },
    canUpdate:  { doctors: false, patients: false,  diagnoses: false },
    canDelete:  { doctors: false, patients: false,  diagnoses: false },
    canView:    { doctors: true,  patients: true,   diagnoses: false },
    canManage:  { doctors: false },
    canAccess:  ['dashboard', 'doctors', 'patients', 'patient-profile'],
  },
};

// ─── Current role state ───────────────────────────────────────────────────────
let currentRole = localStorage.getItem('mrms_role') || 'administrator';
if (!ROLES[currentRole]) currentRole = 'administrator';

function getRole() { return currentRole; }
function getRoleDef() { return ROLES[currentRole]; }

function can(action, resource) {
  const role = ROLES[currentRole];
  if (!role) return false;
  const bucket = `can${action.charAt(0).toUpperCase() + action.slice(1)}`;
  return role[bucket]?.[resource] === true;
}

function canAccess(page) {
  return ROLES[currentRole]?.canAccess?.includes(page) ?? false;
}

function setRole(newRole) {
  if (!ROLES[newRole]) return;
  currentRole = newRole;
  localStorage.setItem('mrms_role', newRole);
  applyRoleToUI();
  // Refresh current page to re-apply guards
  navigate(currentPage);
  loadBadges();
}

// ─── Role Switcher UI ─────────────────────────────────────────────────────────
function renderRoleSwitcher() {
  const role = getRoleDef();
  return `
    <div class="role-switcher" id="role-switcher-wrapper">
      <div class="role-current" id="role-trigger" onclick="toggleRoleMenu()">
        <span class="role-icon-badge" style="background:${role.bg};color:${role.color}">${role.icon}</span>
        <div class="role-text">
          <span class="role-name" id="role-name-display">${role.label}</span>
          <span class="role-desc-tiny" id="role-desc-display">Роль</span>
        </div>
        <span class="role-chevron" id="role-chevron">▾</span>
      </div>
      <div class="role-dropdown" id="role-dropdown">
        ${Object.entries(ROLES).map(([key, r]) => `
          <div class="role-option ${key === currentRole ? 'active' : ''}"
               id="role-opt-${key}"
               onclick="setRole('${key}')">
            <span class="role-opt-icon" style="background:${r.bg};color:${r.color}">${r.icon}</span>
            <div class="role-opt-text">
              <span class="role-opt-name">${r.label}</span>
              <span class="role-opt-desc">${r.description}</span>
            </div>
            ${key === currentRole ? '<span class="role-check">✓</span>' : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

let _roleMenuOpen = false;
function toggleRoleMenu() {
  _roleMenuOpen = !_roleMenuOpen;
  const dd = document.getElementById('role-dropdown');
  const ch = document.getElementById('role-chevron');
  if (dd) dd.classList.toggle('open', _roleMenuOpen);
  if (ch) ch.style.transform = _roleMenuOpen ? 'rotate(180deg)' : '';
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (_roleMenuOpen && !e.target.closest('#role-switcher-wrapper')) {
    _roleMenuOpen = false;
    const dd = document.getElementById('role-dropdown');
    const ch = document.getElementById('role-chevron');
    if (dd) dd.classList.remove('open');
    if (ch) ch.style.transform = '';
  }
});

// ─── Apply role-based visibility across UI ────────────────────────────────────
function applyRoleToUI() {
  const role = getRoleDef();

  // Update switcher display
  const nameEl = document.getElementById('role-name-display');
  const iconEl = document.querySelector('.role-icon-badge');
  if (nameEl) nameEl.textContent = role.label;
  if (iconEl) {
    iconEl.textContent = role.icon;
    iconEl.style.background = role.bg;
    iconEl.style.color = role.color;
  }

  // Highlight active option in dropdown
  Object.keys(ROLES).forEach(k => {
    const opt = document.getElementById(`role-opt-${k}`);
    if (opt) opt.classList.toggle('active', k === currentRole);
  });

  // Show/hide Diagnoses nav item for Receptionist
  const diagNav = document.getElementById('nav-diagnoses');
  if (diagNav) diagNav.style.display = canAccess('diagnoses') ? 'flex' : 'none';

  // Show/hide Doctors manage button (nav is always visible but page may restrict)
  // Sidebar nav – always keep visible, access guard is in page render
  updateRoleBanner();
}

// ─── Access-denied page ───────────────────────────────────────────────────────
function renderAccessDenied(page) {
  const role = getRoleDef();
  return `
    <div class="access-denied-wrapper">
      <div class="access-denied-card">
        <div class="access-denied-icon">🔒</div>
        <h2 class="access-denied-title">Доступ ограничен</h2>
        <p class="access-denied-msg">
          Роль <strong>${role.label}</strong> не имеет права просматривать эту страницу.
        </p>
        <button class="btn btn-primary" onclick="navigate('dashboard')">На главную</button>
      </div>
    </div>
  `;
}

// ─── Role banner in page header ───────────────────────────────────────────────
function updateRoleBanner() {
  const role = getRoleDef();
  // Update the user-avatar area to reflect current role
  const avatar = document.getElementById('user-role-avatar');
  if (avatar) {
    avatar.title = role.label + ' — ' + role.description;
    avatar.style.background = role.bg;
    avatar.style.color = role.color;
    avatar.textContent = role.icon;
  }
}

// ─── Permission-aware button helpers ─────────────────────────────────────────
// Renders an action button only if current role has permission
function permBtn(action, resource, html, extraClass = '') {
  if (!can(action, resource)) return '';
  return `<div class="${extraClass}">${html}</div>`;
}

function permShow(action, resource, html) {
  return can(action, resource) ? html : '';
}
