import { io } from 'socket.io-client'

const socket = io('http://localhost:4000', { query: { userId: 'test-user' } })

socket.on('connect', () => {
  console.log('connected', socket.id)
  socket.emit('join', 'test-chat')
  socket.emit('realtime', { type: 'message', chatId: 'test-chat', payload: { content: 'Hello from test script' } })
})

socket.on('realtime', (data) => console.log('realtime', data))

socket.on('disconnect', () => console.log('disconnected'))
