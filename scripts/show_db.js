import sqlite3 from 'sqlite3'
import { open } from 'sqlite'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function main() {
  try {
    const dbPath = path.join(__dirname, '..', 'server', 'data.sqlite')
    const db = await open({ filename: dbPath, driver: sqlite3.Database })

    const tables = await db.all("SELECT name, type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY name")
    const msgCountRow = await db.get('SELECT COUNT(*) as c FROM messages')
    const lastMessages = await db.all('SELECT id, chatId, senderId, content, sentAt FROM messages ORDER BY sentAt DESC LIMIT 10')

    console.log('\n== DB Path ==')
    console.log(dbPath)
    console.log('\n== Tables ==')
    console.log(tables)
    console.log('\n== Message count ==')
    console.log(msgCountRow)
    console.log('\n== Last messages (up to 10) ==')
    console.log(lastMessages)

    await db.close()
  } catch (err) {
    console.error('Error reading DB:', err)
    process.exit(1)
  }
}

main()
