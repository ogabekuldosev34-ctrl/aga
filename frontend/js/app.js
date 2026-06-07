// ─── App Router & Core Utilities ─────────────────────────────────────────────

let currentPage = 'dashboard';
const pages = ['dashboard', 'doctors', 'patients', 'diagnoses', 'patient-profile'];

const pageConfig = {
  'dashboard':       { title: 'Панель управления',      subtitle: 'Обзор системы Care Track Clinic' },
  'doctors':         { title: 'Врачи',                  subtitle: 'Управление медицинским персоналом' },
  'patients':        { title: 'Пациенты',               subtitle: 'Картотека пациентов клиники' },
  'diagnoses':       { title: 'Диагнозы и заболевания', subtitle: 'История диагнозов МКБ-10' },
  'patient-profile': { title: 'Профиль пациента',       subtitle: 'Детальная карточка пациента' },
};

// ─── Navigate ─────────────────────────────────────────────────────────────────
function navigate(page, params = {}) {
  if (!pages.includes(page)) return;

  // ── RBAC access guard ──────────────────────────────────────────────────────
  if (!canAccess(page)) {
    // Show access-denied in a safe fallback view
    currentPage = page;
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
    // Render denial into a generic container
    const fallback = document.getElementById('page-dashboard');
    if (fallback) {
      fallback.classList.add('active');
      fallback.innerHTML = renderAccessDenied(page);
    }
    const cfg = pageConfig[page] || pageConfig['dashboard'];
    document.getElementById('header-title').textContent = 'Нет доступа';
    document.getElementById('header-subtitle').textContent = cfg.subtitle || '';
    return;
  }

  currentPage = page;

  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const navEl = document.getElementById(`nav-${page}`);
  if (navEl) navEl.classList.add('active');
  else {
    document.getElementById('nav-patients')?.classList.add('active');
  }

  // Show/hide patient profile nav item
  const profileNavItem = document.getElementById('nav-patient-profile');
  if (page === 'patient-profile' && params.name) {
    profileNavItem.style.display = 'flex';
    document.getElementById('nav-profile-name').textContent = params.name.split(' ')[0];
  } else if (page !== 'patient-profile') {
    profileNavItem.style.display = 'none';
  }

  // Show/hide breadcrumb and search
  const breadcrumb = document.getElementById('header-breadcrumb');
  const searchBox = document.getElementById('header-search-box');
  if (page === 'patient-profile') {
    breadcrumb.style.display = 'flex';
    searchBox.style.display = 'none';
  } else {
    breadcrumb.style.display = 'none';
    searchBox.style.display = 'flex';
  }

  // Update views
  document.querySelectorAll('.page-view').forEach(el => el.classList.remove('active'));
  const viewEl = document.getElementById(`page-${page}`);
  if (viewEl) viewEl.classList.add('active');

  // Update header titles
  const cfg = pageConfig[page];
  document.getElementById('header-title').textContent = params.title || cfg.title;
  document.getElementById('header-subtitle').textContent = params.subtitle || cfg.subtitle;

  // Load page data
  if (page === 'dashboard')       loadDashboard();
  if (page === 'doctors')         loadDoctors();
  if (page === 'patients')        loadPatients();
  if (page === 'diagnoses')       loadDiagnoses();
  if (page === 'patient-profile') loadPatientProfile(params.patientId);
}

// ─── App Init ─────────────────────────────────────────────────────────────────
function initApp() {
  // Inject role switcher into header
  const headerRight = document.getElementById('header-right-controls');
  if (headerRight) headerRight.insertAdjacentHTML('afterbegin', renderRoleSwitcher());

  // Nav click handlers
  document.querySelectorAll('.nav-item[data-page]').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.page));
  });

  // Modal close handlers
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  });

  // Global search input
  document.getElementById('global-search').addEventListener('input', (e) => {
    if (currentPage === 'doctors')   applyDoctorFilters();
    if (currentPage === 'patients')  applyPatientFilters();
    if (currentPage === 'diagnoses') applyDiagnosisFilters();
  });

  // ESC to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Apply initial role UI (visibility, avatar, etc.)
  applyRoleToUI();

  // Initial load
  navigate('dashboard');
  loadBadges();
}

// ─── Load Badges ──────────────────────────────────────────────────────────────
async function loadBadges() {
  try {
    const stats = await API.getStats();
    document.getElementById('badge-doctors').textContent = stats.total_doctors;
    document.getElementById('badge-patients').textContent = stats.total_patients;
    document.getElementById('badge-diagnoses').textContent = stats.total_diagnoses;
  } catch (e) {
    console.warn('Could not load badges:', e.message);
  }
}

// ─── Modal ────────────────────────────────────────────────────────────────────
function openModal(title, bodyHTML, footerHTML, size = '') {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHTML;
  document.getElementById('modal-footer').innerHTML = footerHTML;
  const box = document.getElementById('modal-box');
  box.style.maxWidth = size === 'lg' ? '600px' : '460px';
  document.getElementById('modal-overlay').classList.add('open');
}

// ─── Close Modal ──────────────────────────────────────────────────────────────
function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  document.getElementById('modal-body').innerHTML = '';
  document.getElementById('modal-footer').innerHTML = '';
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────
function showConfirm(title, message, onConfirm) {
  const bodyHTML = `<div style="padding: 10px 0; color: var(--text-secondary); line-height: 1.5; font-size: 14px">${message.replace(/\n/g, '<br>')}</div>`;
  const footerHTML = `
    <button class="btn btn-secondary" onclick="closeModal()">Отмена</button>
    <button class="btn btn-danger" id="btn-confirm-action">Подтвердить</button>
  `;
  openModal(title, bodyHTML, footerHTML);
  document.getElementById('btn-confirm-action').onclick = () => {
    closeModal();
    onConfirm();
  };
}

// ─── Toast Notifications ──────────────────────────────────────────────────────
function showToast(message, type = 'info') {
  const icons = { success: '✓', error: '✗', info: 'i' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span> ${message}`;
  document.getElementById('toast-container').appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ─── Table Footer Counter ─────────────────────────────────────────────────────
function setTableCount(id, shown, total) {
  const el = document.getElementById(id);
  if (!el) return;
  if (shown === total) {
    el.innerHTML = `<span style="color:var(--text-secondary);font-size:11px">Всего записей: <b>${total}</b></span>`;
  } else {
    el.innerHTML = `<span style="color:var(--text-secondary);font-size:11px">Показано <b>${shown}</b> из <b>${total}</b></span>`;
  }
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function gradientClass(index) {
  return '';
}

function initials(name) {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateFull(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

function severityLabel(s) {
  const map = { mild: 'Лёгкая', moderate: 'Средняя', severe: 'Тяжёлая', critical: 'Критическая' };
  return map[s] || s;
}

function genderLabel(g) {
  return g === 'male' ? 'Мужской' : g === 'female' ? 'Женский' : '—';
}

function calcAge(birthDate) {
  if (!birthDate) return '—';
  const today = new Date();
  const birth = new Date(birthDate + 'T00:00:00');
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age--;
  return `${age} лет`;
}

function escapeHtml(text) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(text || ''));
  return d.innerHTML;
}
