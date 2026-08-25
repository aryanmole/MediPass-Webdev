import api from './api'

export const patientService = {
  // Emergency Profile
  getEmergencyProfile: async () => {
    const res = await api.get('/patients/emergency-profile')
    return res.data
  },
  updateEmergencyProfile: async (data) => {
    const res = await api.put('/patients/emergency-profile', data)
    return res.data
  },

  // Medical Records / Timeline
  getMedicalTimeline: async () => {
    const res = await api.get('/patients/medical-timeline')
    return res.data
  },

  // Prescriptions
  getPrescriptions: async (status) => {
    const res = await api.get('/patients/prescriptions', { params: { status } })
    return res.data
  },
  requestRefill: async (prescriptionId) => {
    const res = await api.post(`/prescriptions/${prescriptionId}/refill`)
    return res.data
  },

  // QR Code
  getQRCode: async () => {
    const res = await api.get('/patients/qr-code')
    return res.data
  },
  regenerateQRCode: async () => {
    const res = await api.post('/patients/qr-code/regenerate')
    return res.data
  },

  // Public Emergency Scan
  getPublicEmergencyProfile: async (identifier) => {
    const res = await api.get(`/patients/emergency-scan/${identifier}`)
    return res.data
  },
}

export default patientService
