import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, QrCode } from 'lucide-react'
import doctorService from '../../services/doctorService'

const DoctorPatientsList = () => {
  const navigate = useNavigate()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        setLoading(true)
        const res = await doctorService.getPatients()
        if (res.success && res.patients) {
          setPatients(res.patients)
        }
      } catch (error) {
        console.error('Error loading patients:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPatients()
  }, [])

  const handlePatientPress = (patient) => {
    navigate(`/doctor/patient/${patient.id}`, {
      state: {
        patientName: patient.name,
        patientEmail: patient.email,
      },
    })
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading patients...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center">
            <Users className="w-8 h-8 text-primary-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">My Patients</h1>
            <p className="text-neutral-600">
              {patients.length} {patients.length === 1 ? 'patient' : 'patients'} registered under your care
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/doctor/scanner')}
          className="btn-primary flex items-center space-x-2 px-6 py-3"
        >
          <QrCode className="w-5 h-5" />
          <span>Scan New Patient QR</span>
        </button>
      </div>

      {patients.length === 0 ? (
        <div className="card p-12 text-center space-y-4">
          <Users className="w-16 h-16 text-neutral-300 mx-auto" />
          <h2 className="text-xl font-bold text-neutral-700">No Patients in List Yet</h2>
          <p className="text-neutral-500 max-w-md mx-auto">
            Scan a patient's QR pass or search by their email to begin their consultation.
          </p>
          <button
            onClick={() => navigate('/doctor/scanner')}
            className="btn-primary px-6 py-3 inline-flex items-center space-x-2"
          >
            <QrCode className="w-5 h-5" />
            <span>Scan QR Code</span>
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {patients.map((patient) => {
            const avatarLetter = (patient.name || patient.email || 'P')[0].toUpperCase()
            return (
              <div
                key={patient.id}
                onClick={() => handlePatientPress(patient)}
                className="card p-6 cursor-pointer hover:shadow-xl transition-all hover:scale-[1.01] space-y-4"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow">
                    {avatarLetter}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg text-neutral-900 truncate">
                      {patient.name || 'Unknown Patient'}
                    </h3>
                    <p className="text-neutral-500 text-xs truncate">{patient.email || 'No email'}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-neutral-600 pt-2 border-t border-neutral-100">
                  <span>Blood Group: <strong className="text-neutral-900">{patient.bloodGroup || 'Unknown'}</strong></span>
                  <span className="text-primary-600 font-semibold">View Records →</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default DoctorPatientsList
