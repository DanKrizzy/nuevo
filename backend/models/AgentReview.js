import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const REVIEW_STATUS = ['pending', 'approved', 'rejected'];

const AgentReview = sequelize.define(
  'AgentReview',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    agentId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    propertyId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    rating: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false, validate: { min: 1, max: 5 } },
    title: { type: DataTypes.STRING(160), allowNull: true },
    body: { type: DataTypes.TEXT, allowNull: false },
    status: { type: DataTypes.ENUM(...REVIEW_STATUS), allowNull: false, defaultValue: 'pending' },
    verifiedInteraction: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    adminNote: { type: DataTypes.STRING(500), allowNull: true },
  },
  {
    tableName: 'agent_reviews',
    indexes: [
      { fields: ['agentId', 'status'] },
      { fields: ['userId'] },
      { unique: true, fields: ['agentId', 'userId'] },
    ],
  }
);

export default AgentReview;
