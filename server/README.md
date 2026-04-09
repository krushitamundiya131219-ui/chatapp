Backend server for chat-app

Quick start

- Install dependencies: npm install
- Start dev server (auto-restart): npm run dev-server
- Start production server: npm run start-server

Server endpoints

- GET /chats/:chatId/messages  - returns message history for chatId

Socket.IO

- Connect to ws://localhost:4000 with query param userId (dev auth)
- Emit 'join' with chatId to join a room
- Emit 'realtime' with envelope { type: 'message', chatId, payload: { content } }

Frontend example

import { createSocketAdapter } from '../src/lib/realtime'
const adapter = createSocketAdapter('http://localhost:4000', { userId: 'alice' })
adapter.join('chat-1')
adapter.on((evt) => console.log('incoming', evt))
adapter.send({ type: 'message', chatId: 'chat-1', payload: { content: 'hi' } })
