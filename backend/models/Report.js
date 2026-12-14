import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const REPORT_TARGETS = ['listing', 'user', 'review'];
export const REPORT_STATUS = ['open', 'reviewing', 'resolved', 'dismissed'];

const Report = sequelize.define(
  'Report',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    reporterId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    targetType: { type: DataTypes.ENUM(...REPORT_TARGETS), allowNull: false },
    targetId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    reason: { type: DataTypes.STRING(120), allowNull: false },
    details: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.ENUM(...REPORT_STATUS), allowNull: false, defaultValue: 'open' },
    adminNote: { type: DataTypes.STRING(500), allowNull: true },
    resolvedById: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    resolvedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'reports',
    indexes: [
      { fields: ['status', 'createdAt'] },
      { fields: ['targetType', 'targetId'] },
      { fields: ['reporterId'] },
    ],
  }
);

export default Report;
