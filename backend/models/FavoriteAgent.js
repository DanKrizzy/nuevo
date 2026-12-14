import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const FavoriteAgent = sequelize.define(
  'FavoriteAgent',
  {
    id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    agentId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  },
  {
    tableName: 'favorite_agents',
    indexes: [{ unique: true, fields: ['userId', 'agentId'] }, { fields: ['agentId'] }],
  }
);

export default FavoriteAgent;
