// ─── Doctors Page — полный CRUD + фильтры ────────────────────────────────────

let allDoctors = [];

async function loadDoctors() {
  try {
    allDoctors = await API.getDoctors();
    populateDoctorFilters(allDoctors);
    applyDoctorFilters();
    setupDoctorHandlers();
  } catch (e) {
    document.getElementById('doctors-tbody').innerHTML =
      `<tr><td colspan="7"><div class="empty-state"><p>${e.message}</p></div></td></tr>`;
    showToast('Ошибка загрузки врачей: ' + e.message, 'error');
  }
}

// ─── Populate filter dropdowns ────────────────────────────────────────────────
function populateDoctorFilters(doctors) {
  const depts = [...new Set(doctors.map(d => d.department).filter(Boolean))].sort();
  const specs = [...new Set(doctors.map(d => d.specialization).filter(Boolean))].sort();

  const deptSel = document.getElementById('filter-doctor-dept');
  const specSel = document.getElementById('filter-doctor-spec');

  deptSel.innerHTML = '<option value="">Все отделения</option>' +
    depts.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
  specSel.innerHTML = '<option value="">Все специализации</option>' +
    specs.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');
}

// ─── Apply all active filters ─────────────────────────────────────────────────
function applyDoctorFilters() {
  const q    = (document.getElementById('search-doctors')?.value || document.getElementById('global-search')?.value || '').toLowerCase();
  const dept = document.getElementById('filter-doctor-dept')?.value || '';
  const spec = document.getElementById('filter-doctor-spec')?.value || '';

  const filtered = allDoctors.filter(d => {
    const matchQ    = !q || d.full_name.toLowerCase().includes(q) ||
                      d.specialization.toLowerCase().includes(q) ||
                      d.department.toLowerCase().includes(q);
    const matchDept = !dept || d.department === dept;
    const matchSpec = !spec || d.specialization === spec;
    return matchQ && matchDept && matchSpec;
  });

  renderDoctorsTable(filtered);
  setTableCount('doctors-count', filtered.length, allDoctors.length);
}

// ─── Render table ─────────────────────────────────────────────────────────────
function renderDoctorsTable(doctors) {
  const tbody = document.getElementById('doctors-tbody');
  if (!doctors.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><p>Врачи не найдены</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = doctors.map((doc, i) => `
    <tr>
      <td>
        <div class="name-cell">
          <div class="avatar">${initials(doc.full_name)}</div>
          <div class="name-meta">
            <span class="name-primary">${escapeHtml(doc.full_name)}</span>
            <span class="name-secondary">ID #${doc.id}</span>
          </div>
        </div>
      </td>
      <td><span class="badge badge-spec">${escapeHtml(doc.specialization)}</span></td>
      <td>${escapeHtml(doc.department)}</td>
      <td style="color:var(--text-secondary)">${escapeHtml(doc.phone || '—')}</td>
      <td style="color:var(--text-secondary)">${escapeHtml(doc.email || '—')}</td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="navigate('patients')" style="padding: 2px 6px">
          <b>${doc.patient_count ?? 0}</b> пац.
        </button>
      </td>
      <td>
        <div class="action-btns">
          ${can('update', 'doctors') ? `
          <button class="btn btn-secondary btn-sm" onclick="editDoctor(${doc.id})" title="Редактировать">
            ✏️ Изм.
          </button>` : ''}
          ${can('delete', 'doctors') ? `
          <button class="btn btn-danger btn-sm" onclick="deleteDoctor(${doc.id}, '${escapeHtml(doc.full_name)}')" title="Удалить">
            🗑️ Удал.
          </button>` : ''}
          ${!can('update', 'doctors') && !can('delete', 'doctors') ? `
          <span style="color:var(--text-muted);font-size:11px">🔒 Просмотр</span>` : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

// ─── Handlers ─────────────────────────────────────────────────────────────────
function setupDoctorHandlers() {
  const addBtn = document.getElementById('btn-add-doctor');
  if (addBtn) {
    if (can('create', 'doctors')) {
      addBtn.style.display = '';
      addBtn.onclick = () => openDoctorModal(null);
    } else {
      addBtn.style.display = 'none';
    }
  }
  document.getElementById('search-doctors').oninput = applyDoctorFilters;
  document.getElementById('filter-doctor-dept').onchange = applyDoctorFilters;
  document.getElementById('filter-doctor-spec').onchange = applyDoctorFilters;
}

// ─── Modal form ───────────────────────────────────────────────────────────────
function openDoctorModal(doc) {
  const isEdit = !!doc;
  const v = (id) => isEdit && doc[id] ? escapeHtml(doc[id]) : '';

  const body = `
    <div class="form-grid">
      <div class="form-group full">
        <label class="form-label">Полное имя *</label>
        <input class="form-control" id="f-full_name" type="text" placeholder="ФИО врача" value="${v('full_name')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Специализация *</label>
        <input class="form-control" id="f-specialization" type="text" placeholder="напр. Кардиолог" value="${v('specialization')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Отделение *</label>
        <input class="form-control" id="f-department" type="text" placeholder="напр. Кардиологическое" value="${v('department')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Телефон</label>
        <input class="form-control" id="f-phone" type="text" placeholder="+998 90 000-00-00" value="${v('phone')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input class="form-control" id="f-email" type="email" placeholder="doctor@caretrack.uz" value="${v('email')}" />
      </div>
    </div>`;

  const footer = `
    <button class="btn btn-secondary" onclick="closeModal()">Отмена</button>
    <button class="btn btn-primary" onclick="saveDoctorForm(${isEdit ? doc.id : 'null'})">
      ${isEdit ? 'Сохранить' : 'Создать'}
    </button>`;

  openModal(isEdit ? 'Редактировать врача' : 'Новый врач', body, footer);
  setTimeout(() => document.getElementById('f-full_name')?.focus(), 100);
}

async function editDoctor(id) {
  try {
    const doc = await API.getDoctor(id);
    openDoctorModal(doc);
  } catch (e) {
    showToast('Ошибка: ' + e.message, 'error');
  }
}

async function saveDoctorForm(id) {
  const data = {
    full_name:      document.getElementById('f-full_name').value.trim(),
    specialization: document.getElementById('f-specialization').value.trim(),
    department:     document.getElementById('f-department').value.trim(),
    phone:          document.getElementById('f-phone').value.trim() || null,
    email:          document.getElementById('f-email').value.trim() || null,
  };

  if (!data.full_name)      { showToast('Введите имя врача', 'error'); return; }
  if (!data.specialization) { showToast('Введите специализацию', 'error'); return; }
  if (!data.department)     { showToast('Введите отделение', 'error'); return; }

  try {
    if (id) {
      await API.updateDoctor(id, data);
      showToast(`Данные врача обновлены`, 'success');
    } else {
      await API.createDoctor(data);
      showToast('Врач добавлен в систему', 'success');
    }
    closeModal();
    loadDoctors();
    loadBadges();
  } catch (e) {
    showToast('Ошибка: ' + e.message, 'error');
  }
}

function deleteDoctor(id, name) {
  showConfirm(
    'Удаление врача',
    `Удалить врача "${name}"?\n\n⚠️ Это также удалит всех его пациентов и их диагнозы.`,
    async () => {
      try {
        await API.deleteDoctor(id);
        showToast(`Врач "${name}" удалён`, 'success');
        loadDoctors();
        loadBadges();
      } catch (e) {
        showToast('Ошибка удаления: ' + e.message, 'error');
      }
    }
  );
}

// Helper for patients.js
function getDoctorsList() {
  return allDoctors;
}
