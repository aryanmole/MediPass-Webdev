import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Camera, Users, Stethoscope, Pill, Calendar } from 'lucide-react'
import doctorService from '../../services/doctorService'
import { useAuthStore } from '../../stores/authStore'

const DoctorDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalPrescriptions: 0,
    totalRecords: 0,
  })
  const [recentPatients, setRecentPatients] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true)
        const [statsRes, patientsRes] = await Promise.allSettled([
          doctorService.getDashboardStats(),
          doctorService.getPatients(),
        ])

        if (statsRes.status === 'fulfilled' && statsRes.value.success) {
          setStats(statsRes.value.stats || {})
        }

        if (patientsRes.status === 'fulfilled' && patientsRes.value.success) {
          setRecentPatients(patientsRes.value.patients.slice(0, 5))
        }
      } catch (error) {
        console.error('Error loading doctor dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">
            Welcome, {user?.name || 'Dr. Physician'} 👋
          </h1>
          <p className="text-neutral-600 mt-1">
            {user?.specialization ? `${user.specialization} • ` : ''}
            {user?.hospital || 'MediPass Clinical Portal'}
          </p>
        </div>

        <button
          onClick={() => navigate('/doctor/scanner')}
          className="btn-primary flex items-center space-x-2 px-6 py-3 shadow-lg"
        >
          <Camera className="w-5 h-5" />
          <span>Scan Patient QR</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6 border-l-4 border-primary-500 flex items-center space-x-4">
          <div className="p-3.5 bg-primary-50 rounded-2xl">
            <Users className="w-7 h-7 text-primary-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-500">Active Patients</p>
            <h3 className="text-2xl font-bold text-neutral-900">{stats.totalPatients || 0}</h3>
          </div>
        </div>

        <div className="card p-6 border-l-4 border-success-500 flex items-center space-x-4">
          <div className="p-3.5 bg-success-50 rounded-2xl">
            <Stethoscope className="w-7 h-7 text-success-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-500">Diagnoses & Encounters</p>
            <h3 className="text-2xl font-bold text-neutral-900">{stats.totalRecords || 0}</h3>
          </div>
        </div>

        <div className="card p-6 border-l-4 border-warning-500 flex items-center space-x-4">
          <div className="p-3.5 bg-warning-50 rounded-2xl">
            <Pill className="w-7 h-7 text-warning-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-neutral-500">Prescriptions Issued</p>
            <h3 className="text-2xl font-bold text-neutral-900">{stats.totalPrescriptions || 0}</h3>
          </div>
        </div>
      </div>

      {/* Recent Patients Table / List */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-neutral-900 flex items-center space-x-2">
            <Users className="w-5 h-5 text-primary-600" />
            <span>Recent Patients</span>
          </h2>
          <Link
            to="/doctor/patients"
            className="text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : recentPatients.length === 0 ? (
          <div className="py-12 text-center text-neutral-500">
            <p>No patients scanned yet.</p>
            <button
              onClick={() => navigate('/doctor/scanner')}
              className="mt-3 text-sm text-primary-600 font-semibold hover:underline"
            >
              Scan a patient's QR code to begin
            </button>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {recentPatients.map((p) => (
              <div
                key={p.id}
                className="py-3.5 flex items-center justify-between hover:bg-neutral-50 rounded-xl px-3 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 text-primary-700 font-bold rounded-xl flex items-center justify-center">
                    {p.name?.[0]?.toUpperCase() || 'P'}
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900">{p.name}</h4>
                    <p className="text-xs text-neutral-500">{p.email || 'No email'}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-xs px-2.5 py-1 bg-neutral-100 text-neutral-700 rounded-lg font-medium">
                    {p.bloodGroup || 'Blood: Unknown'}
                  </span>
                  <button
                    onClick={() => navigate(`/doctor/patient/${p.id}`, { state: { patientName: p.name, patientEmail: p.email } })}
                    className="text-xs btn-secondary px-3 py-1.5"
                  >
                    View Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default DoctorDashboard
