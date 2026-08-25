import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { Pill, FileText, Save, Stethoscope, Upload, X, File } from 'lucide-react'
import doctorService from '../../services/doctorService'

const DoctorAddDiagnosis = () => {
  const { patientId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const patientName = location.state?.patientName || ''

  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [labReports, setLabReports] = useState([])

  const [formData, setFormData] = useState({
    diagnosis: '',
    prescription: '',
    dosage: '',
    instructions: '',
    clinicalNotes: '',
  })

  useEffect(() => {
    const loadPatient = async () => {
      try {
        setLoading(true)
        const res = await doctorService.getPatientProfile(patientId)
        if (res.success && res.patient) {
          setPatient(res.patient)
        } else {
          setPatient({ id: patientId, name: patientName || 'Patient' })
        }
      } catch (error) {
        console.error('Error loading patient:', error)
        setPatient({ id: patientId, name: patientName || 'Patient' })
      } finally {
        setLoading(false)
      }
    }

    if (patientId) {
      loadPatient()
    }
  }, [patientId, patientName])

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    const newReports = files.map((file) => ({
      name: file.name,
      file,
      id: Date.now() + Math.random(),
    }))
    setLabReports((prev) => [...prev, ...newReports])
  }

  const handleRemoveFile = (id) => {
    setLabReports((prev) => prev.filter((r) => r.id !== id))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.diagnosis.trim()) {
      alert('Error: Please enter a diagnosis')
      return
    }

    try {
      setSaving(true)

      const submissionData = new FormData()
      submissionData.append('diagnosis', formData.diagnosis.trim())
      submissionData.append('prescription', formData.prescription.trim())
      submissionData.append('dosage', formData.dosage.trim())
      submissionData.append('instructions', formData.instructions.trim())
      submissionData.append('clinicalNotes', formData.clinicalNotes.trim())

      labReports.forEach((report) => {
        if (report.file) {
          submissionData.append('labReports', report.file)
        }
      })

      const res = await doctorService.addDiagnosis(patientId, submissionData)

      if (res.success) {
        alert('Diagnosis saved successfully to MongoDB!')
        navigate(`/doctor/patient/${patientId}`, {
          state: {
            patientName: patient?.name || patientName,
          },
        })
      } else {
        alert(res.message || 'Failed to save diagnosis')
      }
    } catch (error) {
      console.error('Error saving diagnosis:', error)
      alert(error.response?.data?.message || 'Failed to save diagnosis. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900 flex items-center space-x-3">
          <Stethoscope className="w-8 h-8 text-primary-600" />
          <span>Add Clinical Diagnosis</span>
        </h1>
        <p className="text-neutral-600 mt-1">
          Patient: <strong className="text-neutral-900">{patient?.name || 'Patient'}</strong>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-8 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-neutral-900 mb-2">
            Diagnosis / Clinical Impression *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Acute Bronchitis, Hypertension Stage 1"
            value={formData.diagnosis}
            onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
            className="input-field w-full"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-neutral-900 mb-2">
            Clinical Notes & Observations
          </label>
          <textarea
            rows={3}
            placeholder="Symptoms reported, exam findings, vitals..."
            value={formData.clinicalNotes}
            onChange={(e) => setFormData({ ...formData, clinicalNotes: e.target.value })}
            className="input-field w-full"
          />
        </div>

        <div className="p-4 bg-primary-50/50 rounded-2xl space-y-4 border border-primary-100">
          <h3 className="font-bold text-primary-900 flex items-center space-x-2">
            <Pill className="w-5 h-5 text-primary-600" />
            <span>Medication & Rx (Optional)</span>
          </h3>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Medication Name</label>
              <input
                type="text"
                placeholder="e.g. Amoxicillin"
                value={formData.prescription}
                onChange={(e) => setFormData({ ...formData, prescription: e.target.value })}
                className="input-field w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Dosage</label>
              <input
                type="text"
                placeholder="e.g. 500mg three times daily"
                value={formData.dosage}
                onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                className="input-field w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Instructions for Patient</label>
            <input
              type="text"
              placeholder="e.g. Complete 7 day course, take after food"
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              className="input-field w-full"
            />
          </div>
        </div>

        {/* Lab Reports Upload */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-neutral-900">Lab Reports & Attachments</label>
          <div className="border-2 border-dashed border-neutral-300 hover:border-primary-500 rounded-2xl p-6 text-center cursor-pointer transition-colors">
            <input
              type="file"
              multiple
              accept="image/*,application/pdf"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
              <Upload className="w-8 h-8 text-neutral-400 mb-2" />
              <span className="text-sm font-semibold text-primary-600">Click to upload files</span>
              <span className="text-xs text-neutral-400 mt-1">PDF, PNG, JPG up to 10MB</span>
            </label>
          </div>

          {labReports.length > 0 && (
            <div className="space-y-2">
              {labReports.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-sm"
                >
                  <span className="truncate">{report.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(report.id)}
                    className="text-neutral-400 hover:text-red-600 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex space-x-4 pt-4 border-t border-neutral-100">
          <button
            type="button"
            onClick={() => navigate(`/doctor/patient/${patientId}`)}
            disabled={saving}
            className="btn-secondary flex-1 py-3.5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary flex-1 py-3.5 flex items-center justify-center space-x-2"
          >
            <Save className="w-5 h-5" />
            <span>{saving ? 'Saving to Database...' : 'Save Diagnosis'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}

export default DoctorAddDiagnosis
