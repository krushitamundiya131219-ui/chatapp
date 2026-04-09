import { io } from 'socket.io-client'

export function createSocketAdapter(url, { userId, token } = {}) {
  const socket = io(url, { 
    auth: { token },
    transports: ['websocket', 'polling']
  })
  
  const listeners = new Set()

  socket.on('connect', () => {
    console.log('🔌 Socket connected:', socket.id)
  })

  socket.on('new_message', (data) => {
    listeners.forEach(fn => fn({ type: 'message', ...data }))
  })

  socket.on('realtime', (data) => {
    listeners.forEach(fn => fn(data))
  })

  socket.on('delivery_receipt', (data) => {
    listeners.forEach(fn => fn({ type: 'delivery_receipt', ...data }))
  })

  socket.on('read_receipt', (data) => {
    listeners.forEach(fn => fn({ type: 'read_receipt', ...data }))
  })

  socket.on('user_typing', (data) => {
    listeners.forEach(fn => fn({ type: 'typing', ...data }))
  })

  socket.on('online_users', (users) => {
    listeners.forEach(fn => fn({ type: 'online_users', users }))
  })

  return {
    send(payload) {
      socket.emit('realtime', payload)
    },
    on(fn) {
      listeners.add(fn)
    },
    off(fn) {
      listeners.delete(fn)
    },
    join(chatId) {
      socket.emit('join', chatId)
    },
    leave(chatId) {
      socket.emit('leave', chatId)
    },
    typing(chatId, isTyping) {
      socket.emit('typing', { chatId, isTyping })
    },
    emitRaw(event, data) {
      socket.emit(event, data)
    },
    _socket: socket,
    close() {
      socket.disconnect()
    }
  }
}