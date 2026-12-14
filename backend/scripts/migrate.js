import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import '../models/index.js';

const queryInterface = sequelize.getQueryInterface();

const ensureColumn = async (table, column, definition) => {
  const columns = await queryInterface.describeTable(table);
  if (columns[column]) return false;
  await queryInterface.addColumn(table, column, definition);
  console.log(`Added ${table}.${column}`);
  return true;
};

const run = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to MySQL');

    await sequelize.sync();
    console.log('Missing tables created');

    const userColumns = {
      locale: {
        type: DataTypes.ENUM('en', 'rw', 'fr', 'sw'),
        allowNull: false,
        defaultValue: 'en',
      },
      notificationPreferences: { type: DataTypes.JSON, allowNull: true },
      marketingConsent: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      privacyAcceptedAt: { type: DataTypes.DATE, allowNull: true },
      deletedAt: { type: DataTypes.DATE, allowNull: true },
    };

    for (const [column, definition] of Object.entries(userColumns)) {
      await ensureColumn('users', column, definition);
    }

    const propertyColumns = {
      videoUrl: { type: DataTypes.STRING(800), allowNull: true },
      tourUrl: { type: DataTypes.STRING(800), allowNull: true },
      floorPlanUrl: { type: DataTypes.STRING(800), allowNull: true },
      isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    };

    for (const [column, definition] of Object.entries(propertyColumns)) {
      await ensureColumn('properties', column, definition);
    }

    await sequelize.query(
      "UPDATE users SET notificationPreferences = JSON_OBJECT('inApp', true, 'email', false, 'whatsapp', false, 'matching', true, 'priceChanges', true, 'newListings', true, 'agentReplies', true) WHERE notificationPreferences IS NULL"
    );

    console.log('Migration complete. Existing data preserved.');
    await sequelize.close();
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
    await sequelize.close();
  }
};

run();
