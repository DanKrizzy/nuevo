import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

export const SUBSCRIPTION_STATUS = ['trialing', 'active', 'past_due', 'canceled', 'waitlisted'];

const AgentSubscription = sequelize.define(
  'AgentSubscription',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    planId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    status: { type: DataTypes.ENUM(...SUBSCRIPTION_STATUS), allowNull: false, defaultValue: 'waitlisted' },
    startsAt: { type: DataTypes.DATE, allowNull: true },
    endsAt: { type: DataTypes.DATE, allowNull: true },
    provider: { type: DataTypes.STRING(60), allowNull: true },
    providerRef: { type: DataTypes.STRING(160), allowNull: true },
    note: { type: DataTypes.STRING(500), allowNull: true },
  },
  {
    tableName: 'agent_subscriptions',
    indexes: [{ fields: ['userId'] }, { fields: ['planId', 'status'] }],
  }
);

export default AgentSubscription;
