import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import env from './config/env.js';
import sequelize, { testConnection } from './config/database.js';
import './models/index.js';
import routes from './routes/index.js';
import * as seo from './controllers/seoController.js';
import { notFound, errorHandler } from './middleware/error.js';
import { imagesDir } from './middleware/upload.js';
import { Analytics } from "@vercel/analytics/next";

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

const allowedOrigins = env.clientUrl
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || !env.isProduction || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
if (!env.isProduction) app.use(morgan('dev'));

app.use(
  '/uploads/images',
  express.static(imagesDir, {
    maxAge: '7d',
    fallthrough: true,
    index: false,
  })
);

app.use('/api', routes);
app.get('/sitemap.xml', seo.sitemap);
app.get('/robots.txt', seo.robots);

app.use(notFound);
app.use(errorHandler);

const start = async () => {
  try {
    await testConnection();
    if (env.db.sync) {
      await sequelize.sync();
      console.log('✓ Models synced');
    }
   app.listen(env.port, '0.0.0.0', () => {
  console.log(`✓ Urugo API listening on http://localhost:${env.port}/api`);
    });
  } catch (error) {
    console.error('✗ Unable to start the API:', error.message);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`\n${signal} received. Closing server...`);
  await sequelize.close();
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => console.error('[unhandledRejection]', reason));

start();

export default app;
