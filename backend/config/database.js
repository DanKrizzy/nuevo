
import { Sequelize } from 'sequelize';
import env from './env.js';

const sequelize = new Sequelize(env.db.name, env.db.user, env.db.password, {
  host: env.db.host,
  port: env.db.port,
  dialect: 'mysql',
  logging: false,

  dialectOptions: env.db.ssl
    ? {
        ssl: {
          minVersion: 'TLSv1.2',
          rejectUnauthorized: true,
        },
      }
    : {},

  define: {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
  },

  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

export const testConnection = async () => {
  await sequelize.authenticate();
  console.log('✓ MySQL/TiDB connection established');
};

export default sequelize;
