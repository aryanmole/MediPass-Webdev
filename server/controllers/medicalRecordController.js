import MedicalRecord from '../models/MedicalRecord.js'

/**
 * @desc    Get all medical records for a user (or all if admin)
 * @route   GET /api/medical-records
 * @access  Private
 */
export const getMedicalRecords = async (req, res, next) => {
  try {
    const filter = req.user.role === 'patient' ? { patient: req.user.id } : { doctor: req.user.id }

    const records = await MedicalRecord.find(filter)
      .populate('patient', 'name email bloodGroup')
      .populate('doctor', 'name specialization hospital')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: records.length,
      records,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Get single medical record by ID
 * @route   GET /api/medical-records/:id
 * @access  Private
 */
export const getMedicalRecordById = async (req, res, next) => {
  try {
    const record = await MedicalRecord.findById(req.params.id)
      .populate('patient', 'name email phone bloodGroup allergies medicalConditions')
      .populate('doctor', 'name specialization hospital')

    if (!record) {
      return res.status(404).json({ success: false, message: 'Medical record not found' })
    }

    // Ensure authorized (patient themselves or doctor)
    if (
      req.user.role === 'patient' &&
      record.patient._id.toString() !== req.user.id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this record' })
    }

    res.status(200).json({
      success: true,
      record,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Delete a medical record
 * @route   DELETE /api/medical-records/:id
 * @access  Private (Doctor / Admin)
 */
export const deleteMedicalRecord = async (req, res, next) => {
  try {
    const record = await MedicalRecord.findById(req.params.id)

    if (!record) {
      return res.status(404).json({ success: false, message: 'Medical record not found' })
    }

    if (req.user.role !== 'admin' && record.doctor.toString() !== req.user.id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this record' })
    }

    await record.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Medical record removed successfully',
    })
  } catch (error) {
    next(error)
  }
}
