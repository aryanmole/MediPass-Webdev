import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

import { connectDB } from './config/db.js'
import errorHandler from './middleware/errorHandler.js'

// Import route modules
import authRoutes from './routes/authRoutes.js'
import patientRoutes from './routes/patientRoutes.js'
import doctorRoutes from './routes/doctorRoutes.js'
import medicalRecordRoutes from './routes/medicalRecordRoutes.js'
import prescriptionRoutes from './routes/prescriptionRoutes.js'
import aiRoutes from './routes/aiRoutes.js'

// Setup path helpers for ES modules
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load environment variables
dotenv.config()

// Connect to MongoDB Database
connectDB()

// Initialize Express App
const app = express()

// Middleware
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
]

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow all origins or configured client URL
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
        callback(null, true)
      } else {
        callback(null, true)
      }
    },
    credentials: true,
  })
)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    message: 'MediPass Backend API is running smoothly',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  })
})

// Root API welcome endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'MediPass API Server is Live',
    healthCheck: '/api/health',
    endpoints: {
      auth: '/api/auth',
      patients: '/api/patients',
      doctors: '/api/doctors',
      medicalRecords: '/api/medical-records',
      prescriptions: '/api/prescriptions',
      ai: '/api/ai',
    },
  })
})

// Mount API Routes
app.use('/api/auth', authRoutes)
app.use('/api/patients', patientRoutes)
app.use('/api/doctors', doctorRoutes)
app.use('/api/medical-records', medicalRecordRoutes)
app.use('/api/prescriptions', prescriptionRoutes)
app.use('/api/ai', aiRoutes)

// Serve static frontend assets in production if dist directory exists
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '../dist')
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath))

    app.get('{*splat}', (req, res, next) => {
      if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/uploads')) {
        return next()
      }
      res.sendFile(path.join(distPath, 'index.html'))
    })
  }
}

// 404 Route Handler for undefined API routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.method} ${req.originalUrl}`,
  })
})

// Centralized Error Handling Middleware
app.use(errorHandler)

// Start Server
const PORT = process.env.PORT || 5000
const server = app.listen(PORT, () => {
  console.log(`
🚀 MediPass Express Backend Server running in ${process.env.NODE_ENV || 'development'} mode
📡 Port: http://localhost:${PORT}
🩺 Health Check: http://localhost:${PORT}/api/health
🗄️  MongoDB: ${process.env.MONGODB_URI ? 'Configured in .env' : 'Using default localhost URI'}
  `)
})

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection Error: ${err.message}`)
})

export default app
