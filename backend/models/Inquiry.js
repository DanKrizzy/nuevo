import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const INQUIRY_STATUS = ['new', 'read', 'responded', 'closed'];

const Inquiry = sequelize.define(
  'Inquiry',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    propertyId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    agentId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    name: { type: DataTypes.STRING(160), allowNull: false },
    email: { type: DataTypes.STRING(160), allowNull: false },
    phone: { type: DataTypes.STRING(30), allowNull: true },
    message: { type: DataTypes.TEXT, allowNull: false },
    type: {
      type: DataTypes.ENUM('inquiry', 'viewing', 'investment', 'contact'),
      allowNull: false,
      defaultValue: 'inquiry',
    },
    status: { type: DataTypes.ENUM(...INQUIRY_STATUS), allowNull: false, defaultValue: 'new' },
    source: { type: DataTypes.STRING(60), allowNull: true, defaultValue: 'website' },
  },
  { tableName: 'inquiries', indexes: [{ fields: ['agentId'] }, { fields: ['userId'] }, { fields: ['status'] }] }
);

export default Inquiry;
