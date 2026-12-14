import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const NeighborhoodCache = sequelize.define(
  'NeighborhoodCache',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    cacheKey: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
    longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
    radiusM: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    payload: { type: DataTypes.JSON, allowNull: false },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
  },
  { tableName: 'neighborhood_cache', indexes: [{ fields: ['expiresAt'] }] }
);

export default NeighborhoodCache;
