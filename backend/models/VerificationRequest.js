import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const VERIFICATION_DECISIONS = ['verified', 'rejected', 'additional_documents'];

const VerificationRequest = sequelize.define(
  'VerificationRequest',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    propertyId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    submittedById: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    reviewerId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    status: {
      type: DataTypes.ENUM('pending', 'verified', 'rejected', 'additional_documents'),
      allowNull: false,
      defaultValue: 'pending',
    },
    notes: { type: DataTypes.TEXT, allowNull: true },
    decisionNotes: { type: DataTypes.TEXT, allowNull: true },
    reviewedAt: { type: DataTypes.DATE, allowNull: true },
  },
  { tableName: 'verification_requests', indexes: [{ fields: ['propertyId'] }, { fields: ['status'] }] }
);

export default VerificationRequest;
