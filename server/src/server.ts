import app from './app.js';
import { ENV } from './config/env.js';

const PORT = ENV.PORT;

app.listen(PORT, () => {
  console.log(`
  ======================================================
  ✨ AURELIA JEWELS REST API SERVER RUNNING ✨
  - URL: http://localhost:${PORT}/api/v1/health
  - Environment: ${ENV.NODE_ENV}
  - Frontend CORS: ${ENV.FRONTEND_URL}
  ======================================================
  `);
});
