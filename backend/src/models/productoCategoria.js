export default (sequelize, DataTypes) => {
  return sequelize.define("ProductoCategoria", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    producto_id: { type: DataTypes.INTEGER, allowNull: false },
    categoria_id: { type: DataTypes.INTEGER, allowNull: false }
  });
};
