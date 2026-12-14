import { DataTypes } from 'sequelize';
import bcrypt from 'bcryptjs';
import sequelize from '../config/database.js';

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    firstName: { type: DataTypes.STRING(80), allowNull: false },
    lastName: { type: DataTypes.STRING(80), allowNull: false },
    email: { type: DataTypes.STRING(160), allowNull: false, unique: true, validate: { isEmail: true } },
    phone: { type: DataTypes.STRING(30), allowNull: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    role: {
      type: DataTypes.ENUM('buyer', 'owner', 'agent', 'admin'),
      allowNull: false,
      defaultValue: 'buyer',
    },
    agentStatus: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
      defaultValue: 'pending',
    },
    company: { type: DataTypes.STRING(160), allowNull: true },
    licenseNumber: { type: DataTypes.STRING(80), allowNull: true },
    bio: { type: DataTypes.TEXT, allowNull: true },
    avatarUrl: { type: DataTypes.STRING(500), allowNull: true },
    locale: { type: DataTypes.ENUM('en', 'rw', 'fr', 'sw'), allowNull: false, defaultValue: 'en' },
    notificationPreferences: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: { inApp: true, email: false, whatsapp: false, matching: true, priceChanges: true },
    },
    marketingConsent: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    privacyAcceptedAt: { type: DataTypes.DATE, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    deletedAt: { type: DataTypes.DATE, allowNull: true },
    lastLoginAt: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'users',
    defaultScope: { attributes: { exclude: ['passwordHash'] } },
    scopes: {
      withPassword: { attributes: { include: ['passwordHash'] } },
    },
    indexes: [{ fields: ['role'] }, { fields: ['agentStatus'] }],
  }
);

User.prototype.comparePassword = function comparePassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

User.prototype.toJSON = function toJSON() {
  const values = { ...this.get() };
  delete values.passwordHash;
  return values;
};

export default User;
