import { listMessages, openDatabase } from './db.js';

const limitArg = process.argv.find((arg) => arg.startsWith('--limit='));
const requestedLimit = limitArg ? Number(limitArg.split('=')[1]) : 20;
const limit = Math.min(Math.max(Number.isFinite(requestedLimit) ? requestedLimit : 20, 1), 100);

const db = openDatabase();
const rows = listMessages(db, limit);
db.close();

if (rows.length === 0) {
  console.log('No messages yet.');
  process.exit(0);
}

console.log(`Showing the ${rows.length} most recent message${rows.length === 1 ? '' : 's'}:\n`);

for (const row of rows.reverse()) {
  console.log('────────────────────────────────────────────────────────');
  console.log(`Reference: ${row.reference}`);
  console.log(`Received:  ${row.created_at}`);
  console.log(`From:      ${row.name} <${row.email}>`);
  console.log(`Subject:   ${row.subject}`);
  console.log('Message:');
  console.log(row.message);
  console.log('');
}
