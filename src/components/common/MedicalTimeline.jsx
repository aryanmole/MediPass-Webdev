import { useState, useEffect } from 'react'
import { Calendar, User, Stethoscope } from 'lucide-react'
import { format } from 'date-fns'
import patientService from '../../services/patientService'
import doctorService from '../../services/doctorService'
import { useAuthStore } from '../../stores/authStore'

const MedicalTimeline = ({ patientId, initialRecords }) => {
  const [records, setRecords] = useState(initialRecords || [])
  const [loading, setLoading] = useState(!initialRecords)
  const { user } = useAuthStore()

  useEffect(() => {
    if (initialRecords) {
      setRecords(initialRecords)
      setLoading(false)
      return
    }

    const fetchRecords = async () => {
      try {
        setLoading(true)
        if (patientId && user?.role === 'doctor') {
          const res = await doctorService.getPatientProfile(patientId)
          if (res.success && res.medicalRecords) {
            setRecords(res.medicalRecords)
          }
        } else {
          const res = await patientService.getMedicalTimeline()
          if (res.success && res.records) {
            setRecords(res.records)
          }
        }
      } catch (error) {
        console.error('Error fetching medical records:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchRecords()
  }, [patientId, initialRecords, user?.role])

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <span className="ml-3 text-neutral-600">Loading medical history...</span>
      </div>
    )
  }

  if (!records || records.length === 0) {
    return (
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-neutral-900 flex items-center space-x-3">
          <Stethoscope className="w-8 h-8 text-primary-600" />
          <span>Medical History</span>
        </h3>
        <div className="text-center py-12">
          <p className="text-neutral-500 text-lg">No medical records yet</p>
          <p className="text-neutral-400 text-sm mt-2">Your medical timeline will update as doctors add records</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-neutral-900 flex items-center space-x-3">
        <Stethoscope className="w-8 h-8 text-primary-600" />
        <span>Medical History</span>
      </h3>

      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary-200 to-success-200"></div>

        {records.map((record, index) => {
          const rawDate = record.visitDate || record.date || record.createdAt
          const recordDate = rawDate ? new Date(rawDate) : new Date()

          return (
            <div key={record._id || record.id || index} className="relative flex items-start space-x-4 group mb-6">
              {/* Timeline Dot */}
              <div
                className={`absolute left-7 w-4 h-4 rounded-full z-10 border-4 transition-all ${
                  index === 0
                    ? 'bg-primary-600 border-primary-200 shadow-lg'
                    : 'bg-success-600 border-success-200'
                }`}
              ></div>

              <div className="card p-6 w-full ml-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3 flex-wrap">
                    <Calendar className="w-5 h-5 text-primary-600 mt-0.5" />
                    <span className="text-sm font-semibold text-neutral-500">
                      {format(recordDate, 'MMM dd, yyyy')}
                    </span>
                    <User className="w-5 h-5 text-neutral-400" />
                    <span className="font-semibold text-neutral-900">
                      {record.doctorName || record.doctor?.name || 'Dr. Physician'}
                    </span>
                  </div>
                </div>

                <h4 className="text-xl font-bold text-neutral-900 mb-2">
                  {record.diagnosis}
                </h4>

                {(record.prescription || record.dosage) && (
                  <div className="mb-4 p-3 bg-primary-50 border border-primary-100 rounded-xl">
                    <p className="font-semibold text-primary-800 mb-1">Prescription:</p>
                    {record.prescription && (
                      <p className="text-primary-700">{record.prescription}</p>
                    )}
                    {record.dosage && (
                      <p className="text-primary-700">Dosage: {record.dosage}</p>
                    )}
                  </div>
                )}

                {record.instructions && (
                  <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl">
                    <p className="font-semibold text-neutral-800 mb-1">Instructions:</p>
                    <p className="text-neutral-700">{record.instructions}</p>
                  </div>
                )}

                {record.labReports && record.labReports.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-neutral-100">
                    <p className="text-xs font-semibold text-neutral-500 mb-1 uppercase tracking-wider">Lab Reports:</p>
                    <div className="flex flex-wrap gap-2">
                      {record.labReports.map((file, fIdx) => (
                        <a
                          key={fIdx}
                          href={file.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs px-2.5 py-1 bg-primary-50 text-primary-700 rounded-md hover:underline inline-flex items-center"
                        >
                          📎 {file.name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default MedicalTimeline
