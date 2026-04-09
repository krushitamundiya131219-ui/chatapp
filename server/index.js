import express from 'express'
import http from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// Middleware
app.use(cors())
app.use(express.json())

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017'
const DB_NAME = process.env.MONGODB_DATABASE || 'chat_app'

try {
  await mongoose.connect(`${MONGODB_URI}/${DB_NAME}`)
  console.log('✅ MongoDB connected successfully')
  console.log(`📁 Database: ${DB_NAME}`)
} catch (error) {
  console.error('❌ MongoDB connection error:', error.message)
  process.exit(1)
}

// ========== SCHEMAS ==========

// User Schema - NO pre-save hook
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  role: { type: String, default: 'user' },
  avatar: { type: String, default: '😊' },
  avatar_color: { type: String, default: '#6C63FF' },
  bio: { type: String, default: '' },
  status: { type: String, default: 'Online' },
  online_status: { type: Boolean, default: false }
}, { timestamps: true })

// Chat Schema
const chatSchema = new mongoose.Schema({
  name: { type: String },
  type: { type: String, default: 'dm' },
  avatar_color: { type: String, default: '#6C63FF' },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  last_message: { type: String, default: '' },
  last_message_time: { type: Date }
}, { timestamps: true })

// Message Schema
const messageSchema = new mongoose.Schema({
  chat_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true },
  sender_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  type: { type: String, default: 'text' },
  delivered: { type: Boolean, default: false },
  read: { type: Boolean, default: false }
}, { timestamps: { createdAt: 'sent_at' } })

// Create Models
const User = mongoose.model('User', userSchema)
const Chat = mongoose.model('Chat', chatSchema)
const Message = mongoose.model('Message', messageSchema)

// Create HTTP Server
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: '*' } })

// Track online users
const onlineUsers = new Map()

// JWT Functions
const generateToken = (userId, email, role) => {
  return jwt.sign(
    { sub: userId, email, role },
    process.env.JWT_SECRET || 'secret-key',
    { expiresIn: '7d' }
  )
}

// Role-based middleware
function requireAdmin(req, res, next) {
  const userRole = req.user?.role
  if (userRole !== 'admin') {
    return res.status(403).json({ 
      ok: false, 
      error: 'Access denied. Admin privileges required.' 
    })
  }
  next()
}

function requireModerator(req, res, next) {
  const userRole = req.user?.role
  if (userRole !== 'admin' && userRole !== 'moderator') {
    return res.status(403).json({ 
      ok: false, 
      error: 'Access denied. Moderator privileges required.' 
    })
  }
  next()
}

// ========== SOCKET.IO ==========
io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId
  console.log(`User connected: ${userId}`)
  
  if (userId) {
    onlineUsers.set(userId, socket.id)
    io.emit('online_users', Array.from(onlineUsers.keys()))
  }
  
  socket.on('join', (chatId) => {
    socket.join(chatId)
    console.log(`User ${userId} joined chat ${chatId}`)
  })
  
  socket.on('realtime', async (envelope) => {
    const { type, chatId, payload } = envelope
    if (type === 'message' && chatId && payload) {
      try {
        const message = new Message({
          chat_id: chatId,
          sender_id: userId,
          content: payload.content,
          type: 'text'
        })
        await message.save()
        
        io.to(chatId).emit('new_message', {
          id: message._id,
          chatId,
          content: payload.content,
          sentAt: message.sent_at,
          senderId: userId
        })
      } catch (err) {
        console.error('Error saving message:', err)
      }
    }
  })
  
  socket.on('disconnect', () => {
    if (userId) {
      onlineUsers.delete(userId)
      io.emit('online_users', Array.from(onlineUsers.keys()))
    }
    console.log(`User disconnected: ${userId}`)
  })
})

// ========== HELPER FUNCTION ==========
async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10)
  return await bcrypt.hash(password, salt)
}

// ========== API ROUTES ==========

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body
    
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return res.status(400).json({ ok: false, error: 'Email already exists' })
    }
    
    const hashedPassword = await hashPassword(password)
    
    const user = new User({
      name,
      email: email.toLowerCase(),
      password_hash: hashedPassword
    })
    await user.save()
    
    const token = generateToken(user._id, user.email, user.role)
    
    res.json({
      ok: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        avatarColor: user.avatar_color
      }
    })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ ok: false, error: err.message })
  }
})

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(401).json({ ok: false, error: 'Invalid credentials' })
    }
    
    const isValid = await bcrypt.compare(password, user.password_hash)
    if (!isValid) {
      return res.status(401).json({ ok: false, error: 'Invalid credentials' })
    }
    
    const token = generateToken(user._id, user.email, user.role)
    
    res.json({
      ok: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        avatarColor: user.avatar_color,
        role: user.role,
        bio: user.bio,
        status: user.status
      }
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ ok: false, error: err.message })
  }
})

// Get current user
app.get('/api/auth/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader) {
      return res.status(401).json({ ok: false, error: 'No token provided' })
    }
    
    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret-key')
    
    const user = await User.findById(decoded.sub).select('-password_hash')
    if (!user) {
      return res.status(404).json({ ok: false, error: 'User not found' })
    }
    
    res.json({ ok: true, user })
  } catch (err) {
    res.status(401).json({ ok: false, error: 'Invalid token' })
  }
})

