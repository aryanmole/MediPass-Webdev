import express from 'express'
import {
  getMedicalRecords,
  getMedicalRecordById,
  deleteMedicalRecord,
} from '../controllers/medicalRecordController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.get('/', getMedicalRecords)
router.get('/:id', getMedicalRecordById)
router.delete('/:id', deleteMedicalRecord)

export default router
