import sqlite3 from 'sqlite3'
import { open } from 'sqlite'
import path from 'path'
import { fileURLToPath } from 'url'
import { hashPassword } from './auth.js'
import { config } from './config.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export async function openDb() {
  const db = await open({
    filename: path.join(__dirname, 'data.sqlite'),
    driver: sqlite3.Database
  })

  // Create tables with IF NOT EXISTS to avoid errors
  await db.exec(`
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      avatar TEXT,
      avatar_color TEXT,
      bio TEXT,
      status TEXT DEFAULT 'Online',
      is_active INTEGER DEFAULT 1,
      last_login INTEGER,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      updated_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    -- Refresh tokens table
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Chats table
    CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY,
      name TEXT,
      type TEXT DEFAULT 'dm',
      avatar_color TEXT,
      created_by TEXT,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    -- Chat participants table
    CREATE TABLE IF NOT EXISTS chat_participants (
      chat_id TEXT,
      user_id TEXT,
      joined_at INTEGER DEFAULT (strftime('%s', 'now')),
      PRIMARY KEY (chat_id, user_id),
      FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Messages table
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      chat_id TEXT,
      sender_id TEXT,
      content TEXT,
      type TEXT DEFAULT 'text',
      file_name TEXT,
      file_size TEXT,
      file_url TEXT,
      sent_at INTEGER DEFAULT (strftime('%s', 'now') * 1000),
      delivered INTEGER DEFAULT 0,
      read INTEGER DEFAULT 0,
      edited INTEGER DEFAULT 0,
      deleted INTEGER DEFAULT 0,
      FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE,
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- User typing table
    CREATE TABLE IF NOT EXISTS user_typing (
      chat_id TEXT,
      user_id TEXT,
      started_at INTEGER DEFAULT (strftime('%s', 'now')),
      PRIMARY KEY (chat_id, user_id)
    );

    -- User sessions table
    CREATE TABLE IF NOT EXISTS user_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      socket_id TEXT,
      last_activity INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `)

  // Create indexes for better performance
  await db.exec(`
    CREATE INDEX IF NOT EXISTS idx_messages_chat_id ON messages(chat_id);
    CREATE INDEX IF NOT EXISTS idx_messages_sent_at ON messages(sent_at);
    CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
    CREATE INDEX IF NOT EXISTS idx_chat_participants_user_id ON chat_participants(user_id);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
    CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
  `)

  // Check if we have any users
  const userCount = await db.get('SELECT COUNT(*) as count FROM users')
  
  if (userCount.count === 0) {
    console.log('📝 Creating demo users with hashed passwords...')
    
    // Hash passwords for demo users
    const adminPasswordHash = await hashPassword(config.adminPassword || 'Admin@123456')
    const userPasswordHash = await hashPassword('Password@123')
    
    // Insert demo users
    await db.run(`
      INSERT INTO users (id, name, email, password_hash, role, avatar, avatar_color, bio) VALUES
      ('admin1', 'Administrator', '${config.adminEmail || 'admin@chatapp.com'}', '${adminPasswordHash}', 'admin', '👑', '#FF6584', 'System Administrator'),
      ('user1', 'Krush Patel', 'krush@example.com', '${userPasswordHash}', 'admin', 'KP', '#6C63FF', 'Building cool stuff 🚀'),
      ('user2', 'Priya Sharma', 'priya@example.com', '${userPasswordHash}', 'user', 'PS', '#FF6584', 'Designer & Developer'),
      ('user3', 'Rahul Verma', 'rahul@example.com', '${userPasswordHash}', 'moderator', 'RV', '#22C55E', 'Tech Enthusiast'),
      ('user4', 'Ananya Patel', 'ananya@example.com', '${userPasswordHash}', 'user', 'AP', '#F59E0B', 'Student'),
      ('user5', 'Yash Mehta', 'yash@example.com', '${userPasswordHash}', 'user', 'YM', '#8B5CF6', 'Gamer');
    `)

    // Create demo chats
    await db.run(`
      INSERT INTO chats (id, name, type, avatar_color, created_by) VALUES
      ('chat1', NULL, 'dm', '#6C63FF', 'user1'),
      ('chat2', NULL, 'dm', '#FF6584', 'user1'),
      ('chat3', 'CS Class 2025', 'group', '#22C55E', 'user1'),
      ('chat4', NULL, 'dm', '#F59E0B', 'user1'),
      ('chat5', 'Dev Team', 'group', '#06B6D4', 'user1'),
      ('chat6', NULL, 'dm', '#8B5CF6', 'user1');
    `)

    // Add chat participants
    await db.run(`
      INSERT INTO chat_participants (chat_id, user_id) VALUES
      ('chat1', 'user1'), ('chat1', 'user2'),
      ('chat2', 'user1'), ('chat2', 'user3'),
      ('chat3', 'user1'), ('chat3', 'user2'), ('chat3', 'user3'), ('chat3', 'user4'),
      ('chat4', 'user1'), ('chat4', 'user4'),
      ('chat5', 'user1'), ('chat5', 'user3'), ('chat5', 'user5'),
      ('chat6', 'user1'), ('chat6', 'user5');
    `)
    
    console.log('✅ Demo users created successfully!')
    console.log('📧 Demo logins:')
    console.log('   Admin:    krush@example.com / Password@123')
    console.log('   User:     priya@example.com / Password@123')
    console.log('   Moderator: rahul@example.com / Password@123')
  }

  return db
}