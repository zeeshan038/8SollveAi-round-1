'use strict';

require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    dialect: process.env.DB_DIALECT || 'mysql',
    logging: false,
  }
);

async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log('MySQL connected successfully');

   const doSync = String(process.env.SYNC_DB || '').toLowerCase() === 'true';
    const doAlter = String(process.env.SYNC_ALTER || '').toLowerCase() === 'true';
    if (doSync) {
      await sequelize.sync({ alter: !!doAlter });
      console.log(`Sequelize models synchronized${doAlter ? ' with alter' : ''}`);
    }
  } catch (err) {
    console.error('MySQL connection error:', err.message);
    process.exit(1);
  }
}

module.exports = { sequelize, connectDB };
