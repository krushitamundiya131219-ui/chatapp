import mongoose from 'mongoose'

export async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017'
    const dbName = process.env.MONGODB_DATABASE || 'chat_app'
    
    // Simple connection without deprecated options
    await mongoose.connect(`${uri}/${dbName}`)
    
    console.log('✅ MongoDB connected successfully')
    console.log(`📁 Database: ${dbName}`)
    console.log(`🔗 Connection: ${uri}`)
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message)
    process.exit(1)
  }
}