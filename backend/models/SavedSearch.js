import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const SavedSearch = sequelize.define(
  'SavedSearch',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    name: { type: DataTypes.STRING(160), allowNull: false },
    query: { type: DataTypes.JSON, allowNull: false, defaultValue: {} },
    notificationsEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { tableName: 'saved_searches', indexes: [{ fields: ['userId'] }] }
);

export default SavedSearch;
