import { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { Download, Edit3, AlertTriangle, Heart, Phone, Pill, Calendar, Activity } from 'lucide-react'
import { format } from 'date-fns'
import doctorService from '../../services/doctorService'
import MedicalTimeline from '../../components/common/MedicalTimeline'

const DoctorPatientProfile = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { patientName: routePatientName, patientEmail: routePatientEmail } = location.state || {}

  const [patient, setPatient] = useState(null)
  const [medicalRecords, setMedicalRecords] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const loadPatientData = async () => {
    try {
      setLoading(true)
      const res = await doctorService.getPatientProfile(id)
      if (res.success) {
        setPatient(res.patient)
        setMedicalRecords(res.medicalRecords || [])
        setPrescriptions(res.prescriptions || [])
      }
    } catch (error) {
      console.error('Error loading patient data:', error)
      setPatient({
        id,
        name: routePatientName || 'Patient',
        email: routePatientEmail || '',
        bloodGroup: 'Unknown',
        allergies: [],
        medicalConditions: [],
        emergencyContacts: [],
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) {
      loadPatientData()
    }
  }, [id])

  const handleDownloadRecords = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-violet-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin"></div>
          </div>
          <p className="text-gray-600 font-medium">Loading patient record from MongoDB...</p>
        </div>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="max-w-7xl mx-auto flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Patient not found</p>
        </div>
      </div>
    )
  }

  const avatarLetter = (patient.name || 'P')[0].toUpperCase()

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Patient Header Card */}
      <div
        className={`bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden transition-all duration-700 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
        }`}
      >
        <div className="relative bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 px-8 py-6 overflow-hidden">
          <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex items-center space-x-5">
              <div className="relative w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-white font-bold text-2xl border-2 border-white/40 shadow-2xl">
                {avatarLetter}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white mb-1 drop-shadow-lg">{patient.name}</h1>
                <div className="flex items-center space-x-4 text-white/90 text-sm flex-wrap gap-2">
                  {patient.email && <span className="backdrop-blur-sm bg-white/10 px-2 py-1 rounded">{patient.email}</span>}
                  {patient.phone && <span>•</span>}
                  {patient.phone && <span className="backdrop-blur-sm bg-white/10 px-2 py-1 rounded">{patient.phone}</span>}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleDownloadRecords}
                className="px-4 py-2 bg-white text-violet-600 rounded-xl font-medium text-sm hover:bg-violet-50 transition-all flex items-center space-x-2 shadow"
              >
                <Download className="w-4 h-4" />
                <span>Print / Export</span>
              </button>
              <button
                onClick={() =>
                  navigate(`/doctor/add-diagnosis/${id}`, {
                    state: { patientName: patient.name },
                  })
                }
                className="px-4 py-2 bg-white/10 backdrop-blur-sm text-white border border-white/30 rounded-xl font-medium text-sm hover:bg-white/20 transition-all flex items-center space-x-2"
              >
                <Edit3 className="w-4 h-4" />
                <span>Add Diagnosis</span>
              </button>
              <button
                onClick={() =>
                  navigate(`/doctor/prescribe/${id}`, {
                    state: {
                      patientName: patient.name,
                      patientEmail: patient.email,
                    },
                  })
                }
                className="px-4 py-2 bg-white/10 backdrop-blur-sm text-white border border-white/30 rounded-xl font-medium text-sm hover:bg-white/20 transition-all flex items-center space-x-2"
              >
                <Pill className="w-4 h-4" />
                <span>Prescribe Medication</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Info Bar */}
        <div className="px-8 py-5 bg-gradient-to-r from-gray-50 to-violet-50/30 border-t border-gray-100">
          <div className="flex items-center justify-start space-x-8">
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold flex items-center space-x-1">
                <Activity className="w-3 h-3" />
                <span>Blood Group</span>
              </span>
              <p className="text-xl font-bold text-violet-600">{patient.bloodGroup || 'Unknown'}</p>
            </div>
            <div className="h-10 w-px bg-gray-200"></div>
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Allergies</span>
              <p className="text-xl font-bold text-gray-900">{patient.allergies?.length || 0}</p>
            </div>
            <div className="h-10 w-px bg-gray-200"></div>
            <div>
              <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Conditions</span>
              <p className="text-xl font-bold text-gray-900">{patient.medicalConditions?.length || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Info Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-red-100 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Allergies</h3>
          </div>
          <div className="space-y-2">
            {patient.allergies && patient.allergies.length > 0 ? (
              patient.allergies.map((allergy, index) => (
                <div key={index} className="flex items-center p-3 bg-red-50 border border-red-100 rounded-xl">
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-3" />
                  <span className="font-semibold text-red-900">{allergy}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-400 italic text-sm py-3 text-center">No known allergies</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-pink-100 rounded-xl">
              <Heart className="w-5 h-5 text-pink-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Medical Conditions</h3>
          </div>
          <div className="space-y-2">
            {patient.medicalConditions && patient.medicalConditions.length > 0 ? (
              patient.medicalConditions.map((condition, index) => (
                <div key={index} className="flex items-center p-3 bg-pink-50 border border-pink-100 rounded-xl">
                  <div className="w-2 h-2 bg-pink-500 rounded-full mr-3" />
                  <span className="font-semibold text-pink-900">{condition}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-400 italic text-sm py-3 text-center">No known conditions</p>
            )}
          </div>
        </div>
      </div>

      {/* Emergency Contacts */}
      {patient.emergencyContacts && patient.emergencyContacts.length > 0 && (
        <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-emerald-100 rounded-xl">
              <Phone className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Emergency Contacts</h3>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {patient.emergencyContacts.map((contact, index) => (
              <div key={index} className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="font-bold text-emerald-900 mb-1">{contact.name || 'Unknown'}</p>
                <p className="text-sm text-emerald-700 flex items-center space-x-1">
                  <Phone className="w-3 h-3" />
                  <span>{contact.phone || 'No phone'}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Medical History */}
      <div>
        <MedicalTimeline patientId={id} initialRecords={medicalRecords} />
      </div>

      {/* Prescriptions */}
      <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-violet-100 rounded-xl">
            <Pill className="w-5 h-5 text-violet-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">Prescription History</h3>
        </div>

        {prescriptions.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-xl">
            <Pill className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">No prescriptions recorded yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {prescriptions.map((p) => {
              const rawDate = p.startDate || p.createdAt
              return (
                <div key={p._id || p.id} className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="text-base font-bold text-gray-900">{p.name}</h4>
                    <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">
                      {p.remainingRefills ?? p.refills ?? 0} refills remaining
                    </span>
                  </div>
                  <div className="grid md:grid-cols-3 gap-2 text-sm text-gray-700 mb-2">
                    <p><span className="font-semibold text-gray-900">Dosage:</span> {p.dosage}</p>
                    <p><span className="font-semibold text-gray-900">Frequency:</span> {p.frequency}</p>
                    <p><span className="font-semibold text-gray-900">Duration:</span> {p.duration}</p>
                  </div>
                  {p.instructions && (
                    <p className="text-xs text-gray-600 bg-white p-2 rounded-lg border border-gray-100">
                      {p.instructions}
                    </p>
                  )}
                  {rawDate && (
                    <p className="text-xs text-gray-400 mt-2 flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>Prescribed: {format(new Date(rawDate), 'MMM dd, yyyy')}</span>
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default DoctorPatientProfile