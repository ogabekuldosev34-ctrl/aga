// ─── Diagnoses Page — полный CRUD + фильтры ──────────────────────────────────

let allDiagnoses = [];
let diagnosesPatientsCache = [];

async function loadDiagnoses() {
  // ─ RBAC: Receptionist cannot view diagnoses ───────────────────────────────
  if (!can('view', 'diagnoses')) {
    document.getElementById('diagnoses-tbody').innerHTML =
      `<tr><td colspan="7">
        <div class="access-denied-inline">
          <span class="ad-icon">🔒</span>
          <p>Роль <strong>${getRoleDef().label}</strong> не имеет доступа к диагнозам.</p>
        </div>
      </td></tr>`;
    const addBtn = document.getElementById('btn-add-diagnosis');
    if (addBtn) addBtn.style.display = 'none';
    return;
  }
  try {
    [allDiagnoses, diagnosesPatientsCache] = await Promise.all([
      API.getDiagnoses(),
      API.getPatients(),
    ]);
    populateDiagnosisFilters(diagnosesPatientsCache);
    applyDiagnosisFilters();
    setupDiagnosisHandlers();
  } catch (e) {
    document.getElementById('diagnoses-tbody').innerHTML =
      `<tr><td colspan="7"><div class="empty-state"><p>${e.message}</p></div></td></tr>`;
    showToast('Ошибка загрузки диагнозов: ' + e.message, 'error');
  }
}

// ─── Populate filter dropdowns ────────────────────────────────────────────────
function populateDiagnosisFilters(patients) {
  const patSel = document.getElementById('filter-diagnosis-patient');
  patSel.innerHTML = '<option value="">Все пациенты</option>' +
    patients.map(p => `<option value="${p.id}">${escapeHtml(p.full_name)}</option>`).join('');
}

// ─── Apply all active filters ─────────────────────────────────────────────────
function applyDiagnosisFilters() {
  const q        = (document.getElementById('search-diagnoses')?.value || document.getElementById('global-search')?.value || '').toLowerCase();
  const severity = document.getElementById('filter-diagnosis-severity')?.value || '';
  const patId    = document.getElementById('filter-diagnosis-patient')?.value || '';

  const filtered = allDiagnoses.filter(d => {
    const matchQ   = !q || d.icd_code.toLowerCase().includes(q) ||
                     d.description.toLowerCase().includes(q) ||
                     (d.patient_name || '').toLowerCase().includes(q) ||
                     (d.notes || '').toLowerCase().includes(q);
    const matchSev = !severity || d.severity === severity;
    const matchPat = !patId || String(d.patient_id) === patId;
    return matchQ && matchSev && matchPat;
  });

  renderDiagnosesTable(filtered);
  setTableCount('diagnoses-count', filtered.length, allDiagnoses.length);
}

