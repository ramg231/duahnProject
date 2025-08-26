export default (sequelize, DataTypes) => {
  return sequelize.define("PedidoDet", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    pedido_id: { type: DataTypes.INTEGER, allowNull: false },
    producto_id: { type: DataTypes.INTEGER, allowNull: false },
    producto_variante_id: { type: DataTypes.INTEGER, allowNull: true }, // ID de la variante seleccionada
    nombre_producto: { type: DataTypes.STRING, allowNull: false },
    cantidad: { type: DataTypes.INTEGER, allowNull: false },
    precio_unitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    subtotal: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
 
  }, {
    tableName: "pedidos_det",
    timestamps: false,
  });
};