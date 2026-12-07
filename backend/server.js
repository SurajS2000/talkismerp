import { env } from './src/config/env.js';
import { closeDatabase, connectDatabase } from './src/config/db.js';
import app from './src/app.js';

let serverInstance;

async function startServer() {
  await connectDatabase();
  serverInstance = app.listen(env.port, () => {
    console.log(`Talkism ERP API server running at http://localhost:${env.port}`);
  });
}

async function shutdown(signal) {
  console.log(`\nReceived ${signal}. Closing server and database connections...`);
  if (serverInstance) {
    await new Promise((resolve) => serverInstance.close(resolve));
  }
  await closeDatabase();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((err) => {
  console.error('Failed to start Talkism ERP server:', err);
  process.exit(1);
});
