// ─── Patients Page — полный CRUD + фильтры + профиль ─────────────────────────

let allPatients = [];
let patientsDoctorsList = [];

async function loadPatients() {
  try {
    [allPatients, patientsDoctorsList] = await Promise.all([
      API.getPatients(),
      API.getDoctors(),
    ]);
    populatePatientFilters(patientsDoctorsList);
    applyPatientFilters();
    setupPatientHandlers();
  } catch (e) {
    document.getElementById('patients-tbody').innerHTML =
      `<tr><td colspan="7"><div class="empty-state"><p>${e.message}</p></div></td></tr>`;
    showToast('Ошибка загрузки пациентов: ' + e.message, 'error');
  }
}

// ─── Populate filter dropdowns ────────────────────────────────────────────────
function populatePatientFilters(doctors) {
  const docSel = document.getElementById('filter-patient-doctor');
  docSel.innerHTML = '<option value="">Все врачи</option>' +
    doctors.map(d => `<option value="${d.id}">${escapeHtml(d.full_name)}</option>`).join('');
}

// ─── Apply all active filters ─────────────────────────────────────────────────
function applyPatientFilters() {
  const q       = (document.getElementById('search-patients')?.value || document.getElementById('global-search')?.value || '').toLowerCase();
  const gender  = document.getElementById('filter-patient-gender')?.value || '';
  const blood   = document.getElementById('filter-patient-blood')?.value || '';
  const docId   = document.getElementById('filter-patient-doctor')?.value || '';

  const filtered = allPatients.filter(p => {
    const matchQ      = !q || p.full_name.toLowerCase().includes(q) ||
                        (p.doctor_name || '').toLowerCase().includes(q) ||
                        (p.address || '').toLowerCase().includes(q);
    const matchGender = !gender || p.gender === gender;
    const matchBlood  = !blood || p.blood_type === blood;
    const matchDoc    = !docId || String(p.doctor_id) === docId;
    return matchQ && matchGender && matchBlood && matchDoc;
  });

  renderPatientsTable(filtered);
  setTableCount('patients-count', filtered.length, allPatients.length);
}

