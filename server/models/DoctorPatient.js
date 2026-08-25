import mongoose from 'mongoose'

const DoctorPatientSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    firstConsultedAt: {
      type: Date,
      default: Date.now,
    },
    lastVisit: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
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

// Ensure unique doctor-patient pair
DoctorPatientSchema.index({ doctor: 1, patient: 1 }, { unique: true })

const DoctorPatient = mongoose.model('DoctorPatient', DoctorPatientSchema)

export default DoctorPatient
