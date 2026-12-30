import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function openDatabase(filename = process.env.DATABASE_PATH || './data/portfolio.db') {
  const isMemory = filename === ':memory:';

  if (!isMemory) {
    mkdirSync(dirname(filename), { recursive: true });
  }

  const db = new DatabaseSync(filename);

  if (!isMemory) {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new'
    );

    CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages (created_at);
  `);

  return db;
}

export function insertMessage(db, message) {
  const statement = db.prepare(`
    INSERT INTO messages (reference, name, email, subject, message, created_at, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  statement.run(
    message.reference,
    message.name,
    message.email,
    message.subject,
    message.message,
    message.createdAt,
    'new',
  );

  return message.reference;
}

export function countMessages(db) {
  const row = db.prepare('SELECT COUNT(*) AS count FROM messages').get();
  return Number(row.count);
}

export function listMessages(db, limit = 20) {
  const statement = db.prepare(`
    SELECT id, reference, name, email, subject, message, created_at, status
    FROM messages
    ORDER BY id DESC
    LIMIT ?
  `);

  return statement.all(limit);
}
