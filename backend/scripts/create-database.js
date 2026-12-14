import mysql from 'mysql2/promise';
import env from '../config/env.js';

const run = async () => {
  try {
    const connection = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
    });
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${env.db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await connection.end();
    console.log(`✓ Database "${env.db.name}" is ready.`);
  } catch (error) {
    console.error('✗ Could not create database:', error.message);
    console.error('Make sure MySQL is running and the credentials in .env are correct.');
    process.exit(1);
  }
};

run();
