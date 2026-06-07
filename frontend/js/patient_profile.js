// ─── Patient Profile — детальная карточка пациента ───────────────────────────

window.currentProfileId = null;

async function loadPatientProfile(patientId) {
  window.currentProfileId = patientId;
  const container = document.getElementById('profile-content');
  container.innerHTML = `<div class="loading-spinner"><div class="spinner"></div></div>`;

  try {
    // Получаем данные пациента и список диагнозов параллельно
    const [patient, diagnoses] = await Promise.all([
      API.getPatient(patientId),
      API.getPatientDiagnoses(patientId)
    ]);

    // Получаем лечащего врача
    let doctor = null;
    if (patient.doctor_id) {
      try {
        doctor = await API.getDoctor(patient.doctor_id);
      } catch (err) {
        console.warn('Could not load doctor details:', err.message);
      }
    }

    // Обновляем заголовок страницы и навигацию при необходимости
    if (currentPage === 'patient-profile') {
      document.getElementById('header-title').textContent = patient.full_name;
      document.getElementById('header-subtitle').textContent = `${genderLabel(patient.gender)} · ${calcAge(patient.birth_date)}`;
      
      const profileNavItem = document.getElementById('nav-patient-profile');
      if (profileNavItem) {
        profileNavItem.style.display = 'flex';
        document.getElementById('nav-profile-name').textContent = patient.full_name.split(' ')[0];
      }
    }

    // Рендерим шаблон
    container.innerHTML = `
      <div class="profile-layout">
        <!-- Левая колонка: Информация о пациенте и лечащем враче -->
        <div class="profile-sidebar">
          
          <!-- Карточка пациента -->
          <div class="card profile-info-card">
            <div class="profile-avatar-wrapper">
              <div class="profile-avatar">${initials(patient.full_name)}</div>
              <h2 class="profile-name">${escapeHtml(patient.full_name)}</h2>
              <span class="profile-role">Пациент ID #${patient.id}</span>
            </div>
            
            <div class="divider"></div>
            
            <div class="info-list">
              <div class="info-item">
                <span class="info-label">Пол</span>
                <span class="info-value">
                  <span class="badge badge-${patient.gender || 'male'}">${genderLabel(patient.gender)}</span>
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">Дата рождения</span>
                <span class="info-value">${formatDateFull(patient.birth_date)}<br/>
                  <span style="color:var(--text-muted);font-size:11px">(${calcAge(patient.birth_date)})</span>
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">Группа крови</span>
                <span class="info-value" style="font-weight:700;color:var(--accent-pink)">
                  ${escapeHtml(patient.blood_type || '—')}
                </span>
              </div>
              <div class="info-item">
                <span class="info-label">Телефон</span>
                <span class="info-value">${escapeHtml(patient.phone || '—')}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Email</span>
                <span class="info-value">${escapeHtml(patient.email || '—')}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Адрес</span>
                <span class="info-value">${escapeHtml(patient.address || '—')}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Регистрация</span>
                <span class="info-value">${formatDate(patient.created_at?.split('T')[0])}</span>
              </div>
            </div>

            <div class="profile-actions" style="margin-top: 16px; display: flex; gap: 8px;">
              ${can('update', 'patients') ? `
              <button class="btn btn-secondary btn-sm" style="flex: 1; justify-content: center" onclick="editPatient(${patient.id})">
                ✏️ Изменить данные
              </button>` : ''}
            </div>
          </div>

          <!-- Карточка врача -->
          <div class="card doctor-info-card">
            <div class="card-header" style="padding: 12px 16px 0">
              <div class="card-title" style="display: flex; align-items: center; gap: 6px">
                <span>🩺</span>
                Лечащий врач
              </div>
            </div>
            <div class="card-body" style="padding: 12px 16px">
              ${doctor ? `
                <div class="doctor-profile-brief">
                  <div class="name-primary">${escapeHtml(doctor.full_name)}</div>
                  <div class="badge badge-spec" style="margin: 4px 0 10px">${escapeHtml(doctor.specialization)}</div>
                  <div class="info-list compact">
                    <div class="info-item">
                      <span class="info-label">Отделение</span>
                      <span class="info-value">${escapeHtml(doctor.department)}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Телефон</span>
                      <span class="info-value">${escapeHtml(doctor.phone || '—')}</span>
                    </div>
                    <div class="info-item">
                      <span class="info-label">Email</span>
                      <span class="info-value">${escapeHtml(doctor.email || '—')}</span>
                    </div>
                  </div>
                </div>
              ` : `
                <p style="color: var(--text-muted)">Врач не назначен</p>
              `}
            </div>
          </div>

        </div>

        <!-- Правая колонка: Статистика и история диагнозов -->
        <div class="profile-main">
          
          <div class="stats-mini-grid">
            <div class="stat-mini-card">
              <span class="stat-mini-label">Всего диагнозов</span>
              <span class="stat-mini-value">${diagnoses.length}</span>
            </div>
            <div class="stat-mini-card">
              <span class="stat-mini-label">Критических</span>
              <span class="stat-mini-value" style="color: var(--accent-red)">
                ${diagnoses.filter(d => d.severity === 'critical').length}
              </span>
            </div>
            <div class="stat-mini-card">
              <span class="stat-mini-label">Тяжёлых</span>
              <span class="stat-mini-value" style="color: var(--accent-pink)">
                ${diagnoses.filter(d => d.severity === 'severe').length}
              </span>
            </div>
          </div>

          <!-- Таблица истории болезней -->
          <div class="card" style="margin-top: 16px">
            <div class="card-header">
              <div>
                <div class="card-title">История диагнозов</div>
                <div class="card-subtitle">Клиническая картина пациента</div>
              </div>
              ${can('create', 'diagnoses') ? `
              <button class="btn btn-primary btn-sm" onclick="openDiagnosisModal(null, ${patient.id})">
                ➕ Поставить диагноз
              </button>` : ''}
            </div>
            <div class="card-body" style="padding: 0 0 16px">
              <div class="data-table-wrapper">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Код МКБ</th>
                      <th>Описание</th>
                      <th>Тяжесть</th>
                      <th>Дата постановки</th>
                      <th>Заметки врача</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${diagnoses.length ? diagnoses.map(d => `
                      <tr>
                        <td><span class="icd-badge">${escapeHtml(d.icd_code)}</span></td>
                        <td>
                          <span style="font-weight: 500">${escapeHtml(d.description)}</span>
                        </td>
                        <td><span class="badge badge-${d.severity}">${severityLabel(d.severity)}</span></td>
                        <td style="color: var(--text-secondary); white-space: nowrap">
                          ${formatDate(d.diagnosed_at)}
                        </td>
                        <td style="max-width: 200px; color: var(--text-secondary)">
                          ${d.notes ? escapeHtml(d.notes) : '<span style="color: var(--text-muted)">—</span>'}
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
                    `).join('') : `
                      <tr>
                        <td colspan="6">
                          <div class="empty-state">
                            <p>У пациента нет зарегистрированных диагнозов</p>
                          </div>
                        </td>
                      </tr>
                    `}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>
      </div>
    `;
  } catch (e) {
    container.innerHTML = `
      <div class="empty-state">
        <p>Не удалось загрузить профиль пациента: ${e.message}</p>
        <button class="btn btn-secondary btn-sm" onclick="navigate('patients')">Вернуться к списку</button>
      </div>
    `;
    showToast('Ошибка загрузки профиля: ' + e.message, 'error');
  }
}
