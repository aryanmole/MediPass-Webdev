import Prescription from '../models/Prescription.js'

/**
 * @desc    Get prescriptions list (filtered by role)
 * @route   GET /api/prescriptions
 * @access  Private
 */
export const getPrescriptions = async (req, res, next) => {
  try {
    const filter = req.user.role === 'patient' ? { patient: req.user.id } : { doctor: req.user.id }

    if (req.query.status) {
      filter.status = req.query.status
    }

    const prescriptions = await Prescription.find(filter)
      .populate('patient', 'name email phone bloodGroup')
      .populate('doctor', 'name specialization hospital')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: prescriptions.length,
      prescriptions,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Get single prescription by ID
 * @route   GET /api/prescriptions/:id
 * @access  Private
 */
export const getPrescriptionById = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patient', 'name email phone bloodGroup')
      .populate('doctor', 'name specialization hospital')

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' })
    }

    if (
      req.user.role === 'patient' &&
      prescription.patient._id.toString() !== req.user.id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this prescription' })
    }

    res.status(200).json({
      success: true,
      prescription,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Request prescription refill
 * @route   POST /api/prescriptions/:id/refill
 * @access  Private (Patient)
 */
export const requestRefill = async (req, res, next) => {
  try {
    const prescription = await Prescription.findOne({
      _id: req.params.id,
      patient: req.user.id,
    })

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' })
    }

    if (prescription.remainingRefills <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No remaining refills available. Please consult your doctor for renewal.',
      })
    }

    prescription.remainingRefills -= 1
    if (prescription.remainingRefills === 0) {
      prescription.status = 'completed'
    }

    await prescription.save()

    res.status(200).json({
      success: true,
      message: 'Refill processed successfully.',
      remainingRefills: prescription.remainingRefills,
      prescription,
    })
  } catch (error) {
    next(error)
  }
}
