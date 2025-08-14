const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const Tenant = require("./tenants");

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    tenantId: { type: DataTypes.INTEGER, allowNull: false },
    fullName: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM("SuperAdmin", "Admin", "Manager", "User"),
      defaultValue: "User",
    },
    refreshToken: { type: DataTypes.STRING, allowNull: true },
  },
  {
    tableName: "users",
    timestamps: true,
    indexes: [
      { unique: true, fields: ["tenantId", "email"] },
      { fields: ["tenantId"] },
      { fields: ["role"] },
      { fields: ["createdAt"] },
      { fields: ["refreshToken"] },
    ],
  }
);

// Associations
Tenant.hasMany(User, { foreignKey: "tenantId", onDelete: "CASCADE" });
User.belongsTo(Tenant, { foreignKey: "tenantId" });

module.exports = User;
