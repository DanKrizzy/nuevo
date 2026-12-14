import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Amenity = sequelize.define(
  'Amenity',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    icon: { type: DataTypes.STRING(60), allowNull: true },
  },
  { tableName: 'amenities' }
);

export default Amenity;
