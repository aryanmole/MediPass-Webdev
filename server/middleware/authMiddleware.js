import jwt from 'jsonwebtoken'
import User from '../models/User.js'

/**
 * Protect routes - Verify JWT token
 */
export const protect = async (req, res, next) => {
  let token

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Not authorized to access this route.',
    })
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'medipass_super_secret_jwt_key_2026_dev_secure'
    )

    const user = await User.findById(decoded.id)

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.',
      })
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'User account has been deactivated.',
      })
    }

    req.user = user
    next()
  } catch (error) {
    console.error('JWT Auth Error:', error.message)
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.',
    })
  }
}

/**
 * Grant access to specific roles
 * @param  {...string} roles - Allowed roles e.g. ('doctor', 'patient', 'admin')
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user?.role}' is not authorized to perform this action.`,
      })
    }
    next
    next()
  }
}

/**
 * Optional authentication - attaches user if token is present and valid
 */
export const optionalAuth = async (req, res, next) => {
  let token

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (token) {
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'medipass_super_secret_jwt_key_2026_dev_secure'
      )
      const user = await User.findById(decoded.id)
      if (user && user.isActive) {
        req.user = user
      }
    } catch (err) {
      // Ignore invalid token for optional auth
    }
  }

  next()
}
