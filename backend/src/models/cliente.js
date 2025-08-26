export default (sequelize, DataTypes) => {
  return sequelize.define("Cliente", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    nombre: { type: DataTypes.STRING, allowNull: false },
    dni: { type: DataTypes.STRING(15), allowNull: true },
    ruc: { type: DataTypes.STRING(15), allowNull: true },
    celular: { type: DataTypes.STRING(20), allowNull: true },
    correo: { type: DataTypes.STRING, allowNull: true },
    direccion: { type: DataTypes.STRING, allowNull: true }
  });
};