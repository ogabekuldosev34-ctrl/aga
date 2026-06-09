// ─── Care Track Clinic — LocalStorage Database ────────────────────────────────
// Полный аналог Python FastAPI + SQLite бэкенда на чистом JavaScript
// Данные хранятся в localStorage браузера

const DB_KEYS = {
  DOCTORS:   'ctc_doctors',
  PATIENTS:  'ctc_patients',
  DIAGNOSES: 'ctc_diagnoses',
  INIT_DONE: 'ctc_initialized',
};

// ─── Mock данные (аналог seed_data.py) ────────────────────────────────────────

const MOCK_DOCTORS = [
  { id: 1, full_name: 'Алексей Иванов',      specialization: 'Кардиология',    department: 'Кардиология',      phone: '+7 901 234-56-78', email: 'ivanov@caretrack.ru',      experience_years: 15, license_number: 'КРД-001234' },
  { id: 2, full_name: 'Марина Соколова',      specialization: 'Неврология',     department: 'Неврология',       phone: '+7 902 345-67-89', email: 'sokolova@caretrack.ru',    experience_years: 10, license_number: 'НВР-002345' },
  { id: 3, full_name: 'Дмитрий Новиков',      specialization: 'Хирургия',       department: 'Хирургия',         phone: '+7 903 456-78-90', email: 'novikov@caretrack.ru',     experience_years: 20, license_number: 'ХРГ-003456' },
  { id: 4, full_name: 'Елена Козлова',        specialization: 'Эндокринология', department: 'Эндокринология',   phone: '+7 904 567-89-01', email: 'kozlova@caretrack.ru',     experience_years: 8,  license_number: 'ЭНД-004567' },
  { id: 5, full_name: 'Сергей Морозов',       specialization: 'Онкология',      department: 'Онкология',        phone: '+7 905 678-90-12', email: 'morozov@caretrack.ru',     experience_years: 12, license_number: 'ОНК-005678' },
];

