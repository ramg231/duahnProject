export default (sequelize, DataTypes) => {
  return sequelize.define("Contacto", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    redsocial: { type: DataTypes.STRING, allowNull: false },
    nombre: { type: DataTypes.STRING, allowNull: true },
    enlace: { type: DataTypes.STRING, allowNull: true },
  }, {
    tableName: "contactos",
    timestamps: false,
  });
};
