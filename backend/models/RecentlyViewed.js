import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const RecentlyViewed = sequelize.define(
  'RecentlyViewed',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    sessionId: { type: DataTypes.STRING(80), allowNull: true },
    propertyId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    viewedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'recently_viewed',
    indexes: [
      { fields: ['userId', 'propertyId'] },
      { fields: ['sessionId', 'propertyId'] },
      { fields: ['viewedAt'] },
    ],
  }
);

export default RecentlyViewed;
