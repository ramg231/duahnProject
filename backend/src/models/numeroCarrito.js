export default (sequelize, DataTypes) => {
  return sequelize.define("NumeroCarrito", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
   numero: { type: DataTypes.STRING, allowNull: true },
    
  });
};