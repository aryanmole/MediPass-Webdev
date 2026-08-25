import api from './api'

export const doctorService = {
  // Dashboard Statistics
  getDashboardStats: async () => {
    const res = await api.get('/doctors/dashboard')
    return res.data
  },

  // Lookup / Scan Patient
  lookupPatient: async (identifier) => {
    const res = await api.post('/doctors/lookup-patient', { identifier })
    return res.data
  },

  // Get Consulted Patients List
  getPatients: async () => {
    const res = await api.get('/doctors/patients')
    return res.data
  },

  // Get Comprehensive Patient Profile
  getPatientProfile: async (patientId) => {
    const res = await api.get(`/doctors/patients/${patientId}`)
    return res.data
  },

  // Add Diagnosis (Supports multipart/form-data for lab reports)
  addDiagnosis: async (patientId, formData) => {
    const isFormData = formData instanceof FormData
    const res = await api.post(`/doctors/patients/${patientId}/diagnoses`, formData, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    })
    return res.data
  },

  // Prescribe Medication
  prescribeMedication: async (patientId, prescriptionData) => {
    const res = await api.post(`/doctors/patients/${patientId}/prescriptions`, prescriptionData)
    return res.data
  },

  // Update Prescription Status / Refills
  updatePrescription: async (prescriptionId, updateData) => {
    const res = await api.put(`/doctors/prescriptions/${prescriptionId}`, updateData)
    return res.data
  },
}

export default doctorService
