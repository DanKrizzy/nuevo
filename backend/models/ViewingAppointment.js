import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const APPOINTMENT_STATUS = ['pending', 'confirmed', 'declined', 'completed', 'cancelled'];

const ViewingAppointment = sequelize.define(
  'ViewingAppointment',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    propertyId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    agentId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    name: { type: DataTypes.STRING(160), allowNull: false },
    email: { type: DataTypes.STRING(160), allowNull: false },
    phone: { type: DataTypes.STRING(30), allowNull: true },
    preferredDate: { type: DataTypes.DATEONLY, allowNull: false },
    preferredTime: { type: DataTypes.STRING(20), allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.ENUM(...APPOINTMENT_STATUS), allowNull: false, defaultValue: 'pending' },
  },
  { tableName: 'viewing_appointments', indexes: [{ fields: ['propertyId'] }, { fields: ['agentId'] }] }
);

export default ViewingAppointment;
