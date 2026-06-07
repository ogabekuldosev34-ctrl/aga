// ─── Dashboard Page ───────────────────────────────────────────────────────────

async function loadDashboard() {
  try {
    const [stats, patients, diagnoses] = await Promise.all([
      API.getStats(),
      API.getPatients(),
      API.getDiagnoses(),
    ]);

    // KPI Cards
    document.getElementById('stat-doctors').textContent = stats.total_doctors;
    document.getElementById('stat-patients').textContent = stats.total_patients;
    document.getElementById('stat-diagnoses').textContent = stats.total_diagnoses;
    document.getElementById('stat-critical').textContent = stats.severity_breakdown['critical'] || 0;

    // Severity Bars
    renderSeverityBars(stats.severity_breakdown, stats.total_diagnoses);

    // Specializations
    renderSpecializations(stats.specialization_breakdown);

    // Recent Patients
    renderRecentPatients(patients.slice(0, 5));

    // Recent Diagnoses
    renderRecentDiagnoses(diagnoses.slice(0, 5));

  } catch (e) {
    showToast('Ошибка загрузки дашборда: ' + e.message, 'error');
  }
}

function renderSeverityBars(breakdown, total) {
  const severities = [
    { key: 'mild',     label: 'Лёгкая',     cls: 'mild',     dot: 'var(--accent-green)' },
    { key: 'moderate', label: 'Средняя',     cls: 'moderate', dot: 'var(--accent-amber)' },
    { key: 'severe',   label: 'Тяжёлая',     cls: 'severe',   dot: 'var(--accent-pink)' },
    { key: 'critical', label: 'Критическая', cls: 'critical', dot: 'var(--accent-red)' },
  ];

  const container = document.getElementById('severity-bars');
  container.innerHTML = severities.map(s => {
    const count = breakdown[s.key] || 0;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return `
      <div class="severity-bar-item">
        <div class="severity-bar-header">
          <span class="severity-bar-label">
            <span style="width:8px;height:8px;border-radius:50%;background:${s.dot};display:inline-block;margin-right:6px"></span>
            ${s.label}
          </span>
          <span class="severity-bar-count">${count} <span style="color:var(--text-secondary);font-weight:400">(${pct}%)</span></span>
        </div>
        <div class="bar-track">
          <div class="bar-fill ${s.cls}" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

function renderSpecializations(breakdown) {
  const container = document.getElementById('specializations-list');
  const entries = Object.entries(breakdown);
  if (!entries.length) {
    container.innerHTML = '<div class="empty-state"><p>Нет данных</p></div>';
    return;
  }

  const colors = ['var(--accent-cyan)', 'var(--accent-violet)', 'var(--accent-pink)', 'var(--accent-green)', 'var(--accent-amber)'];
  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:10px">
      ${entries.map(([spec, count], i) => {
        const barColor = colors[i % colors.length];
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px">
            <div style="display:flex;align-items:center;gap:6px">
              <span style="width:8px;height:8px;border-radius:50%;background:${barColor};flex-shrink:0"></span>
              <span style="color:var(--text-secondary)">${escapeHtml(spec)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <div style="height:4px;width:70px;background:var(--border);border-radius:99px;overflow:hidden">
                <div style="height:100%;background:${barColor};width:${count * 15}%;border-radius:99px;max-width:100%"></div>
              </div>
              <span style="font-weight:600;color:var(--text-primary);min-width:15px;text-align:right">${count}</span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderRecentPatients(patients) {
  const container = document.getElementById('recent-patients-list');
  if (!patients.length) {
    container.innerHTML = '<div class="empty-state"><p>Нет пациентов</p></div>';
    return;
  }
  container.innerHTML = `
    <div class="activity-list">
      ${patients.map((p, i) => `
        <div class="activity-item">
          <div class="avatar" style="width:28px;height:28px;font-size:10px">${initials(p.full_name)}</div>
          <div class="activity-meta">
            <span class="activity-text">${escapeHtml(p.full_name)}</span>
            <span class="activity-time">
              ${genderLabel(p.gender)} · ${calcAge(p.birth_date)} · Врач: ${escapeHtml(p.doctor_name || '—')}
            </span>
          </div>
          <span class="badge badge-${p.gender || 'male'}" style="margin-left:auto">${genderLabel(p.gender)}</span>
        </div>
      `).join('')}
    </div>
  `;
}

function renderRecentDiagnoses(diagnoses) {
  const container = document.getElementById('recent-diagnoses-list');
  if (!diagnoses.length) {
    container.innerHTML = '<div class="empty-state"><p>Нет диагнозов</p></div>';
    return;
  }
  container.innerHTML = `
    <div class="activity-list">
      ${diagnoses.map(d => `
        <div class="activity-item">
          <div class="activity-dot" style="background:${severityColor(d.severity)}"></div>
          <div class="activity-meta">
            <span class="activity-text">${escapeHtml(d.description)}</span>
            <span class="activity-time">
              <span class="icd-badge">${escapeHtml(d.icd_code)}</span>
              · ${escapeHtml(d.patient_name || '—')} · ${formatDate(d.diagnosed_at)}
            </span>
          </div>
          <span class="badge badge-${d.severity}" style="margin-left:auto">${severityLabel(d.severity)}</span>
        </div>
      `).join('')}
    </div>
  `;
}

function severityColor(s) {
  const map = {
    mild: 'var(--accent-green)',
    moderate: 'var(--accent-amber)',
    severe: 'var(--accent-pink)',
    critical: 'var(--accent-red)'
  };
  return map[s] || 'var(--text-muted)';
}
