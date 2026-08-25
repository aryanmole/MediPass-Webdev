import { useState, useMemo } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { Pill, Clock, Calendar, FileText, RotateCw, Save } from 'lucide-react'
import doctorService from '../../services/doctorService'

const DoctorPrescribeMedication = () => {
  const { patientId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const patientName = location.state?.patientName || ''
  const patientEmail = location.state?.patientEmail || ''

  const patientLabel = useMemo(() => {
    if (patientName || patientEmail) return `${patientName || 'Patient'} (${patientEmail || ''})`
    return patientId || 'Patient'
  }, [patientEmail, patientId, patientName])

  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
    refills: '0',
  })
  const [saving, setSaving] = useState(false)

  const savePrescription = async (e) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      alert('Error: Medication name is required')
      return
    }

    if (!formData.dosage.trim()) {
      alert('Error: Dosage is required')
      return
    }

    if (!formData.frequency.trim()) {
      alert('Error: Frequency is required')
      return
    }

    if (!formData.duration.trim()) {
      alert('Error: Duration is required')
      return
    }

    try {
      setSaving(true)

      const payload = {
        name: formData.name.trim(),
        dosage: formData.dosage.trim(),
        frequency: formData.frequency.trim(),
        duration: formData.duration.trim(),
        instructions: formData.instructions.trim(),
        refills: parseInt(formData.refills || '0', 10),
      }

      const res = await doctorService.prescribeMedication(patientId, payload)

      if (res.success) {
        alert('Prescription created successfully in MongoDB!')
        navigate(`/doctor/patient/${patientId}`, {
          state: {
            patientName,
            patientEmail,
          },
        })
      } else {
        alert(res.message || 'Failed to save prescription')
      }
    } catch (error) {
      console.error('Error saving prescription:', error)
      alert(error.response?.data?.message || 'Failed to save prescription. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900 flex items-center space-x-3">
          <Pill className="w-8 h-8 text-primary-600" />
          <span>Prescribe Medication</span>
        </h1>
        <p className="text-neutral-600 mt-1">
          Patient: <strong className="text-neutral-900">{patientLabel}</strong>
        </p>
      </div>

      <form onSubmit={savePrescription} className="card p-8 space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Medication Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Lisinopril, Metformin"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Dosage & Strength *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 10mg, 500mg, 1 puff"
              value={formData.dosage}
              onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Frequency *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Once daily in morning, Twice daily"
              value={formData.frequency}
              onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Duration *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 30 days, 2 weeks, Ongoing"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Authorized Refills
            </label>
            <input
              type="number"
              min="0"
              max="12"
              placeholder="0"
              value={formData.refills}
              onChange={(e) => setFormData({ ...formData, refills: e.target.value })}
              className="input-field w-full"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Special Instructions
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Take with a glass of water after food. Avoid grapefruit."
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              className="input-field w-full"
            />
          </div>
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
            <span>{saving ? 'Creating Prescription...' : 'Issue Prescription'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}

export default DoctorPrescribeMedication
