import mongoose from 'mongoose'

const chatSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['dm', 'group'],
    default: 'dm'
  },
  avatar_color: {
    type: String,
    default: '#6C63FF'
  },
  created_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  last_message: {
    type: String,
    default: ''
  },
  last_message_time: {
    type: Date
  },
  last_message_sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: {
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  }
})

// Indexes
chatSchema.index({ participants: 1 })
chatSchema.index({ created_by: 1 })

const Chat = mongoose.model('Chat', chatSchema)
export default Chat