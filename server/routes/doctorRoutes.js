import express from 'express'
import {
  getDashboardStats,
  lookupPatient,
  getPatients,
  getPatientProfile,
  addDiagnosis,
  prescribeMedication,
  updatePrescription,
} from '../controllers/doctorController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { uploadLabReports } from '../middleware/uploadMiddleware.js'

const router = express.Router()

// All doctor routes are protected and restricted to role 'doctor'
router.use(protect)
router.use(authorize('doctor', 'admin'))

router.get('/dashboard', getDashboardStats)
router.post('/lookup-patient', lookupPatient)
router.get('/patients', getPatients)
router.get('/patients/:patientId', getPatientProfile)
router.post('/patients/:patientId/diagnoses', uploadLabReports.array('labReports', 5), addDiagnosis)
router.post('/patients/:patientId/prescriptions', prescribeMedication)
router.put('/prescriptions/:id', updatePrescription)

export default router
