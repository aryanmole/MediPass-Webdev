import { useState, useEffect, useMemo } from 'react'
import { Pill, Clock, RefreshCw, CheckCircle2 } from 'lucide-react'
import { format } from 'date-fns'
import { useAuthStore } from '../../stores/authStore'
import patientService from '../../services/patientService'

const PatientPrescriptions = () => {
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(true)
  const [prescriptions, setPrescriptions] = useState([])
  const [refillingId, setRefillingId] = useState(null)

  const loadPrescriptions = async () => {
    try {
      setLoading(true)
      const res = await patientService.getPrescriptions()
      if (res.success && res.prescriptions) {
        setPrescriptions(res.prescriptions)
      }
    } catch (error) {
      console.error('Prescription fetch error:', error)
      setPrescriptions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPrescriptions()
  }, [user])

  const handleRefill = async (id) => {
    try {
      setRefillingId(id)
      const res = await patientService.requestRefill(id)
      if (res.success) {
        alert('Refill requested successfully!')
        loadPrescriptions()
      } else {
        alert(res.message || 'Failed to request refill')
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Refill failed')
    } finally {
      setRefillingId(null)
    }
  }

  const cards = useMemo(() => {
    return prescriptions.map((p) => {
      const rawDate = p.startDate || p.createdAt
      const timeText = rawDate ? format(new Date(rawDate), 'dd MMM yyyy') : '—'

      return {
        ...p,
        timeText,
      }
    })
  }, [prescriptions])

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center">
            <Pill className="w-8 h-8 text-primary-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">My Prescriptions</h1>
            <p className="text-neutral-600">Track and manage your active and past medications</p>
          </div>
        </div>

        <button
          onClick={loadPrescriptions}
          className="btn-secondary flex items-center space-x-2 px-4 py-2.5"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : cards.length === 0 ? (
        <div className="card p-12 text-center space-y-3">
          <Pill className="w-16 h-16 text-neutral-300 mx-auto" />
          <h3 className="text-xl font-bold text-neutral-700">No Prescriptions Found</h3>
          <p className="text-neutral-500">Your doctor's prescriptions will appear here after consultation.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((p) => (
            <div key={p._id || p.id} className="card p-6 space-y-4 border border-neutral-100 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-neutral-900">{p.name}</h3>
                  <p className="text-sm font-semibold text-primary-600 mt-0.5">
                    {p.dosage} • {p.frequency}
                  </p>
                </div>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-bold uppercase ${
                    p.status === 'active'
                      ? 'bg-success-100 text-success-800'
                      : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {p.status || 'Active'}
                </span>
              </div>

              <div className="p-3 bg-neutral-50 rounded-xl space-y-1 text-sm text-neutral-700">
                <p><span className="font-semibold text-neutral-900">Duration:</span> {p.duration}</p>
                {p.instructions && (
                  <p><span className="font-semibold text-neutral-900">Instructions:</span> {p.instructions}</p>
                )}
                {p.doctorName && (
                  <p><span className="font-semibold text-neutral-900">Prescribed By:</span> {p.doctorName}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-neutral-100 text-sm">
                <div className="flex items-center space-x-1.5 text-neutral-500">
                  <Clock className="w-4 h-4" />
                  <span>{p.timeText}</span>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-neutral-600 font-medium">
                    Refills: <strong className="text-neutral-900">{p.remainingRefills ?? p.refills ?? 0}</strong>
                  </span>

                  {p.status === 'active' && (p.remainingRefills ?? p.refills) > 0 && (
                    <button
                      onClick={() => handleRefill(p._id || p.id)}
                      disabled={refillingId === (p._id || p.id)}
                      className="text-xs btn-primary px-3 py-1.5 rounded-lg"
                    >
                      {refillingId === (p._id || p.id) ? 'Requesting...' : 'Request Refill'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default PatientPrescriptions
