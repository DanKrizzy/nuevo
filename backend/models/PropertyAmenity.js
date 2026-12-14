import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const PropertyAmenity = sequelize.define(
  'PropertyAmenity',
  {
    propertyId: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
    amenityId: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true },
  },
  { tableName: 'property_amenities', timestamps: false }
);

export default PropertyAmenity;
