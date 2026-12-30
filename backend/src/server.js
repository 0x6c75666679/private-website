import { createApp } from './app.js';
import { openDatabase } from './db.js';

const port = Number(process.env.PORT) || 8787;
const databasePath = process.env.DATABASE_PATH || './data/portfolio.db';

const db = openDatabase(databasePath);
const app = createApp({ db });

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Portfolio API listening on http://0.0.0.0:${port}`);
  console.log(`Messages are stored in ${databasePath}`);
});

let shuttingDown = false;

function shutdown(signal) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.log(`${signal} received. Closing server.`);

  const forceExit = setTimeout(() => {
    console.error('Forced exit after shutdown timeout.');
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
