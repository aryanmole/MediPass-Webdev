import User from '../models/User.js'
import MedicalRecord from '../models/MedicalRecord.js'
import Prescription from '../models/Prescription.js'

/**
 * @desc    Get patient emergency profile
 * @route   GET /api/patients/emergency-profile
 * @access  Private (Patient)
 */
export const getEmergencyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select(
      'name email phone bloodGroup allergies medicalConditions emergencyContacts qrCodeToken'
    )

    if (!user) {
      return res.status(404).json({ success: false, message: 'Patient not found' })
    }

    res.status(200).json({
      success: true,
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        bloodGroup: user.bloodGroup || 'Unknown',
        allergies: user.allergies || [],
        medicalConditions: user.medicalConditions || [],
        emergencyContacts: user.emergencyContacts || [],
        qrCodeToken: user.qrCodeToken,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Update patient emergency profile
 * @route   PUT /api/patients/emergency-profile
 * @access  Private (Patient)
 */
export const updateEmergencyProfile = async (req, res, next) => {
  try {
    const { bloodGroup, allergies, medicalConditions, emergencyContacts, phone } = req.body

    const updateFields = {}
    if (bloodGroup !== undefined) updateFields.bloodGroup = bloodGroup
    if (phone !== undefined) updateFields.phone = phone.trim()
    if (allergies !== undefined) updateFields.allergies = Array.isArray(allergies) ? allergies : []
    if (medicalConditions !== undefined) updateFields.medicalConditions = Array.isArray(medicalConditions) ? medicalConditions : []
    if (emergencyContacts !== undefined) updateFields.emergencyContacts = Array.isArray(emergencyContacts) ? emergencyContacts : []

    const user = await User.findByIdAndUpdate(req.user.id, updateFields, {
      new: true,
      runValidators: true,
    })

    res.status(200).json({
      success: true,
      message: 'Emergency profile updated successfully',
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        bloodGroup: user.bloodGroup,
        allergies: user.allergies,
        medicalConditions: user.medicalConditions,
        emergencyContacts: user.emergencyContacts,
        qrCodeToken: user.qrCodeToken,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Get patient medical timeline records
 * @route   GET /api/patients/medical-timeline
 * @access  Private (Patient)
 */
export const getMedicalTimeline = async (req, res, next) => {
  try {
    const records = await MedicalRecord.find({ patient: req.user.id })
      .populate('doctor', 'name email specialization hospital')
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
 * @desc    Get patient prescriptions
 * @route   GET /api/patients/prescriptions
 * @access  Private (Patient)
 */
export const getPrescriptions = async (req, res, next) => {
  try {
    const { status } = req.query
    const query = { patient: req.user.id }
    if (status) query.status = status

    const prescriptions = await Prescription.find(query)
      .populate('doctor', 'name email specialization hospital')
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
 * @desc    Get patient QR code data
 * @route   GET /api/patients/qr-code
 * @access  Private (Patient)
 */
export const getQRCode = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('name email phone qrCodeToken bloodGroup')

    if (!user) {
      return res.status(404).json({ success: false, message: 'Patient not found' })
    }

    // QR data can be user email (as used in the app) or token payload
    const qrPayload = {
      token: user.qrCodeToken,
      patientId: user._id,
      email: user.email,
      name: user.name,
    }

    res.status(200).json({
      success: true,
      qrValue: user.email, // Front-end QR code scanner scans user email or token
      qrPayload,
      qrCodeToken: user.qrCodeToken,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Regenerate patient QR code token
 * @route   POST /api/patients/qr-code/regenerate
 * @access  Private (Patient)
 */
export const regenerateQRCode = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ success: false, message: 'Patient not found' })
    }

    user.generateQRCodeToken()
    await user.save()

    res.status(200).json({
      success: true,
      message: 'New QR Code token generated successfully',
      qrValue: user.email,
      qrCodeToken: user.qrCodeToken,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Public / Emergency Responder QR Scan Endpoint
 * @route   GET /api/patients/emergency-scan/:identifier
 * @access  Public
 */
export const getPublicEmergencyProfile = async (req, res, next) => {
  try {
    const { identifier } = req.params

    let user = null

    // Search by email, ObjectId, or qrCodeToken
    if (identifier.includes('@')) {
      user = await User.findOne({ email: identifier.toLowerCase().trim(), role: 'patient' })
    } else if (identifier.startsWith('MEDIPASS-')) {
      user = await User.findOne({ qrCodeToken: identifier, role: 'patient' })
    } else if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
      user = await User.findOne({ _id: identifier, role: 'patient' })
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No patient record found for the scanned QR code or ID.',
      })
    }

    // Return only safe emergency fields
    res.status(200).json({
      success: true,
      emergencyProfile: {
        id: user._id,
        name: user.name,
        bloodGroup: user.bloodGroup || 'Unknown',
        allergies: user.allergies || [],
        medicalConditions: user.medicalConditions || [],
        emergencyContacts: user.emergencyContacts || [],
        phone: user.phone || '',
      },
    })
  } catch (error) {
    next(error)
  }
}
