import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

/**
 * Connect to MongoDB database
 */
export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/medipass'

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    })

    console.log(`✅ MongoDB Connected successfully: ${conn.connection.host} / ${conn.connection.name}`)
    return conn
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`)
    console.warn(`
👉 Note: If you haven't configured your MongoDB connection yet:
   1. Set MONGODB_URI in your .env file with your MongoDB Atlas or local connection string.
   2. Example: MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/medipass
   3. Server is running, but database operations will wait until connected.
`)
  }
}

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected.')
})

mongoose.connection.on('reconnected', () => {
  console.log('🔄 MongoDB reconnected.')
})

export default connectDB
