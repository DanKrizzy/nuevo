import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const PropertyDocument = sequelize.define(
  'PropertyDocument',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    propertyId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    verificationRequestId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    uploadedById: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    type: {
      type: DataTypes.ENUM('land_title', 'ownership', 'agent_id', 'other'),
      allowNull: false,
      defaultValue: 'other',
    },
    title: { type: DataTypes.STRING(160), allowNull: false },
    filePath: { type: DataTypes.STRING(500), allowNull: false },
    mimeType: { type: DataTypes.STRING(120), allowNull: true },
    sizeBytes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    isPublic: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { tableName: 'property_documents', indexes: [{ fields: ['propertyId'] }] }
);

export default PropertyDocument;
