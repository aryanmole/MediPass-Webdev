import User from '../models/User.js'
import MedicalRecord from '../models/MedicalRecord.js'
import Prescription from '../models/Prescription.js'
import DoctorPatient from '../models/DoctorPatient.js'

/**
 * @desc    Get doctor dashboard overview statistics
 * @route   GET /api/doctors/dashboard
 * @access  Private (Doctor)
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const doctorId = req.user.id

    const [totalPatients, totalPrescriptions, totalRecords, recentRecords] = await Promise.all([
      DoctorPatient.countDocuments({ doctor: doctorId, status: 'active' }),
      Prescription.countDocuments({ doctor: doctorId }),
      MedicalRecord.countDocuments({ doctor: doctorId }),
      MedicalRecord.find({ doctor: doctorId })
        .populate('patient', 'name email phone bloodGroup')
        .sort({ createdAt: -1 })
        .limit(5),
    ])

    res.status(200).json({
      success: true,
      stats: {
        totalPatients,
        totalPrescriptions,
        totalRecords,
      },
      recentActivity: recentRecords,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Lookup / Scan patient by QR code, email or ID and link to doctor
 * @route   POST /api/doctors/lookup-patient
 * @access  Private (Doctor)
 */
export const lookupPatient = async (req, res, next) => {
  try {
    const { identifier } = req.body

    if (!identifier) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid patient email, QR code data, or ID.',
      })
    }

    const cleanIdentifier = identifier.trim()
    let patient = null

    // Match by email, ObjectId, or QR Code Token
    if (cleanIdentifier.includes('@')) {
      patient = await User.findOne({ email: cleanIdentifier.toLowerCase(), role: 'patient' })
    } else if (cleanIdentifier.startsWith('MEDIPASS-')) {
      patient = await User.findOne({ qrCodeToken: cleanIdentifier, role: 'patient' })
    } else if (cleanIdentifier.match(/^[0-9a-fA-F]{24}$/)) {
      patient = await User.findOne({ _id: cleanIdentifier, role: 'patient' })
    } else {
      // Fallback search by email regex
      patient = await User.findOne({
        email: { $regex: new RegExp(`^${cleanIdentifier}$`, 'i') },
        role: 'patient',
      })
    }

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: `No patient found matching '${identifier}'. Please ensure the patient is registered.`,
      })
    }

    // Automatically link or update doctor-patient relation
    await DoctorPatient.findOneAndUpdate(
      { doctor: req.user.id, patient: patient._id },
      { lastVisit: new Date(), status: 'active' },
      { upsert: true, new: true }
    )

    res.status(200).json({
      success: true,
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        bloodGroup: patient.bloodGroup,
        allergies: patient.allergies,
        medicalConditions: patient.medicalConditions,
        emergencyContacts: patient.emergencyContacts,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Get list of patients treated / consulted by this doctor
 * @route   GET /api/doctors/patients
 * @access  Private (Doctor)
 */
export const getPatients = async (req, res, next) => {
  try {
    const doctorId = req.user.id

    const relationships = await DoctorPatient.find({ doctor: doctorId, status: 'active' })
      .populate('patient', 'name email phone bloodGroup allergies medicalConditions')
      .sort({ lastVisit: -1 })

    const patients = relationships
      .filter((rel) => rel.patient)
      .map((rel) => ({
        id: rel.patient._id,
        name: rel.patient.name,
        email: rel.patient.email,
        phone: rel.patient.phone,
        bloodGroup: rel.patient.bloodGroup,
        allergies: rel.patient.allergies,
        medicalConditions: rel.patient.medicalConditions,
        lastVisit: rel.lastVisit,
        firstConsultedAt: rel.firstConsultedAt,
      }))

    res.status(200).json({
      success: true,
      count: patients.length,
      patients,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Get comprehensive patient profile (medical timeline + prescriptions + emergency info)
 * @route   GET /api/doctors/patients/:patientId
 * @access  Private (Doctor)
 */
export const getPatientProfile = async (req, res, next) => {
  try {
    const { patientId } = req.params

    const patient = await User.findOne({ _id: patientId, role: 'patient' })
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' })
    }

    const [medicalRecords, prescriptions] = await Promise.all([
      MedicalRecord.find({ patient: patientId })
        .populate('doctor', 'name specialization hospital')
        .sort({ createdAt: -1 }),
      Prescription.find({ patient: patientId })
        .populate('doctor', 'name specialization')
        .sort({ createdAt: -1 }),
    ])

    res.status(200).json({
      success: true,
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        bloodGroup: patient.bloodGroup,
        allergies: patient.allergies,
        medicalConditions: patient.medicalConditions,
        emergencyContacts: patient.emergencyContacts,
        gender: patient.gender,
        dateOfBirth: patient.dateOfBirth,
        address: patient.address,
      },
      medicalRecords,
      prescriptions,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Add diagnosis & clinical encounter (with lab report uploads)
 * @route   POST /api/doctors/patients/:patientId/diagnoses
 * @access  Private (Doctor)
 */
export const addDiagnosis = async (req, res, next) => {
  try {
    const { patientId } = req.params
    const { diagnosis, prescription, dosage, instructions, symptoms, clinicalNotes, vitals, followUpDate } = req.body

    if (!diagnosis || !diagnosis.trim()) {
      return res.status(400).json({ success: false, message: 'Diagnosis description is required.' })
    }

    const patient = await User.findOne({ _id: patientId, role: 'patient' })
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' })
    }

    // Process uploaded lab reports if any
    let labReports = []
    if (req.files && req.files.length > 0) {
      labReports = req.files.map((file) => ({
        name: file.originalname,
        url: `/uploads/${file.filename}`,
        size: file.size,
        mimeType: file.mimetype,
        uploadedAt: new Date(),
      }))
    }

    // Parse vitals if passed as string
    let parsedVitals = {}
    if (typeof vitals === 'string') {
      try {
        parsedVitals = JSON.parse(vitals)
      } catch (e) {
        parsedVitals = {}
      }
    } else if (typeof vitals === 'object') {
      parsedVitals = vitals
    }

    const record = await MedicalRecord.create({
      patient: patientId,
      doctor: req.user.id,
      doctorName: req.user.name || 'Dr. Physician',
      diagnosis: diagnosis.trim(),
      prescription: prescription ? prescription.trim() : '',
      dosage: dosage ? dosage.trim() : '',
      instructions: instructions ? instructions.trim() : '',
      symptoms: Array.isArray(symptoms) ? symptoms : symptoms ? [symptoms] : [],
      clinicalNotes: clinicalNotes ? clinicalNotes.trim() : '',
      labReports,
      vitals: parsedVitals,
      followUpDate: followUpDate || null,
      visitDate: new Date(),
    })

    // If prescription name is also provided, create a Prescription entry automatically
    if (prescription && prescription.trim()) {
      await Prescription.create({
        patient: patientId,
        doctor: req.user.id,
        doctorName: req.user.name || 'Dr. Physician',
        name: prescription.trim(),
        dosage: dosage ? dosage.trim() : 'As directed',
        frequency: instructions ? instructions.trim() : 'Daily',
        duration: '30 days',
        instructions: instructions ? instructions.trim() : '',
        medicalRecord: record._id,
      })
    }

    // Update doctor-patient association last visit
    await DoctorPatient.findOneAndUpdate(
      { doctor: req.user.id, patient: patientId },
      { lastVisit: new Date(), status: 'active' },
      { upsert: true }
    )

    res.status(201).json({
      success: true,
      message: 'Diagnosis and medical record saved successfully.',
      record,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Prescribe medication for a patient
 * @route   POST /api/doctors/patients/:patientId/prescriptions
 * @access  Private (Doctor)
 */
export const prescribeMedication = async (req, res, next) => {
  try {
    const { patientId } = req.params
    const { name, dosage, frequency, duration, instructions, refills, endDate } = req.body

    if (!name || !dosage || !frequency || !duration) {
      return res.status(400).json({
        success: false,
        message: 'Medication name, dosage, frequency, and duration are required.',
      })
    }

    const patient = await User.findOne({ _id: patientId, role: 'patient' })
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' })
    }

    const refillsNum = parseInt(refills || '0', 10)

    const prescription = await Prescription.create({
      patient: patientId,
      doctor: req.user.id,
      doctorName: req.user.name || 'Dr. Physician',
      name: name.trim(),
      dosage: dosage.trim(),
      frequency: frequency.trim(),
      duration: duration.trim(),
      instructions: instructions ? instructions.trim() : '',
      refills: isNaN(refillsNum) ? 0 : refillsNum,
      remainingRefills: isNaN(refillsNum) ? 0 : refillsNum,
      startDate: new Date(),
      endDate: endDate || null,
      status: 'active',
    })

    // Update doctor-patient relationship
    await DoctorPatient.findOneAndUpdate(
      { doctor: req.user.id, patient: patientId },
      { lastVisit: new Date(), status: 'active' },
      { upsert: true }
    )

    res.status(201).json({
      success: true,
      message: 'Prescription created successfully.',
      prescription,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Update prescription status or refills
 * @route   PUT /api/doctors/prescriptions/:id
 * @access  Private (Doctor)
 */
export const updatePrescription = async (req, res, next) => {
  try {
    const { id } = req.params
    const { status, remainingRefills, instructions } = req.body

    const updates = {}
    if (status) updates.status = status
    if (remainingRefills !== undefined) updates.remainingRefills = remainingRefills
    if (instructions !== undefined) updates.instructions = instructions

    const prescription = await Prescription.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    })

    if (!prescription) {
      return res.status(404).json({ success: false, message: 'Prescription not found' })
    }

    res.status(200).json({
      success: true,
      message: 'Prescription updated successfully',
      prescription,
    })
  } catch (error) {
    next(error)
  }
}
