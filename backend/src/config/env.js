import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'test-jwt-secret-key-do-not-use-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
};
