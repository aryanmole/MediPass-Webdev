import express from 'express'
import {
  getPrescriptions,
  getPrescriptionById,
  requestRefill,
} from '../controllers/prescriptionController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

router.use(protect)

router.get('/', getPrescriptions)
router.get('/:id', getPrescriptionById)
router.post('/:id/refill', authorize('patient'), requestRefill)

export default router
