import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Phone, Droplets, AlertTriangle, Heart, Edit, User, Mail, ShieldAlert } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import patientService from '../../services/patientService'

const PatientEmergencyProfile = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const res = await patientService.getEmergencyProfile()
      if (res.success && res.profile) {
        setProfile(res.profile)
      } else if (user) {
        setProfile({
          name: user.name || 'Patient',
          email: user.email || '',
          phone: user.phone || '',
          bloodGroup: user.bloodGroup || 'Unknown',
          allergies: user.allergies || [],
          medicalConditions: user.medicalConditions || [],
          emergencyContacts: user.emergencyContacts || [],
        })
      }
    } catch (error) {
      console.error('Error loading emergency profile:', error)
      if (user) {
        setProfile({
          name: user.name || 'Patient',
          email: user.email || '',
          phone: user.phone || '',
          bloodGroup: user.bloodGroup || 'Unknown',
          allergies: user.allergies || [],
          medicalConditions: user.medicalConditions || [],
          emergencyContacts: user.emergencyContacts || [],
        })
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [user])

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600 font-medium">Loading emergency profile...</p>
        </div>
      </div>
    )
  }

  const activeProfile = profile || user || {}
  const avatarLetter = (activeProfile.name || 'P')[0].toUpperCase()

  const renderList = (title, icon, items, emptyText, itemColorClass = 'bg-neutral-50') => (
    <div className="card p-6 space-y-4">
      <div className="flex items-center space-x-3">
        {icon}
        <h3 className="text-xl font-bold text-neutral-900">{title}</h3>
      </div>

      {items && items.length > 0 ? (
        <div className="space-y-2.5">
          {items.map((item, i) => (
            <div key={i} className={`p-4 rounded-xl border border-neutral-100 ${itemColorClass}`}>
              <p className="font-semibold text-neutral-900">
                {typeof item === 'string'
                  ? item
                  : `${item.name}${item.relationship ? ` (${item.relationship})` : ''} — ${item.phone}`}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-neutral-400 italic py-2">{emptyText}</p>
      )}
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center">
            <ShieldAlert className="w-8 h-8 text-orange-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Emergency Profile</h1>
            <p className="text-neutral-600">Critical medical identity & responder information</p>
          </div>
        </div>

        <button
          onClick={() => navigate('/patient/edit-emergency-profile')}
          className="btn-primary px-5 py-2.5 flex items-center space-x-2 shadow-md"
        >
          <Edit className="w-4 h-4" />
          <span>Edit Profile</span>
        </button>
      </div>

      {/* Patient Primary Details Card */}
      <div className="card p-8 space-y-6 border border-neutral-100 shadow-md">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow">
            {avatarLetter}
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-neutral-900">{activeProfile.name || 'Patient'}</h3>
            <div className="flex items-center space-x-4 text-neutral-600 text-sm mt-1 flex-wrap gap-y-1">
              <span className="flex items-center space-x-1">
                <Mail className="w-4 h-4 text-neutral-400" />
                <span>{activeProfile.email || 'No email'}</span>
              </span>
              <span className="flex items-center space-x-1">
                <Phone className="w-4 h-4 text-primary-600" />
                <span className="font-semibold text-neutral-800">
                  {activeProfile.phone || user?.phone || 'No phone set'}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 bg-red-50/70 border border-red-100 rounded-2xl text-center">
          <Droplets className="w-8 h-8 text-red-600 mx-auto mb-2" />
          <div className="text-3xl font-extrabold text-red-700 mb-1">
            {activeProfile.bloodGroup || 'Unknown'}
          </div>
          <div className="text-xs uppercase tracking-wider font-bold text-red-600">Blood Group</div>
        </div>
      </div>

      {/* Emergency Contacts */}
      {renderList(
        'Emergency Contacts',
        <Phone className="w-6 h-6 text-success-600" />,
        activeProfile.emergencyContacts,
        'No emergency contacts configured yet.',
        'bg-success-50/50'
      )}

      {/* Allergies */}
      {renderList(
        'Known Allergies',
        <AlertTriangle className="w-6 h-6 text-warning-600" />,
        activeProfile.allergies,
        'No known allergies recorded.',
        'bg-amber-50/50'
      )}

      {/* Medical Conditions */}
      {renderList(
        'Medical Conditions',
        <Heart className="w-6 h-6 text-red-600" />,
        activeProfile.medicalConditions,
        'No medical conditions recorded.',
        'bg-red-50/50'
      )}

      <button
        onClick={() => navigate('/patient/edit-emergency-profile')}
        className="w-full btn-primary px-8 py-4 text-lg flex items-center justify-center space-x-2 shadow-lg"
      >
        <Edit className="w-5 h-5" />
        <span>Update Emergency Profile & Phone</span>
      </button>
    </div>
  )
}

export default PatientEmergencyProfile
