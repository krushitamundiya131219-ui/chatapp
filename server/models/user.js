import mongoose from 'mongoose'
import bcrypt from 'bcrypt'

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password_hash: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'moderator', 'user'],
    default: 'user'
  },
  avatar: {
    type: String,
    default: '😊'
  },
  avatar_color: {
    type: String,
    default: '#6C63FF'
  },
  bio: {
    type: String,
    maxlength: 200,
    default: ''
  },
  status: {
    type: String,
    enum: ['Online', 'Away', 'Busy', 'Offline'],
    default: 'Online'
  },
  is_active: {
    type: Boolean,
    default: true
  },
  last_login: {
    type: Date
  },
  online_status: {
    type: Boolean,
    default: false
  },
  socket_id: {
    type: String
  }
}, {
  timestamps: {
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
})

// Index for faster queries
userSchema.index({ email: 1 })
userSchema.index({ name: 1 })

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password_hash')) return next()
  
  const salt = await bcrypt.genSalt(10)
  this.password_hash = await bcrypt.hash(this.password_hash, salt)
  next()
})

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password_hash)
}

const User = mongoose.model('User', userSchema)
export default User