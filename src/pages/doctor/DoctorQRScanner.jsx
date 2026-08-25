import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, CheckCircle2, User, AlertCircle, Search } from 'lucide-react'
import { Html5Qrcode } from 'html5-qrcode'
import doctorService from '../../services/doctorService'

const DoctorQRScanner = () => {
  const navigate = useNavigate()
  const [isScanning, setIsScanning] = useState(false)
  const [scannedPatient, setScannedPatient] = useState(null)
  const [error, setError] = useState(null)
  const [manualInput, setManualInput] = useState('')
  const [searching, setSearching] = useState(false)
  const [hasPermission, setHasPermission] = useState(null)
  const html5QrCodeRef = useRef(null)

  useEffect(() => {
    // Request camera permission
    navigator.mediaDevices
      ?.getUserMedia({ video: true })
      .then(() => {
        setHasPermission(true)
        setTimeout(() => {
          startScanning()
        }, 150)
      })
      .catch((err) => {
        console.warn('Camera permission unavailable or denied:', err)
        setHasPermission(false)
        setError('Camera access is unavailable. You can manually enter the patient email or QR code below.')
      })

    return () => {
      stopScanning()
    }
  }, [])

  const startScanning = () => {
    const element = document.getElementById('qr-reader')
    if (!element || html5QrCodeRef.current) return

    try {
      const html5QrCode = new Html5Qrcode('qr-reader')
      html5QrCodeRef.current = html5QrCode

      html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        async (decodedText) => {
          await handleBarCodeScanned(decodedText)
        },
        () => {}
      )
      setIsScanning(true)
    } catch (err) {
      console.error('Error starting scanner:', err)
      setError('Could not access camera scanner. Please use manual entry.')
    }
  }

  const stopScanning = () => {
    if (html5QrCodeRef.current) {
      html5QrCodeRef.current
        .stop()
        .then(() => {
          html5QrCodeRef.current?.clear()
          html5QrCodeRef.current = null
          setIsScanning(false)
        })
        .catch((err) => {
          console.error('Error stopping scanner:', err)
        })
    }
  }

  const handleBarCodeScanned = async (data) => {
    if (!data) return

    stopScanning()
    setError(null)
    setSearching(true)

    try {
      const res = await doctorService.lookupPatient(data.trim())

      if (res.success && res.patient) {
        setScannedPatient(res.patient)
        navigate(`/doctor/patient/${res.patient.id}`, {
          state: {
            patientName: res.patient.name,
            patientEmail: res.patient.email,
          },
        })
      } else {
        setError(res.message || 'No patient record found.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to lookup patient with this QR code.')
    } finally {
      setSearching(false)
    }
  }

  const handleManualLookup = async (e) => {
    e.preventDefault()
    if (!manualInput.trim()) return

    setError(null)
    setSearching(true)

    try {
      const res = await doctorService.lookupPatient(manualInput.trim())

      if (res.success && res.patient) {
        setScannedPatient(res.patient)
        navigate(`/doctor/patient/${res.patient.id}`, {
          state: {
            patientName: res.patient.name,
            patientEmail: res.patient.email,
          },
        })
      } else {
        setError(res.message || 'Patient not found.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Patient not found.')
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-neutral-900">Scan Patient QR Pass</h1>
        <p className="text-neutral-600">
          Point the camera at the patient's MediPass QR code or enter their ID/email manually.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start space-x-3 text-red-700">
          <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* QR Scanner Frame */}
      <div className="card p-6 space-y-4">
        <div className="relative bg-neutral-900 rounded-2xl overflow-hidden min-h-[300px] flex items-center justify-center">
          <div id="qr-reader" className="w-full h-full"></div>
          {searching && (
            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white space-y-3 z-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-500"></div>
              <p className="font-semibold">Retrieving patient record...</p>
            </div>
          )}
        </div>
      </div>

      {/* Manual Search Alternative */}
      <div className="card p-6 space-y-4">
        <h3 className="text-lg font-bold text-neutral-900 flex items-center space-x-2">
          <Search className="w-5 h-5 text-primary-600" />
          <span>Manual Patient Search</span>
        </h3>
        <form onSubmit={handleManualLookup} className="flex gap-2">
          <input
            type="text"
            placeholder="Enter Patient Email or Pass ID (e.g. john.doe@email.com)"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            className="input-field flex-1"
          />
          <button
            type="submit"
            disabled={searching || !manualInput.trim()}
            className="btn-primary px-6"
          >
            {searching ? 'Searching...' : 'Lookup'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default DoctorQRScanner
