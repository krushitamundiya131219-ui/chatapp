Backend integration notes

This project currently uses a frontend-only realtime adapter located at `src/lib/realtime.js`.

Goals when adding a backend:

- Provide a Socket.IO (or WebSocket) server that proxies realtime events between clients and persists messages.
- Maintain the same client-side API: the adapter exposes send(payload), on(fn), off(fn), close().
- Use a single event envelope with fields: { type, payload, senderId, clientId, sentAt }

Suggested server behavior (Socket.IO):

- When a client connects, authenticate and assign `senderId` (user id).
- Listen for a `realtime` event with payload { type, payload } and re-broadcast to other connected clients.
- Implement rooms per chatId for efficiency: `io.to(chatId).emit('realtime', envelope)`
- Persist messages to a database (e.g., SQLite/Postgres) and expose an API to fetch history.
- Emit delivery/read receipts: when a client opens a chat, send a `read` event with { chatId, messageId, readerId }.

Client-side changes (minimal):

- Replace createChannel() with createSocketAdapter(url) exported from `src/lib/realtime.js`.
- Ensure emitted messages include `chatId` and `senderId` (current user id).
- Handle server-sent events: message, typing, read, presence.

Example socket adapter stub (to replace the one in `realtime.js`):

import { io } from 'socket.io-client'

export function createSocketAdapter(url, opts) {
  const socket = io(url, opts)
  const listeners = new Set()

  socket.on('realtime', (data) => listeners.forEach(fn => fn(data)))

  return {
    send(payload) { socket.emit('realtime', payload) },
    on(fn) { listeners.add(fn) },
    off(fn) { listeners.delete(fn) },
    close() { socket.disconnect() }
  }
}

Running a local dev server (example using Node):

- server/index.js should create an http server and attach socket.io
- Use nodemon for auto-restart during development

Security & scaling notes:

- Add authentication (JWT or session) to ensure only authorized clients can emit/receive messages.
- For scale, use a message broker (Redis) for socket.io adapter to share events across multiple server instances.

If you'd like, I can scaffold a minimal Socket.IO server and wire the frontend to it next.