// ─── Render table ─────────────────────────────────────────────────────────────
function renderPatientsTable(patients) {
  const tbody = document.getElementById('patients-tbody');
  if (!patients.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><p>Пациенты не найдены</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = patients.map((p, i) => `
    <tr class="clickable-row" onclick="openPatientProfile(${p.id})" style="cursor:pointer" title="Открыть профиль">
      <td>
        <div class="name-cell">
          <div class="avatar">${initials(p.full_name)}</div>
          <div class="name-meta">
            <span class="name-primary">${escapeHtml(p.full_name)}</span>
            <span class="name-secondary">${p.blood_type ? '🩸 ' + escapeHtml(p.blood_type) : 'ID #' + p.id}</span>
          </div>
        </div>
      </td>
      <td>
        <span class="badge badge-${p.gender || 'male'}">${genderLabel(p.gender)}</span>
      </td>
      <td style="color:var(--text-secondary)">
        ${formatDate(p.birth_date)}
        <span style="color:var(--text-muted);font-size:11px">(${calcAge(p.birth_date)})</span>
      </td>
      <td>
        ${p.blood_type
          ? `<span style="font-weight:700;color:var(--accent-pink)">${escapeHtml(p.blood_type)}</span>`
          : '<span style="color:var(--text-muted)">—</span>'
        }
      </td>
      <td style="color:var(--text-secondary)">${escapeHtml(p.phone || '—')}</td>
      <td>
        <span class="badge badge-spec">${escapeHtml(p.doctor_name || '—')}</span>
      </td>
      <td onclick="event.stopPropagation()">
        <div class="action-btns">
          <button class="btn btn-secondary btn-sm" onclick="openPatientProfile(${p.id})" title="Профиль пациента">
            👤 Профиль
          </button>
          ${can('update', 'patients') ? `
          <button class="btn btn-secondary btn-sm" onclick="editPatient(${p.id})" title="Редактировать">
            ✏️ Изм.
          </button>` : ''}
          ${can('delete', 'patients') ? `
          <button class="btn btn-danger btn-sm" onclick="deletePatient(${p.id}, '${escapeHtml(p.full_name)}')" title="Удалить">
            🗑️ Удал.
          </button>` : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

// ─── Open Patient Profile ─────────────────────────────────────────────────────
function openPatientProfile(patientId) {
  const patient = allPatients.find(p => p.id === patientId);
  navigate('patient-profile', {
    patientId,
    name: patient?.full_name || 'Профиль',
    title: patient?.full_name || 'Профиль пациента',
    subtitle: patient ? `${genderLabel(patient.gender)} · ${calcAge(patient.birth_date)}` : '',
  });
}

// ─── Handlers ─────────────────────────────────────────────────────────────────
function setupPatientHandlers() {
  const addBtn = document.getElementById('btn-add-patient');
  if (addBtn) {
    if (can('create', 'patients')) {
      addBtn.style.display = '';
      addBtn.onclick = () => openPatientModal(null);
    } else {
      addBtn.style.display = 'none';
    }
  }
  document.getElementById('search-patients').oninput = applyPatientFilters;
  document.getElementById('filter-patient-gender').onchange = applyPatientFilters;
  document.getElementById('filter-patient-blood').onchange = applyPatientFilters;
  document.getElementById('filter-patient-doctor').onchange = applyPatientFilters;
}

// ─── Doctor options for select ────────────────────────────────────────────────
function buildDoctorOptions(selectedId) {
  const list = patientsDoctorsList.length ? patientsDoctorsList : (allDoctors || []);
  return list.map(d =>
    `<option value="${d.id}" ${d.id === selectedId ? 'selected' : ''}>${escapeHtml(d.full_name)} — ${escapeHtml(d.specialization)}</option>`
  ).join('');
}

// ─── Modal form ───────────────────────────────────────────────────────────────
async function openPatientModal(pat) {
  if (!patientsDoctorsList || !patientsDoctorsList.length) {
    try {
      patientsDoctorsList = await API.getDoctors();
    } catch (e) {
      showToast('Ошибка загрузки списка врачей: ' + e.message, 'error');
    }
  }

  const isEdit = !!pat;
  const v = (id) => isEdit && pat[id] ? escapeHtml(String(pat[id])) : '';

  const body = `
    <div class="form-grid">
      <div class="form-group full">
        <label class="form-label">Полное имя *</label>
        <input class="form-control" id="f-full_name" type="text" placeholder="ФИО пациента" value="${v('full_name')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Пол</label>
        <select class="form-control" id="f-gender">
          <option value="">— Не указан —</option>
          <option value="male"   ${isEdit && pat.gender === 'male'   ? 'selected' : ''}>Мужской</option>
          <option value="female" ${isEdit && pat.gender === 'female' ? 'selected' : ''}>Женский</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Дата рождения</label>
        <input class="form-control" id="f-birth_date" type="date" value="${isEdit && pat.birth_date ? pat.birth_date : ''}" />
      </div>
      <div class="form-group">
        <label class="form-label">Телефон</label>
        <input class="form-control" id="f-phone" type="text" placeholder="+998 90 000-00-00" value="${v('phone')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input class="form-control" id="f-email" type="email" value="${v('email')}" />
      </div>
      <div class="form-group">
        <label class="form-label">Группа крови</label>
        <select class="form-control" id="f-blood_type">
          <option value="">— Не указана —</option>
          ${['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bt =>
            `<option value="${bt}" ${isEdit && pat.blood_type === bt ? 'selected' : ''}>${bt}</option>`
          ).join('')}
        </select>
      </div>
      <div class="form-group full">
        <label class="form-label">Лечащий врач *</label>
        <select class="form-control" id="f-doctor_id">
          <option value="">— Выберите врача —</option>
          ${buildDoctorOptions(isEdit ? pat.doctor_id : null)}
        </select>
      </div>
      <div class="form-group full">
        <label class="form-label">Адрес</label>
        <input class="form-control" id="f-address" type="text" placeholder="Город, улица, дом" value="${v('address')}" />
      </div>
    </div>`;

  const footer = `
    <button class="btn btn-secondary" onclick="closeModal()">Отмена</button>
    <button class="btn btn-primary" onclick="savePatientForm(${isEdit ? pat.id : 'null'})">
      ${isEdit ? 'Сохранить' : 'Создать'}
    </button>`;

  openModal(isEdit ? 'Редактировать пациента' : 'Новый пациент', body, footer);
  setTimeout(() => document.getElementById('f-full_name')?.focus(), 100);
}

async function editPatient(id) {
  try {
    const pat = await API.getPatient(id);
    await openPatientModal(pat);
  } catch (e) {
    showToast('Ошибка: ' + e.message, 'error');
  }
}

async function savePatientForm(id) {
  const fullName = document.getElementById('f-full_name').value.trim();
  const doctorId = parseInt(document.getElementById('f-doctor_id').value);

  if (!fullName)  { showToast('Введите имя пациента', 'error'); return; }
  if (!doctorId)  { showToast('Выберите лечащего врача', 'error'); return; }

  const data = {
    full_name:  fullName,
    gender:     document.getElementById('f-gender').value || null,
    birth_date: document.getElementById('f-birth_date').value || null,
    phone:      document.getElementById('f-phone').value.trim() || null,
    email:      document.getElementById('f-email').value.trim() || null,
    blood_type: document.getElementById('f-blood_type').value || null,
    address:    document.getElementById('f-address').value.trim() || null,
    doctor_id:  doctorId,
  };

  try {
    if (id) {
      await API.updatePatient(id, data);
      showToast('Данные пациента обновлены', 'success');
    } else {
      await API.createPatient(data);
      showToast('Пациент зарегистрирован', 'success');
    }
    closeModal();
    loadPatients();
    loadBadges();
    if (currentPage === 'patient-profile' && window.currentProfileId === id) {
      loadPatientProfile(id);
    }
  } catch (e) {
    showToast('Ошибка: ' + e.message, 'error');
  }
}

function deletePatient(id, name) {
  showConfirm(
    'Удаление пациента',
    `Удалить пациента "${name}"?\n\n⚠️ Это также удалит все его диагнозы.`,
    async () => {
      try {
        await API.deletePatient(id);
        showToast(`Пациент "${name}" удалён`, 'success');
        loadPatients();
        loadBadges();
      } catch (e) {
        showToast('Ошибка удаления: ' + e.message, 'error');
      }
    }
  );
}

// Helper for diagnoses.js
function getPatientsList() {
  return allPatients;
}