const MOCK_PATIENTS = [
  { id: 1,  full_name: 'Николай Петров',      gender: 'male',   birth_date: '1975-03-15', blood_type: 'A+',  phone: '+7 910 111-11-11', address: 'Москва, ул. Ленина, 10',      doctor_id: 1, allergies: 'Пенициллин',    notes: 'Гипертония в анамнезе' },
  { id: 2,  full_name: 'Ольга Смирнова',      gender: 'female', birth_date: '1988-07-22', blood_type: 'B+',  phone: '+7 911 222-22-22', address: 'Санкт-Петербург, пр. Мира, 5', doctor_id: 2, allergies: '',               notes: '' },
  { id: 3,  full_name: 'Андрей Кузнецов',     gender: 'male',   birth_date: '1965-11-08', blood_type: 'O-',  phone: '+7 912 333-33-33', address: 'Новосибирск, ул. Гагарина, 20',doctor_id: 3, allergies: 'Аспирин',       notes: 'Диабет 2 типа' },
  { id: 4,  full_name: 'Татьяна Васильева',   gender: 'female', birth_date: '1992-04-30', blood_type: 'AB+', phone: '+7 913 444-44-44', address: 'Екатеринбург, ул. Победы, 7',  doctor_id: 4, allergies: '',               notes: '' },
  { id: 5,  full_name: 'Михаил Попов',        gender: 'male',   birth_date: '1980-09-12', blood_type: 'A-',  phone: '+7 914 555-55-55', address: 'Казань, ул. Советская, 15',    doctor_id: 1, allergies: 'Латекс',        notes: '' },
  { id: 6,  full_name: 'Юлия Захарова',       gender: 'female', birth_date: '1995-01-25', blood_type: 'B-',  phone: '+7 915 666-66-66', address: 'Краснодар, ул. Красная, 3',    doctor_id: 2, allergies: '',               notes: 'Астма' },
  { id: 7,  full_name: 'Виктор Соловьёв',     gender: 'male',   birth_date: '1958-06-17', blood_type: 'O+',  phone: '+7 916 777-77-77', address: 'Ростов, пр. Пушкина, 44',      doctor_id: 3, allergies: 'Ибупрофен',     notes: '' },
  { id: 8,  full_name: 'Инна Лебедева',       gender: 'female', birth_date: '1970-12-03', blood_type: 'A+',  phone: '+7 917 888-88-88', address: 'Воронеж, ул. Мира, 8',         doctor_id: 5, allergies: '',               notes: 'Онкология в семье' },
  { id: 9,  full_name: 'Роман Козлов',        gender: 'male',   birth_date: '2000-02-14', blood_type: 'AB-', phone: '+7 918 999-99-99', address: 'Пермь, ул. Ленина, 33',         doctor_id: 4, allergies: '',               notes: '' },
  { id: 10, full_name: 'Светлана Новикова',   gender: 'female', birth_date: '1983-08-28', blood_type: 'B+',  phone: '+7 919 000-00-00', address: 'Уфа, ул. Октябрьская, 12',     doctor_id: 1, allergies: 'Сульфаниламид', notes: '' },
  { id: 11, full_name: 'Павел Морозов',       gender: 'male',   birth_date: '1973-05-19', blood_type: 'O+',  phone: '+7 920 101-01-01', address: 'Самара, ул. Полевая, 21',       doctor_id: 2, allergies: '',               notes: '' },
  { id: 12, full_name: 'Анастасия Волкова',   gender: 'female', birth_date: '1997-10-07', blood_type: 'A+',  phone: '+7 921 202-02-02', address: 'Омск, пр. Комсомольский, 5',   doctor_id: 5, allergies: '',               notes: '' },
  { id: 13, full_name: 'Сергей Алексеев',     gender: 'male',   birth_date: '1961-03-24', blood_type: 'B+',  phone: '+7 922 303-03-03', address: 'Челябинск, ул. Победы, 17',    doctor_id: 3, allergies: 'Кодеин',        notes: 'Хронический бронхит' },
  { id: 14, full_name: 'Наталья Яковлева',    gender: 'female', birth_date: '1989-11-11', blood_type: 'O-',  phone: '+7 923 404-04-04', address: 'Нижний Новгород, ул. Горького, 9',doctor_id: 4, allergies: '',            notes: '' },
  { id: 15, full_name: 'Денис Степанов',      gender: 'male',   birth_date: '1978-07-30', blood_type: 'A+',  phone: '+7 924 505-05-05', address: 'Тюмень, ул. Республики, 28',   doctor_id: 5, allergies: 'НПВС',          notes: '' },
];

