// ─── API Client ──────────────────────────────────────────────────────────────
// Локально: http://localhost:8000 | Deploy (Render): автоматически берёт домен
const API_BASE = window.location.hostname === 'localhost'
  ? 'http://localhost:8000/api'
  : `${window.location.origin}/api`;

const API = {
  async get(path) {
    const separator = path.includes('?') ? '&' : '?';
    const res = await fetch(`${API_BASE}${path}${separator}_t=${Date.now()}`);
    if (!res.ok) throw new Error(`API Error ${res.status}`);
    return res.json();
  },

  async post(path, data) {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `API Error ${res.status}`);
    }
    return res.json();
  },

  async put(path, data) {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `API Error ${res.status}`);
    }
    return res.json();
  },

  async delete(path) {
    const res = await fetch(`${API_BASE}${path}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`API Error ${res.status}`);
    const text = await res.text();
    return text ? JSON.parse(text) : {};
  },

  // ─── Doctors
  getDoctors: () => API.get('/doctors/'),
  getDoctor: (id) => API.get(`/doctors/${id}`),
  createDoctor: (data) => API.post('/doctors/', data),
  updateDoctor: (id, data) => API.put(`/doctors/${id}`, data),
  deleteDoctor: (id) => API.delete(`/doctors/${id}`),

  // ─── Patients
  getPatients: () => API.get('/patients/'),
  getPatient: (id) => API.get(`/patients/${id}`),
  createPatient: (data) => API.post('/patients/', data),
  updatePatient: (id, data) => API.put(`/patients/${id}`, data),
  deletePatient: (id) => API.delete(`/patients/${id}`),
  getPatientDiagnoses: (id) => API.get(`/patients/${id}/diagnoses`),


  // ─── Diagnoses
  getDiagnoses: () => API.get('/diagnoses/'),
  getDiagnosis: (id) => API.get(`/diagnoses/${id}`),
  createDiagnosis: (data) => API.post('/diagnoses/', data),
  updateDiagnosis: (id, data) => API.put(`/diagnoses/${id}`, data),
  deleteDiagnosis: (id) => API.delete(`/diagnoses/${id}`),

  // ─── Stats
  getStats: () => API.get('/stats'),
};