// ─── Render table ─────────────────────────────────────────────────────────────
function renderDiagnosesTable(diagnoses) {
  const tbody = document.getElementById('diagnoses-tbody');
  if (!diagnoses.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><p>Диагнозы не найдены</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = diagnoses.map(d => `
    <tr>
      <td>
        <span class="icd-badge">${escapeHtml(d.icd_code)}</span>
      </td>
      <td>
        <span style="font-weight:500">${escapeHtml(d.description)}</span>
      </td>
      <td>
        <span class="badge badge-${d.severity}">${severityLabel(d.severity)}</span>
      </td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="openPatientProfileFromDiagnosis(${d.patient_id})" style="padding: 2px 6px">
          👤 ${escapeHtml(d.patient_name || '—')}
        </button>
      </td>
      <td style="color:var(--text-secondary);white-space:nowrap">
        ${formatDate(d.diagnosed_at)}
      </td>
      <td style="color:var(--text-secondary);font-size:11px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${escapeHtml(d.notes || '')}">
        ${d.notes ? escapeHtml(d.notes) : '—'}
      </td>
      <td>
        <div class="action-btns">
          ${can('update', 'diagnoses') ? `
          <button class="btn btn-secondary btn-sm" onclick="editDiagnosis(${d.id})" title="Редактировать">
            ✏️ Изм.
          </button>` : ''}
          ${can('delete', 'diagnoses') ? `
          <button class="btn btn-danger btn-sm" onclick="deleteDiagnosis(${d.id}, '${escapeHtml(d.icd_code)}')" title="Удалить">
            🗑️ Удал.
          </button>` : ''}
          ${!can('update', 'diagnoses') && !can('delete', 'diagnoses') ? `
          <span style="color:var(--text-muted);font-size:11px">🔒 Просмотр</span>` : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

// ─── Navigate to patient profile from diagnosis row ───────────────────────────
async function openPatientProfileFromDiagnosis(patientId) {
  try {
    const patient = await API.getPatient(patientId);
    navigate('patient-profile', {
      patientId,
      name: patient.full_name,
      title: patient.full_name,
      subtitle: `${genderLabel(patient.gender)} · ${calcAge(patient.birth_date)}`,
    });
  } catch (e) {
    showToast('Ошибка: ' + e.message, 'error');
  }
}

// ─── Handlers ─────────────────────────────────────────────────────────────────
function setupDiagnosisHandlers() {
  const addBtn = document.getElementById('btn-add-diagnosis');
  if (addBtn) {
    if (can('create', 'diagnoses')) {
      addBtn.style.display = '';
      addBtn.onclick = () => openDiagnosisModal(null);
    } else {
      addBtn.style.display = 'none';
    }
  }
  document.getElementById('search-diagnoses').oninput = applyDiagnosisFilters;
  document.getElementById('filter-diagnosis-severity').onchange = applyDiagnosisFilters;
  document.getElementById('filter-diagnosis-patient').onchange = applyDiagnosisFilters;
}

// ─── Patient options for select ───────────────────────────────────────────────
function buildPatientOptions(selectedId) {
  return diagnosesPatientsCache.map(p =>
    `<option value="${p.id}" ${p.id === selectedId ? 'selected' : ''}>${escapeHtml(p.full_name)}</option>`
  ).join('');
}

// ─── Modal form ───────────────────────────────────────────────────────────────
async function openDiagnosisModal(diag, preselectedPatientId = null) {
  if (!diagnosesPatientsCache || !diagnosesPatientsCache.length) {
    try {
      diagnosesPatientsCache = await API.getPatients();
    } catch (e) {
      showToast('Ошибка загрузки списка пациентов: ' + e.message, 'error');
    }
  }

  const isEdit = !!diag;
  const selectedPatId = isEdit ? diag.patient_id : preselectedPatientId;

  const body = `
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Код МКБ-10 *</label>
        <input class="form-control" id="f-icd_code" type="text" placeholder="напр. I10, J18.1"
          value="${isEdit ? escapeHtml(diag.icd_code) : ''}"
          style="font-family:monospace;font-weight:700" />
      </div>
      <div class="form-group">
        <label class="form-label">Степень тяжести *</label>
        <select class="form-control" id="f-severity">
          ${[
            ['mild',     'Лёгкая'],
            ['moderate', 'Средняя'],
            ['severe',   'Тяжёлая'],
            ['critical', 'Критическая'],
          ].map(([v, l]) =>
            `<option value="${v}" ${isEdit && diag.severity === v ? 'selected' : ''}>${l}</option>`
          ).join('')}
        </select>
      </div>
      <div class="form-group full">
        <label class="form-label">Описание диагноза *</label>
        <input class="form-control" id="f-description" type="text"
          placeholder="Клиническое описание диагноза"
          value="${isEdit ? escapeHtml(diag.description) : ''}" />
      </div>
      <div class="form-group full">
        <label class="form-label">Пациент *</label>
        <select class="form-control" id="f-patient_id">
          <option value="">— Выберите пациента —</option>
          ${buildPatientOptions(selectedPatId)}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Дата постановки</label>
        <input class="form-control" id="f-diagnosed_at" type="date"
          value="${isEdit && diag.diagnosed_at ? diag.diagnosed_at : ''}" />
      </div>
      <div class="form-group full">
        <label class="form-label">Заметки врача</label>
        <textarea class="form-control" id="f-notes" rows="3"
          placeholder="Дополнительные клинические заметки...">${isEdit && diag.notes ? escapeHtml(diag.notes) : ''}</textarea>
      </div>
    </div>`;

  const footer = `
    <button class="btn btn-secondary" onclick="closeModal()">Отмена</button>
    <button class="btn btn-primary" onclick="saveDiagnosisForm(${isEdit ? diag.id : 'null'})">
      ${isEdit ? 'Сохранить' : 'Создать'}
    </button>`;

  openModal(isEdit ? 'Редактировать диагноз' : 'Новый диагноз', body, footer);
  setTimeout(() => document.getElementById('f-icd_code')?.focus(), 100);
}

async function editDiagnosis(id) {
  try {
    const diag = await API.getDiagnosis(id);
    await openDiagnosisModal(diag);
  } catch (e) {
    showToast('Ошибка: ' + e.message, 'error');
  }
}

async function saveDiagnosisForm(id) {
  const icdCode     = document.getElementById('f-icd_code').value.trim().toUpperCase();
  const description = document.getElementById('f-description').value.trim();
  const patientId   = parseInt(document.getElementById('f-patient_id').value);
  const severity    = document.getElementById('f-severity').value;
  const diagnosedAt = document.getElementById('f-diagnosed_at').value || null;
  const notes       = document.getElementById('f-notes').value.trim() || null;

  if (!icdCode)    { showToast('Введите код МКБ-10', 'error'); return; }
  if (!description){ showToast('Введите описание диагноза', 'error'); return; }
  if (!patientId)  { showToast('Выберите пациента', 'error'); return; }

  const data = { icd_code: icdCode, description, severity, patient_id: patientId, diagnosed_at: diagnosedAt, notes };

  try {
    if (id) {
      await API.updateDiagnosis(id, data);
      showToast('Диагноз обновлён', 'success');
    } else {
      await API.createDiagnosis(data);
      showToast('Диагноз добавлен', 'success');
    }
    closeModal();
    loadDiagnoses();
    loadBadges();
    if (currentPage === 'patient-profile') loadPatientProfile(currentProfileId);
  } catch (e) {
    showToast('Ошибка: ' + e.message, 'error');
  }
}

function deleteDiagnosis(id, code) {
  showConfirm(
    'Удаление диагноза',
    `Удалить диагноз с кодом МКБ "${code}"?`,
    async () => {
      try {
        await API.deleteDiagnosis(id);
        showToast(`Диагноз "${code}" удалён`, 'success');
        loadDiagnoses();
        loadBadges();
        if (currentPage === 'patient-profile') loadPatientProfile(currentProfileId);
      } catch (e) {
        showToast('Ошибка удаления: ' + e.message, 'error');
      }
    }
  );
}
