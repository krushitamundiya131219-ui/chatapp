import mongoose from 'mongoose'

const refreshTokenSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  token: {
    type: String,
    required: true
  },
  expires_at: {
    type: Date,
    required: true
  }
}, {
  timestamps: {
    createdAt: 'created_at'
  }
})

// Auto-expire tokens
refreshTokenSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 })

const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema)
export default RefreshToken