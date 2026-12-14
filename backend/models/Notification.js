import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Notification = sequelize.define(
  'Notification',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    title: { type: DataTypes.STRING(180), allowNull: false },
    body: { type: DataTypes.TEXT, allowNull: true },
    type: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'info' },
    link: { type: DataTypes.STRING(400), allowNull: true },
    isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { tableName: 'notifications', indexes: [{ fields: ['userId'] }] }
);

export default Notification;
