import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  chat_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat',
    required: true
  },
  sender_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['text', 'image', 'file'],
    default: 'text'
  },
  file_name: {
    type: String
  },
  file_size: {
    type: String
  },
  file_url: {
    type: String
  },
  delivered: {
    type: Boolean,
    default: false
  },
  read: {
    type: Boolean,
    default: false
  },
  read_by: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  edited: {
    type: Boolean,
    default: false
  },
  deleted: {
    type: Boolean,
    default: false
  },
  reply_to: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }
}, {
  timestamps: {
    createdAt: 'sent_at',
    updatedAt: 'edited_at'
  }
})

// Indexes for performance
messageSchema.index({ chat_id: 1, sent_at: -1 })
messageSchema.index({ sender_id: 1 })
messageSchema.index({ read: 1 })

const Message = mongoose.model('Message', messageSchema)
export default Message