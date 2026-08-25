import mongoose from 'mongoose'

const LabReportSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  size: {
    type: Number,
  },
  mimeType: {
    type: String,
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
})

const MedicalRecordSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient reference is required'],
      index: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Doctor reference is required'],
      index: true,
    },
    doctorName: {
      type: String,
      required: [true, 'Doctor name is required'],
      trim: true,
    },
    diagnosis: {
      type: String,
      required: [true, 'Diagnosis is required'],
      trim: true,
    },
    symptoms: {
      type: [String],
      default: [],
    },
    clinicalNotes: {
      type: String,
      trim: true,
      default: '',
    },
    prescription: {
      type: String,
      trim: true,
      default: '',
    },
    dosage: {
      type: String,
      trim: true,
      default: '',
    },
    instructions: {
      type: String,
      trim: true,
      default: '',
    },
    labReports: {
      type: [LabReportSchema],
      default: [],
    },
    vitals: {
      bloodPressure: { type: String, default: '' }, // e.g. 120/80
      heartRate: { type: Number }, // bpm
      temperature: { type: Number }, // Fahrenheit or Celsius
      oxygenLevel: { type: Number }, // SpO2 %
      weight: { type: Number }, // kg
    },
    visitDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id.toString()
        return ret
      },
    },
  }
)

MedicalRecordSchema.index({ patient: 1, createdAt: -1 })
MedicalRecordSchema.index({ doctor: 1, createdAt: -1 })

const MedicalRecord = mongoose.model('MedicalRecord', MedicalRecordSchema)

export default MedicalRecord