const MOCK_DIAGNOSES = [
  { id: 1,  patient_id: 1,  doctor_id: 1, icd_code: 'I10',   diagnosis_name: 'Гипертоническая болезнь',          severity: 'moderate', diagnosis_date: '2024-01-15', notes: 'Постоянный мониторинг АД' },
  { id: 2,  patient_id: 2,  doctor_id: 2, icd_code: 'G43',   diagnosis_name: 'Мигрень',                          severity: 'mild',     diagnosis_date: '2024-02-10', notes: '' },
  { id: 3,  patient_id: 3,  doctor_id: 3, icd_code: 'E11',   diagnosis_name: 'Сахарный диабет 2 типа',           severity: 'moderate', diagnosis_date: '2024-01-20', notes: 'Диета, инсулинотерапия' },
  { id: 4,  patient_id: 4,  doctor_id: 4, icd_code: 'E05',   diagnosis_name: 'Гипертиреоз',                      severity: 'moderate', diagnosis_date: '2024-03-05', notes: '' },
  { id: 5,  patient_id: 5,  doctor_id: 1, icd_code: 'I25',   diagnosis_name: 'Ишемическая болезнь сердца',       severity: 'severe',   diagnosis_date: '2024-02-28', notes: 'Плановая операция' },
  { id: 6,  patient_id: 6,  doctor_id: 2, icd_code: 'J45',   diagnosis_name: 'Бронхиальная астма',               severity: 'moderate', diagnosis_date: '2024-01-30', notes: 'Ингаляторы назначены' },
  { id: 7,  patient_id: 7,  doctor_id: 3, icd_code: 'K92',   diagnosis_name: 'Желудочно-кишечное кровотечение',  severity: 'critical', diagnosis_date: '2024-03-15', notes: 'Экстренная операция' },
  { id: 8,  patient_id: 8,  doctor_id: 5, icd_code: 'C50',   diagnosis_name: 'Рак молочной железы',              severity: 'severe',   diagnosis_date: '2024-02-14', notes: 'Химиотерапия' },
  { id: 9,  patient_id: 9,  doctor_id: 4, icd_code: 'E10',   diagnosis_name: 'Сахарный диабет 1 типа',           severity: 'moderate', diagnosis_date: '2024-03-01', notes: 'Инсулинозависимый' },
  { id: 10, patient_id: 10, doctor_id: 1, icd_code: 'I20',   diagnosis_name: 'Стенокардия напряжения',           severity: 'severe',   diagnosis_date: '2024-03-10', notes: '' },
  { id: 11, patient_id: 11, doctor_id: 2, icd_code: 'G35',   diagnosis_name: 'Рассеянный склероз',               severity: 'severe',   diagnosis_date: '2024-01-25', notes: 'Иммуномодулирующая терапия' },
  { id: 12, patient_id: 12, doctor_id: 5, icd_code: 'C18',   diagnosis_name: 'Рак толстой кишки',                severity: 'critical', diagnosis_date: '2024-03-20', notes: 'Операция запланирована' },
  { id: 13, patient_id: 13, doctor_id: 3, icd_code: 'J44',   diagnosis_name: 'ХОБЛ',                             severity: 'moderate', diagnosis_date: '2024-02-05', notes: 'Бросить курить' },
  { id: 14, patient_id: 14, doctor_id: 4, icd_code: 'E03',   diagnosis_name: 'Гипотиреоз',                       severity: 'mild',     diagnosis_date: '2024-02-20', notes: 'Левотироксин' },
  { id: 15, patient_id: 15, doctor_id: 5, icd_code: 'C61',   diagnosis_name: 'Рак предстательной железы',        severity: 'severe',   diagnosis_date: '2024-03-08', notes: 'Лучевая терапия' },
  { id: 16, patient_id: 1,  doctor_id: 1, icd_code: 'I50',   diagnosis_name: 'Сердечная недостаточность',        severity: 'severe',   diagnosis_date: '2024-03-18', notes: 'Комплексная терапия' },
  { id: 17, patient_id: 3,  doctor_id: 3, icd_code: 'M54',   diagnosis_name: 'Боли в пояснице',                  severity: 'mild',     diagnosis_date: '2024-02-12', notes: 'ЛФК, физиотерапия' },
  { id: 18, patient_id: 5,  doctor_id: 1, icd_code: 'R07',   diagnosis_name: 'Боли в грудной клетке',            severity: 'moderate', diagnosis_date: '2024-03-22', notes: 'ЭКГ мониторинг' },
  { id: 19, patient_id: 8,  doctor_id: 5, icd_code: 'C79',   diagnosis_name: 'Вторичное злокачественное новообразование', severity: 'critical', diagnosis_date: '2024-03-25', notes: 'Паллиативное лечение' },
];

// ─── Инициализация ──────────────────────────────────────────────────────────────
function initDatabase() {
  if (localStorage.getItem(DB_KEYS.INIT_DONE)) return;
  localStorage.setItem(DB_KEYS.DOCTORS,   JSON.stringify(MOCK_DOCTORS));
  localStorage.setItem(DB_KEYS.PATIENTS,  JSON.stringify(MOCK_PATIENTS));
  localStorage.setItem(DB_KEYS.DIAGNOSES, JSON.stringify(MOCK_DIAGNOSES));
  localStorage.setItem(DB_KEYS.INIT_DONE, 'true');
}

