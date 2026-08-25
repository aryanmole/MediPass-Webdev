import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import PatientQR from '../../components/patient/PatientQR'
import MedicalTimeline from '../../components/common/MedicalTimeline'
import { Pill, AlertCircle, HeartPulse, Phone, Edit, ShieldAlert } from 'lucide-react'
import patientService from '../../services/patientService'

const PatientDashboard = () => {
  const { user } = useAuthStore()
  const [prescriptions, setPrescriptions] = useState([])
  const [patientData, setPatientData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true)
        const [profileRes, prescriptionsRes] = await Promise.allSettled([
          patientService.getEmergencyProfile(),
          patientService.getPrescriptions('active'),
        ])

        if (profileRes.status === 'fulfilled' && profileRes.value.success) {
          setPatientData(profileRes.value.profile)
        } else if (user) {
          setPatientData({
            allergies: user.allergies || [],
            bloodGroup: user.bloodGroup || 'Unknown',
            phone: user.phone || '',
          })
        }

        if (prescriptionsRes.status === 'fulfilled' && prescriptionsRes.value.success) {
          setPrescriptions(prescriptionsRes.value.prescriptions)
        }
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [user])

  const allergiesCount = patientData?.allergies?.length || user?.allergies?.length || 0
  const bloodGroup = patientData?.bloodGroup || user?.bloodGroup || 'Unknown'
  const activePhone = patientData?.phone || user?.phone || 'Not set'

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="card-gradient p-8 text-blue relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold mb-1">
              Welcome back, {user?.name || 'Patient'}! 👋
            </h1>
            <p className=" text-blue-400">
              Digital Health Pass & Emergency Records Overview
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              to="/patient/emergency-profile"
              className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-black text-sm font-semibold transition-colors flex items-center space-x-2"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Emergency Profile</span>
            </Link>
            <Link
              to="/patient/edit-profile"
              className="px-4 py-2 bg-white text-primary-700 hover:bg-primary-50 rounded-xl text-sm font-semibold transition-colors flex items-center space-x-2 shadow"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Info</span>
            </Link>
          </div>
        </div>
        <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-white/10 rounded-full blur-2xl"></div>
      </div>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-5 border-l-4 border-primary-500">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary-50 rounded-2xl">
              <HeartPulse className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase">Blood Group</p>
              <h3 className="text-xl font-bold text-neutral-900">{bloodGroup}</h3>
            </div>
          </div>
        </div>

        <div className="card p-5 border-l-4 border-warning-500">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-warning-50 rounded-2xl">
              <AlertCircle className="w-6 h-6 text-warning-600" />
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase">Allergies</p>
              <h3 className="text-xl font-bold text-neutral-900">
                {allergiesCount} Recorded
              </h3>
            </div>
          </div>
        </div>

        <div className="card p-5 border-l-4 border-success-500">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-success-50 rounded-2xl">
              <Pill className="w-6 h-6 text-success-600" />
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase">Prescriptions</p>
              <h3 className="text-xl font-bold text-neutral-900">
                {prescriptions.length} Active
              </h3>
            </div>
          </div>
        </div>

        <div className="card p-5 border-l-4 border-indigo-500">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-indigo-50 rounded-2xl">
              <Phone className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-neutral-500 uppercase">Contact Phone</p>
              <h3 className="text-base font-bold text-neutral-900 truncate">{activePhone}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: QR Code & Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <PatientQR />
          </div>
        </div>
        <div className="lg:col-span-2">
          <MedicalTimeline />
        </div>
      </div>
    </div>
  )
}

export default PatientDashboard
