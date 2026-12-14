import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const SubscriptionPlan = sequelize.define(
  'SubscriptionPlan',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    code: { type: DataTypes.STRING(60), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    audience: { type: DataTypes.ENUM('agent', 'agency', 'investor'), allowNull: false, defaultValue: 'agent' },
    priceRwf: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    interval: { type: DataTypes.ENUM('month', 'year'), allowNull: false, defaultValue: 'month' },
    features: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  },
  { tableName: 'subscription_plans', indexes: [{ fields: ['isActive', 'sortOrder'] }] }
);

export default SubscriptionPlan;
