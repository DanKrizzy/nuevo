import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const PropertyPriceHistory = sequelize.define(
  'PropertyPriceHistory',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    propertyId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    oldPrice: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    newPrice: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    changedById: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
  },
  {
    tableName: 'property_price_history',
    indexes: [{ fields: ['propertyId', 'createdAt'] }],
  }
);

export default PropertyPriceHistory;
