const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");

const Tenant = sequelize.define(
  "Tenant",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
  },
  {
    tableName: "tenants",
    timestamps: true,
    indexes: [
      { unique: true, fields: ["name"] },
      { fields: ["createdAt"] },
    ],
  }
);

module.exports = Tenant;
