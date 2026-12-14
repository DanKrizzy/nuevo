import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const PROMOTION_TYPES = ['featured', 'promoted', 'homepage'];
export const PROMOTION_STATUS = ['draft', 'scheduled', 'active', 'expired', 'canceled'];

const PropertyPromotion = sequelize.define(
  'PropertyPromotion',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    propertyId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    type: { type: DataTypes.ENUM(...PROMOTION_TYPES), allowNull: false, defaultValue: 'promoted' },
    status: { type: DataTypes.ENUM(...PROMOTION_STATUS), allowNull: false, defaultValue: 'draft' },
    amountRwf: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    startsAt: { type: DataTypes.DATE, allowNull: true },
    endsAt: { type: DataTypes.DATE, allowNull: true },
    createdById: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    provider: { type: DataTypes.STRING(60), allowNull: true },
    providerRef: { type: DataTypes.STRING(160), allowNull: true },
  },
  {
    tableName: 'property_promotions',
    indexes: [{ fields: ['status', 'startsAt', 'endsAt'] }, { fields: ['propertyId'] }],
  }
);

export default PropertyPromotion;