// Get messages for a chat
app.get('/api/chats/:chatId/messages', async (req, res) => {
  try {
    const { chatId } = req.params
    const messages = await Message.find({ chat_id: chatId })
      .sort({ sent_at: -1 })
      .limit(50)
      .populate('sender_id', 'name avatar_color')
    
    const formattedMessages = messages.reverse().map(m => ({
      id: m._id,
      text: m.content,
      type: m.type,
      time: new Date(m.sent_at).toLocaleTimeString(),
      sender: m.sender_id?._id,
      senderName: m.sender_id?.name,
      senderColor: m.sender_id?.avatar_color,
      delivered: m.delivered,
      read: m.read
    }))
    
    res.json(formattedMessages)
  } catch (err) {
    console.error('Get messages error:', err)
    res.status(500).json({ ok: false, error: err.message })
  }
})

// Health check
app.get('/health', async (req, res) => {
  try {
    const userCount = await User.countDocuments()
    const messageCount = await Message.countDocuments()
    const chatCount = await Chat.countDocuments()
    
    res.json({
      ok: true,
      status: 'running',
      database: 'MongoDB',
      timestamp: new Date().toISOString(),
      stats: {
        users: userCount,
        messages: messageCount,
        chats: chatCount,
        onlineUsers: onlineUsers.size
      }
    })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// Debug view
app.get('/debug/view', async (req, res) => {
  try {
    const users = await User.find().select('-password_hash').limit(20)
    const messages = await Message.find()
      .sort({ sent_at: -1 })
      .limit(50)
      .populate('sender_id', 'name')
    
    const html = `<!DOCTYPE html>
    <html>
    <head>
      <title>Chat App - MongoDB Debug</title>
      <style>
        body { font-family: system-ui; padding: 20px; background: #0D0D14; color: #EEEEFF; }
        h1, h2 { color: #6C63FF; }
        table { width: 100%; border-collapse: collapse; background: #1A1A2E; margin: 20px 0; border-radius: 8px; overflow: hidden; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #333; }
        th { background: #6C63FF; color: white; }
        .stats { display: flex; gap: 20px; margin: 20px 0; }
        .stat { background: #1A1A2E; padding: 20px 30px; border-radius: 10px; text-align: center; }
        .stat-value { font-size: 32px; font-weight: bold; color: #6C63FF; }
        .stat-label { font-size: 12px; color: #888; margin-top: 5px; }
      </style>
    </head>
    <body>
      <h1>🔧 Chat App - MongoDB Debug Dashboard</h1>
      <div class="stats">
        <div class="stat"><div class="stat-value">${users.length}</div><div class="stat-label">Total Users</div></div>
        <div class="stat"><div class="stat-value">${messages.length}</div><div class="stat-label">Recent Messages</div></div>
        <div class="stat"><div class="stat-value">${onlineUsers.size}</div><div class="stat-label">Online Users</div></div>
      </div>
      
      <h2>👥 Users</h2>
      <table>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr>
        </thead>
        <tbody>
          ${users.map(u => `<tr><td>${u.name}</td><td>${u.email}</td><td>${u.role}</td><td>${u.online_status ? '🟢 Online' : '⚫ Offline'}</td></tr>`).join('')}
        </tbody>
      </table>
      
      <h2>💬 Recent Messages</h2>
      <table>
        <thead>
          <tr><th>From</th><th>Message</th><th>Time</th></tr>
        </thead>
        <tbody>
          ${messages.map(m => `<tr><td>${m.sender_id?.name || 'Unknown'}</td><td>${(m.content || '').substring(0, 60)}</td><td>${new Date(m.sent_at).toLocaleString()}</td></tr>`).join('')}
        </tbody>
      </table>
    </body>
    </html>`
    
    res.setHeader('Content-Type', 'text/html')
    res.send(html)
  } catch (err) {
    res.status(500).send(`Error: ${err.message}`)
  }
})

// ========== CREATE DEMO DATA ==========
const userCount = await User.countDocuments()
if (userCount === 0) {
  console.log('📝 Creating demo users...')
  
  const hashedPassword = await hashPassword('Password@123')
  
  const demoUsers = [
    { name: 'Krush Patel', email: 'krush@example.com', role: 'admin', avatar: 'KP', avatar_color: '#6C63FF', password_hash: hashedPassword },
    { name: 'Priya Sharma', email: 'priya@example.com', role: 'user', avatar: 'PS', avatar_color: '#FF6584', password_hash: hashedPassword },
    { name: 'Rahul Verma', email: 'rahul@example.com', role: 'moderator', avatar: 'RV', avatar_color: '#22C55E', password_hash: hashedPassword }
  ]
  
  for (const userData of demoUsers) {
    const user = new User(userData)
    await user.save()
  }
  
  console.log('✅ Demo users created!')
  console.log('📧 Login credentials:')
  console.log('   Admin:    krush@example.com / Password@123')
  console.log('   User:     priya@example.com / Password@123')
  console.log('   Moderator: rahul@example.com / Password@123')
}

// ========== START SERVER ==========
server.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║     🚀 Chat App with MongoDB Started Successfully!          ║
╠══════════════════════════════════════════════════════════════╣
║  📍 Server: http://localhost:${PORT}                          ║
║  💾 Database: MongoDB (${DB_NAME})                           ║
║  📊 Debug: http://localhost:${PORT}/debug/view                ║
║  ❤️  Health: http://localhost:${PORT}/health                  ║
╚══════════════════════════════════════════════════════════════╝
  `)
})