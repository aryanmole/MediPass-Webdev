import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Save, User, Phone, Mail, Stethoscope, Building, FileText } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import authService from '../../services/authService'

const DoctorEditProfile = () => {
  const { user, updateUser } = useAuthStore()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    specialization: '',
    hospital: '',
    licenseNumber: '',
  })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        specialization: user.specialization || '',
        hospital: user.hospital || '',
        licenseNumber: user.licenseNumber || '',
      })
    }
  }, [user])

  const handleSave = async (e) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      alert('Error: Name cannot be empty')
      return
    }

    try {
      setSaving(true)

      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        specialization: formData.specialization.trim(),
        hospital: formData.hospital.trim(),
        licenseNumber: formData.licenseNumber.trim(),
      }

      const res = await authService.updateProfile(payload)

      if (res.success) {
        updateUser(payload)
        alert('Doctor profile updated successfully!')
        navigate('/doctor')
      } else {
        alert(res.message || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Edit profile error:', error)
      alert(error.response?.data?.message || 'Failed to update profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center space-x-4">
        <div className="w-14 h-14 bg-gradient-to-r from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
          <Stethoscope className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Doctor Profile Settings</h1>
          <p className="text-neutral-600">Update your clinical and professional details</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="card p-8 space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Email Address (Login ID)
            </label>
            <input
              type="email"
              disabled
              value={formData.email}
              className="input-field w-full bg-neutral-100 text-neutral-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Phone Number
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="input-field w-full"
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Specialization *
            </label>
            <input
              type="text"
              value={formData.specialization}
              onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
              className="input-field w-full"
              placeholder="e.g. Cardiologist, Pediatrician"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Hospital / Clinic Name
            </label>
            <input
              type="text"
              value={formData.hospital}
              onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
              className="input-field w-full"
              placeholder="e.g. Central Health Hospital"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-900 mb-2">
              Medical License Number
            </label>
            <input
              type="text"
              value={formData.licenseNumber}
              onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
              className="input-field w-full"
              placeholder="e.g. MD-92384"
            />
          </div>
        </div>

        <div className="flex space-x-4 pt-6 border-t border-neutral-100">
          <button
            type="button"
            onClick={() => navigate('/doctor')}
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
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}

export default DoctorEditProfile
