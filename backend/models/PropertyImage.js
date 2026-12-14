import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const PropertyImage = sequelize.define(
  'PropertyImage',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    propertyId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    url: { type: DataTypes.STRING(900), allowNull: false },
    caption: { type: DataTypes.STRING(200), allowNull: true },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    isCover: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { tableName: 'property_images', indexes: [{ fields: ['propertyId'] }] }
);

export default PropertyImage;
