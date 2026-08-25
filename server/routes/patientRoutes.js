import express from 'express'
import {
  getEmergencyProfile,
  updateEmergencyProfile,
  getMedicalTimeline,
  getPrescriptions,
  getQRCode,
  regenerateQRCode,
  getPublicEmergencyProfile,
} from '../controllers/patientController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

// Public emergency scan endpoint for first responders / anyone scanning QR code
router.get('/emergency-scan/:identifier', getPublicEmergencyProfile)

// Patient protected routes
router.get('/emergency-profile', protect, authorize('patient'), getEmergencyProfile)
router.put('/emergency-profile', protect, authorize('patient'), updateEmergencyProfile)
router.get('/medical-timeline', protect, authorize('patient'), getMedicalTimeline)
router.get('/prescriptions', protect, authorize('patient'), getPrescriptions)
router.get('/qr-code', protect, authorize('patient'), getQRCode)
router.post('/qr-code/regenerate', protect, authorize('patient'), regenerateQRCode)

export default router
