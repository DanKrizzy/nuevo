import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const toBool = (value, fallback = false) => {
  if (value === undefined || value === null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  siteUrl: (process.env.PUBLIC_SITE_URL || process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, ''),
  publicApiUrl: (process.env.PUBLIC_API_URL || 'http://localhost:5000').replace(/\/$/, ''),
  isProduction: process.env.NODE_ENV === 'production',
db: {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  name: process.env.DB_NAME || 'urugo',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  sync: toBool(process.env.DB_SYNC, false),
  ssl: toBool(process.env.DB_SSL, false),
},
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-only-insecure-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  upload: {
    dirName: process.env.UPLOAD_DIR || 'uploads',
    maxImageBytes: Number(process.env.MAX_IMAGE_MB || 8) * 1024 * 1024,
    maxDocumentBytes: Number(process.env.MAX_DOCUMENT_MB || 15) * 1024 * 1024,
  },
  email: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'Urugo <no-reply@urugo.rw>',
  },
  platformWhatsApp: process.env.PLATFORM_WHATSAPP || '',
  adminEmail: process.env.ADMIN_NOTIFICATION_EMAIL || '',
  assistant: {
    apiKey: process.env.AI_API_KEY || process.env.OPENAI_API_KEY || '',
    baseUrl: (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, ''),
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    maxTokens: Number(process.env.AI_MAX_TOKENS || 700),
    timeoutMs: Number(process.env.AI_TIMEOUT_MS || 30000),
  },
};

if (env.isProduction && env.jwt.secret === 'dev-only-insecure-secret-change-me') {
  throw new Error('JWT_SECRET must be configured in production.');
}

export default env;
