import app from './app.js';
import { ENV } from './config/env.js';
import { prisma } from './lib/prisma.js';

const PORT = ENV.PORT;

const server = app.listen(PORT, () => {
  console.log(`
  ======================================================
  ✨ AURELIA JEWELS REST API SERVER RUNNING ✨
  - URL: http://localhost:${PORT}/api/v1/health
  - Environment: ${ENV.NODE_ENV}
  - Frontend CORS: ${ENV.FRONTEND_URL}
  ======================================================
  `);
});

// Graceful Shutdown Handlers (SIGTERM / SIGINT)
const gracefulShutdown = async (signal: string) => {
  console.log(`\nReceived ${signal}. Starting graceful shutdown of Aurelia Jewels API server...`);
  server.close(async () => {
    console.log('HTTP server closed. Disconnecting PostgreSQL Prisma Client...');
    await prisma.$disconnect();
    console.log('Prisma Client disconnected. Shutdown complete.');
    process.exit(0);
  });

  // Force shutdown if connections do not close in 10s
  setTimeout(() => {
    console.error('Forced shutdown after 10s timeout.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
