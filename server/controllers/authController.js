import User from '../models/User.js'

/**
 * @desc    Register a new user (patient or doctor)
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role = 'patient',
      phone,
      bloodGroup,
      specialization,
      licenseNumber,
      hospital,
    } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.',
      })
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists. Please log in instead.',
      })
    }

    // Create user object
    const userData = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: ['patient', 'doctor', 'admin'].includes(role) ? role : 'patient',
      phone: phone || '',
    }

    // Add role specific fields
    if (role === 'patient') {
      userData.bloodGroup = bloodGroup || 'Unknown'
    } else if (role === 'doctor') {
      userData.specialization = specialization || 'General Physician'
      userData.licenseNumber = licenseNumber || ''
      userData.hospital = hospital || ''
    }

    const user = await User.create(userData)
    const token = user.getSignedJwtToken()

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        bloodGroup: user.bloodGroup,
        specialization: user.specialization,
        qrCodeToken: user.qrCodeToken,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Login user & get JWT token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password.',
      })
    }

    // Find user with password included
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. No account found with this email.',
      })
    }

    // Match password
    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Incorrect password.',
      })
    }

    // If role was specified in login, verify role matches
    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `Role mismatch: This account is registered as a '${user.role}'. Please select the correct portal.`,
      })
    }

    // Update last login
    user.lastLogin = new Date()
    await user.save({ validateBeforeSave: false })

    const token = user.getSignedJwtToken()

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        bloodGroup: user.bloodGroup,
        allergies: user.allergies,
        medicalConditions: user.medicalConditions,
        emergencyContacts: user.emergencyContacts,
        specialization: user.specialization,
        hospital: user.hospital,
        qrCodeToken: user.qrCodeToken,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    res.status(200).json({
      success: true,
      user,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Update user profile details
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const allowedUpdates = [
      'name',
      'phone',
      'avatar',
      'dateOfBirth',
      'gender',
      'address',
      'bloodGroup',
      'allergies',
      'medicalConditions',
      'emergencyContacts',
      'specialization',
      'licenseNumber',
      'hospital',
      'experienceYears',
      'bio',
      'consultationFee',
      'availableDays',
    ]

    const updates = {}
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field]
      }
    })

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    })

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user,
    })
  } catch (error) {
    next(error)
  }
}

/**
 * @desc    Change password
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new passwords.',
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      })
    }

    const user = await User.findById(req.user.id).select('+password')

    const isMatch = await user.matchPassword(currentPassword)
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password does not match.',
      })
    }

    user.password = newPassword
    await user.save()

    const token = user.getSignedJwtToken()

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
      token,
    })
  } catch (error) {
    next(error)
  }
}
