import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const PROPERTY_STATUS = ['draft', 'pending_review', 'published', 'archived'];
export const VERIFICATION_STATUS = ['pending', 'verified', 'rejected', 'additional_documents'];

const Property = sequelize.define(
  'Property',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING(200), allowNull: false },
    slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
    description: { type: DataTypes.TEXT, allowNull: false },
    listingType: { type: DataTypes.ENUM('sale', 'rent'), allowNull: false, defaultValue: 'sale' },
    price: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    pricePeriod: { type: DataTypes.ENUM('total', 'month', 'year'), allowNull: false, defaultValue: 'total' },
    currency: { type: DataTypes.STRING(8), allowNull: false, defaultValue: 'RWF' },
    categoryId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    locationId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    ownerId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    agentId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    address: { type: DataTypes.STRING(255), allowNull: true },
    neighborhood: { type: DataTypes.STRING(140), allowNull: true },
    latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
    longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
    bedrooms: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    bathrooms: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    sizeSqm: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    landSizeSqm: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    buildingSizeSqm: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    parkingSpaces: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true, defaultValue: 0 },
    floors: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    yearBuilt: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    furnished: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    contactPhone: { type: DataTypes.STRING(30), allowNull: true },
    videoUrl: { type: DataTypes.STRING(800), allowNull: true },
    tourUrl: { type: DataTypes.STRING(800), allowNull: true },
    floorPlanUrl: { type: DataTypes.STRING(800), allowNull: true },
    status: { type: DataTypes.ENUM(...PROPERTY_STATUS), allowNull: false, defaultValue: 'draft' },
    verificationStatus: {
      type: DataTypes.ENUM(...VERIFICATION_STATUS),
      allowNull: false,
      defaultValue: 'pending',
    },
    isFeatured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isLuxury: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isAffordable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isNewDevelopment: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    isDemo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    viewCount: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    publishedAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'properties',
    indexes: [
      { fields: ['status'] },
      { fields: ['listingType'] },
      { fields: ['categoryId'] },
      { fields: ['locationId'] },
      { fields: ['verificationStatus'] },
      { fields: ['isFeatured'] },
      { fields: ['isLuxury'] },
      { fields: ['isAffordable'] },
    ],
  }
);

export default Property;
