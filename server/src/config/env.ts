import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/aurelia_jewels?schema=public',
  JWT_SECRET: process.env.JWT_SECRET || 'aurelia_jwt_secret_key_change_in_production_2026',
  SESSION_SECRET: process.env.SESSION_SECRET || 'aurelia_session_secret_key_2026',
};
