import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const SearchHistory = sequelize.define(
  'SearchHistory',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    sessionId: { type: DataTypes.STRING(80), allowNull: true },
    query: { type: DataTypes.STRING(600), allowNull: false },
    parsedFilters: { type: DataTypes.JSON, allowNull: false, defaultValue: {} },
    resultCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
  },
  {
    tableName: 'search_history',
    indexes: [{ fields: ['userId'] }, { fields: ['sessionId'] }, { fields: ['createdAt'] }],
  }
);

export default SearchHistory;
