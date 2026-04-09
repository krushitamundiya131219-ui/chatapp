import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import { config } from './config.js'

export async function hashPassword(password) {
  return await bcrypt.hash(password, config.bcryptRounds)
}

export async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash)
}

export function generateToken(userId, email, role) {
  return jwt.sign(
    { sub: userId, email, role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  )
}

export function generateRefreshToken(userId) {
  return jwt.sign(
    { sub: userId, type: 'refresh' },
    config.jwtSecret,
    { expiresIn: config.jwtRefreshExpiresIn }
  )
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwtSecret)
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new Error('Token expired')
    }
    throw new Error('Invalid token')
  }
}

export function verifyRefreshToken(token) {
  try {
    const decoded = jwt.verify(token, config.jwtSecret)
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid refresh token')
    }
    return decoded
  } catch (err) {
    throw new Error('Invalid refresh token')
  }
}

export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization
  
  if (!authHeader) {
    return res.status(401).json({ 
      ok: false, 
      error: 'No token provided' 
    })
  }
  
  const token = authHeader.split(' ')[1]
  
  try {
    const decoded = verifyToken(token)
    req.user = decoded
    next()
  } catch (err) {
    return res.status(403).json({ 
      ok: false, 
      error: err.message 
    })
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ 
      ok: false, 
      error: 'Admin access required' 
    })
  }
  next()
}

export function requireModerator(req, res, next) {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'moderator')) {
    return res.status(403).json({ 
      ok: false, 
      error: 'Moderator access required' 
    })
  }
  next()
}

export function authenticateSocket(socket, next) {
  const token = socket.handshake.auth?.token
  
  if (!token) {
    return next(new Error('Authentication required'))
  }
  
  try {
    const decoded = verifyToken(token)
    socket.user = decoded
    socket.userId = decoded.sub
    next()
  } catch (err) {
    next(new Error('Invalid authentication token'))
  }
}