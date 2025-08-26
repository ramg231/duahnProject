export default (sequelize, DataTypes) => {
  return sequelize.define("ProductoVariante", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    producto_id: { type: DataTypes.INTEGER, allowNull: false },
    atributos: { type: DataTypes.JSONB, allowNull: true }, // Ej: { color: "Rojo", aroma: "Floral", tamano: "100ml" }
    stock: { type: DataTypes.INTEGER, defaultValue: 0 }
  });
};