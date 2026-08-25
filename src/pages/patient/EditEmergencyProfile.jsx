import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Save, Plus, X, Phone, Droplets, AlertTriangle, Heart, User } from 'lucide-react'
import patientService from '../../services/patientService'
import { useAuthStore } from '../../stores/authStore'

const BLOOD_GROUPS = ['Unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

const EditEmergencyProfile = () => {
  const navigate = useNavigate()
  const { user, updateUser } = useAuthStore()
  const [bloodGroup, setBloodGroup] = useState('Unknown')
  const [phone, setPhone] = useState('')
  const [allergies, setAllergies] = useState([])
  const [conditions, setConditions] = useState([])
  const [contacts, setContacts] = useState([])

  const [tempAllergy, setTempAllergy] = useState('')
  const [tempCondition, setTempCondition] = useState('')
  const [tempName, setTempName] = useState('')
  const [tempPhone, setTempPhone] = useState('')
  const [tempRel, setTempRel] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        const res = await patientService.getEmergencyProfile()
        if (res.success && res.profile) {
          const d = res.profile
          setBloodGroup(d.bloodGroup || 'Unknown')
          setPhone(d.phone || user?.phone || '')
          setAllergies(Array.isArray(d.allergies) ? d.allergies : [])
          setConditions(Array.isArray(d.medicalConditions) ? d.medicalConditions : [])
          setContacts(Array.isArray(d.emergencyContacts) ? d.emergencyContacts : [])
        } else if (user) {
          setBloodGroup(user.bloodGroup || 'Unknown')
          setPhone(user.phone || '')
          setAllergies(user.allergies || [])
          setConditions(user.medicalConditions || [])
          setContacts(user.emergencyContacts || [])
        }
      } catch (error) {
        console.error('Failed to load emergency profile:', error)
        if (user) {
          setBloodGroup(user.bloodGroup || 'Unknown')
          setPhone(user.phone || '')
          setAllergies(user.allergies || [])
          setConditions(user.medicalConditions || [])
          setContacts(user.emergencyContacts || [])
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  const save = async () => {
    try {
      setSaving(true)

      // Auto-commit any pending inputs typed in input boxes
      let finalAllergies = [...allergies]
      if (tempAllergy.trim() && !finalAllergies.includes(tempAllergy.trim())) {
        finalAllergies.push(tempAllergy.trim())
      }

      let finalConditions = [...conditions]
      if (tempCondition.trim() && !finalConditions.includes(tempCondition.trim())) {
        finalConditions.push(tempCondition.trim())
      }

      let finalContacts = [...contacts]
      if (tempName.trim() && tempPhone.trim()) {
        finalContacts.push({
          name: tempName.trim(),
          phone: tempPhone.trim(),
          relationship: tempRel.trim(),
        })
      }

      const payload = {
        bloodGroup,
        phone: phone.trim(),
        allergies: finalAllergies,
        medicalConditions: finalConditions,
        emergencyContacts: finalContacts,
      }

      const res = await patientService.updateEmergencyProfile(payload)

      if (res.success) {
        updateUser({
          bloodGroup,
          phone: phone.trim(),
          allergies: finalAllergies,
          medicalConditions: finalConditions,
          emergencyContacts: finalContacts,
        })
        alert('Emergency profile and contact info updated successfully!')
        navigate('/patient/emergency-profile')
      } else {
        alert(res.message || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Failed to save emergency profile:', error)
      alert(error.response?.data?.message || 'Error: Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const addAllergy = () => {
    const trimmed = tempAllergy.trim()
    if (!trimmed) return
    if (!allergies.includes(trimmed)) {
      setAllergies([...allergies, trimmed])
    }
    setTempAllergy('')
  }

  const removeAllergy = (index) => {
    setAllergies(allergies.filter((_, i) => i !== index))
  }

  const addCondition = () => {
    const trimmed = tempCondition.trim()
    if (!trimmed) return
    if (!conditions.includes(trimmed)) {
      setConditions([...conditions, trimmed])
    }
    setTempCondition('')
  }

  const removeCondition = (index) => {
    setConditions(conditions.filter((_, i) => i !== index))
  }

  const addContact = () => {
    const name = tempName.trim()
    const contactPhone = tempPhone.trim()
    const relationship = tempRel.trim()
    if (!name || !contactPhone) return

    setContacts([...contacts, { name, phone: contactPhone, relationship }])
    setTempName('')
    setTempPhone('')
    setTempRel('')
  }

  const removeContact = (index) => {
    setContacts(contacts.filter((_, i) => i !== index))
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">Edit Emergency Profile</h1>
        <p className="text-neutral-600">Update your critical medical information and primary contact phone</p>
      </div>

      {/* Primary Phone Number */}
      <div className="card p-6 space-y-3">
        <label className="block text-sm font-semibold text-neutral-900 flex items-center space-x-2">
          <Phone className="w-4 h-4 text-primary-600" />
          <span>Patient Primary Phone Number</span>
        </label>
        <input
          type="tel"
          placeholder="e.g. +1 (555) 123-4567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="input-field w-full"
        />
      </div>

      {/* Blood Group */}
      <div className="card p-6 space-y-3">
        <label className="block text-sm font-semibold text-neutral-900 flex items-center space-x-2">
          <Droplets className="w-4 h-4 text-red-600" />
          <span>Blood Group</span>
        </label>
        <select
          value={bloodGroup}
          onChange={(e) => setBloodGroup(e.target.value)}
          className="input-field w-full font-bold text-neutral-900"
        >
          {BLOOD_GROUPS.map((bg) => (
            <option key={bg} value={bg}>
              {bg}
            </option>
          ))}
        </select>
      </div>

      {/* Allergies */}
      <div className="card p-6 space-y-4">
        <h3 className="text-lg font-bold text-neutral-900 flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-warning-600" />
          <span>Known Allergies</span>
        </h3>
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="e.g. Penicillin, Peanuts (Press Enter or click +)"
            value={tempAllergy}
            onChange={(e) => setTempAllergy(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergy())}
            className="input-field flex-1"
          />
          <button type="button" onClick={addAllergy} className="btn-secondary px-4">
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {allergies.map((allergy, index) => (
            <span
              key={index}
              className="inline-flex items-center space-x-1 px-3 py-1.5 bg-neutral-100 text-neutral-800 rounded-full text-sm font-medium border border-neutral-200"
            >
              <span>{allergy}</span>
              <button
                type="button"
                onClick={() => removeAllergy(index)}
                className="text-neutral-500 hover:text-neutral-700 ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </span>
          ))}
          {allergies.length === 0 && (
            <p className="text-sm text-neutral-400 italic">No allergies recorded</p>
          )}
        </div>
      </div>

      {/* Medical Conditions */}
      <div className="card p-6 space-y-4">
        <h3 className="text-lg font-bold text-neutral-900 flex items-center space-x-2">
          <Heart className="w-5 h-5 text-red-600" />
          <span>Medical Conditions</span>
        </h3>
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="e.g. Asthma, Diabetes, Hypertension"
            value={tempCondition}
            onChange={(e) => setTempCondition(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCondition())}
            className="input-field flex-1"
          />
          <button type="button" onClick={addCondition} className="btn-secondary px-4">
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {conditions.map((condition, index) => (
            <span
              key={index}
              className="inline-flex items-center space-x-1 px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm font-medium border border-red-100"
            >
              <span>{condition}</span>
              <button
                type="button"
                onClick={() => removeCondition(index)}
                className="text-red-500 hover:text-red-700 ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </span>
          ))}
          {conditions.length === 0 && (
            <p className="text-sm text-neutral-400 italic">No medical conditions recorded</p>
          )}
        </div>
      </div>

      {/* Emergency Contacts */}
      <div className="card p-6 space-y-4">
        <h3 className="text-lg font-bold text-neutral-900 flex items-center space-x-2">
          <Phone className="w-5 h-5 text-success-600" />
          <span>Emergency Contacts</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            placeholder="Contact Name"
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Relationship (e.g. Spouse)"
            value={tempRel}
            onChange={(e) => setTempRel(e.target.value)}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Phone Number"
            value={tempPhone}
            onChange={(e) => setTempPhone(e.target.value)}
            className="input-field"
          />
        </div>
        <button
          type="button"
          onClick={addContact}
          className="btn-secondary w-full flex items-center justify-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Contact</span>
        </button>

        <div className="space-y-2 pt-2">
          {contacts.map((contact, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl border border-neutral-100"
            >
              <div>
                <p className="font-semibold text-neutral-900">{contact.name}</p>
                <p className="text-sm text-neutral-500">
                  {contact.relationship ? `${contact.relationship} • ` : ''}
                  {contact.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeContact(index)}
                className="text-neutral-400 hover:text-red-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ))}
          {contacts.length === 0 && (
            <p className="text-sm text-neutral-400 italic">No emergency contacts added yet</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex space-x-4">
        <button
          type="button"
          onClick={() => navigate('/patient/emergency-profile')}
          className="btn-secondary flex-1 py-3.5"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="btn-primary flex-1 py-3.5 flex items-center justify-center space-x-2 shadow-lg"
        >
          <Save className="w-5 h-5" />
          <span>{saving ? 'Saving Changes...' : 'Save Changes'}</span>
        </button>
      </div>
    </div>
  )
}

export default EditEmergencyProfile