// ─── Получение данных ───────────────────────────────────────────────────────────
function getAll(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch { return []; }
}

function saveAll(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function nextId(items) {
  return items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
}

// ─── Doctors CRUD ──────────────────────────────────────────────────────────────
const DB = {

  // ── Doctors ──
  getDoctors() {
    const docs = getAll(DB_KEYS.DOCTORS);
    const patients = getAll(DB_KEYS.PATIENTS);
    return docs.map(d => ({
      ...d,
      patient_count: patients.filter(p => p.doctor_id === d.id).length,
    }));
  },

  getDoctor(id) {
    const docs = getAll(DB_KEYS.DOCTORS);
    const doc = docs.find(d => d.id === Number(id));
    if (!doc) throw new Error('Врач не найден');
    const patients = getAll(DB_KEYS.PATIENTS);
    return {
      ...doc,
      patient_count: patients.filter(p => p.doctor_id === doc.id).length,
    };
  },

  createDoctor(data) {
    const docs = getAll(DB_KEYS.DOCTORS);
    const newDoc = { ...data, id: nextId(docs) };
    docs.push(newDoc);
    saveAll(DB_KEYS.DOCTORS, docs);
    return newDoc;
  },

  updateDoctor(id, data) {
    const docs = getAll(DB_KEYS.DOCTORS);
    const idx = docs.findIndex(d => d.id === Number(id));
    if (idx === -1) throw new Error('Врач не найден');
    docs[idx] = { ...docs[idx], ...data, id: Number(id) };
    saveAll(DB_KEYS.DOCTORS, docs);
    return docs[idx];
  },

  deleteDoctor(id) {
    const docs = getAll(DB_KEYS.DOCTORS);
    const filtered = docs.filter(d => d.id !== Number(id));
    if (filtered.length === docs.length) throw new Error('Врач не найден');
    saveAll(DB_KEYS.DOCTORS, filtered);
    // Убрать привязку пациентов
    const patients = getAll(DB_KEYS.PATIENTS);
    patients.forEach(p => { if (p.doctor_id === Number(id)) p.doctor_id = null; });
    saveAll(DB_KEYS.PATIENTS, patients);
    return {};
  },

  // ── Patients ──
  getPatients() {
    const patients = getAll(DB_KEYS.PATIENTS);
    const doctors = getAll(DB_KEYS.DOCTORS);
    return patients.map(p => ({
      ...p,
      doctor_name: doctors.find(d => d.id === p.doctor_id)?.full_name || '—',
    }));
  },

  getPatient(id) {
    const patients = getAll(DB_KEYS.PATIENTS);
    const p = patients.find(p => p.id === Number(id));
    if (!p) throw new Error('Пациент не найден');
    const doctors = getAll(DB_KEYS.DOCTORS);
    return {
      ...p,
      doctor_name: doctors.find(d => d.id === p.doctor_id)?.full_name || '—',
    };
  },

  createPatient(data) {
    const patients = getAll(DB_KEYS.PATIENTS);
    const newPat = { ...data, id: nextId(patients) };
    patients.push(newPat);
    saveAll(DB_KEYS.PATIENTS, patients);
    return newPat;
  },

  updatePatient(id, data) {
    const patients = getAll(DB_KEYS.PATIENTS);
    const idx = patients.findIndex(p => p.id === Number(id));
    if (idx === -1) throw new Error('Пациент не найден');
    patients[idx] = { ...patients[idx], ...data, id: Number(id) };
    saveAll(DB_KEYS.PATIENTS, patients);
    return patients[idx];
  },

  deletePatient(id) {
    const patients = getAll(DB_KEYS.PATIENTS);
    const filtered = patients.filter(p => p.id !== Number(id));
    if (filtered.length === patients.length) throw new Error('Пациент не найден');
    saveAll(DB_KEYS.PATIENTS, filtered);
    // Удалить диагнозы пациента
    const diagnoses = getAll(DB_KEYS.DIAGNOSES);
    saveAll(DB_KEYS.DIAGNOSES, diagnoses.filter(d => d.patient_id !== Number(id)));
    return {};
  },

  getPatientDiagnoses(patientId) {
    const diagnoses = getAll(DB_KEYS.DIAGNOSES);
    const doctors = getAll(DB_KEYS.DOCTORS);
    const patients = getAll(DB_KEYS.PATIENTS);
    return diagnoses
      .filter(d => d.patient_id === Number(patientId))
      .map(d => ({
        ...d,
        doctor_name:  doctors.find(doc => doc.id === d.doctor_id)?.full_name || '—',
        patient_name: patients.find(p => p.id === d.patient_id)?.full_name || '—',
      }));
  },

  // ── Diagnoses ──
  getDiagnoses() {
    const diagnoses = getAll(DB_KEYS.DIAGNOSES);
    const doctors = getAll(DB_KEYS.DOCTORS);
    const patients = getAll(DB_KEYS.PATIENTS);
    return diagnoses.map(d => ({
      ...d,
      doctor_name:  doctors.find(doc => doc.id === d.doctor_id)?.full_name || '—',
      patient_name: patients.find(p => p.id === d.patient_id)?.full_name || '—',
    }));
  },

  getDiagnosis(id) {
    const diagnoses = getAll(DB_KEYS.DIAGNOSES);
    const d = diagnoses.find(d => d.id === Number(id));
    if (!d) throw new Error('Диагноз не найден');
    const doctors = getAll(DB_KEYS.DOCTORS);
    const patients = getAll(DB_KEYS.PATIENTS);
    return {
      ...d,
      doctor_name:  doctors.find(doc => doc.id === d.doctor_id)?.full_name || '—',
      patient_name: patients.find(p => p.id === d.patient_id)?.full_name || '—',
    };
  },

  createDiagnosis(data) {
    const diagnoses = getAll(DB_KEYS.DIAGNOSES);
    const newDiag = { ...data, id: nextId(diagnoses) };
    diagnoses.push(newDiag);
    saveAll(DB_KEYS.DIAGNOSES, diagnoses);
    return newDiag;
  },

  updateDiagnosis(id, data) {
    const diagnoses = getAll(DB_KEYS.DIAGNOSES);
    const idx = diagnoses.findIndex(d => d.id === Number(id));
    if (idx === -1) throw new Error('Диагноз не найден');
    diagnoses[idx] = { ...diagnoses[idx], ...data, id: Number(id) };
    saveAll(DB_KEYS.DIAGNOSES, diagnoses);
    return diagnoses[idx];
  },

  deleteDiagnosis(id) {
    const diagnoses = getAll(DB_KEYS.DIAGNOSES);
    const filtered = diagnoses.filter(d => d.id !== Number(id));
    if (filtered.length === diagnoses.length) throw new Error('Диагноз не найден');
    saveAll(DB_KEYS.DIAGNOSES, filtered);
    return {};
  },

  // ── Stats ──
  getStats() {
    const doctors   = getAll(DB_KEYS.DOCTORS);
    const patients  = getAll(DB_KEYS.PATIENTS);
    const diagnoses = getAll(DB_KEYS.DIAGNOSES);

    const severity_counts = { mild: 0, moderate: 0, severe: 0, critical: 0 };
    diagnoses.forEach(d => { if (severity_counts[d.severity] !== undefined) severity_counts[d.severity]++; });

    const spec_map = {};
    doctors.forEach(d => {
      spec_map[d.specialization] = (spec_map[d.specialization] || 0) + 1;
    });

    return {
      total_doctors:    doctors.length,
      total_patients:   patients.length,
      total_diagnoses:  diagnoses.length,
      critical_count:   severity_counts.critical,
      severity_counts,
      specializations:  Object.entries(spec_map).map(([name, count]) => ({ name, count })),
    };
  },
};

// ─── Инициализировать БД при загрузке ──────────────────────────────────────────
initDatabase();
