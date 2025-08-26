export default (sequelize, DataTypes) => {
  return sequelize.define("PedidoCab", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    nombre_cliente: { type: DataTypes.STRING, allowNull: false },
    direccion: { type: DataTypes.STRING, allowNull: true },
    celular: { type: DataTypes.STRING, allowNull: true },
    correo: { type: DataTypes.STRING, allowNull: true },
    dni: { type: DataTypes.STRING(15), allowNull: true },
    ruc: { type: DataTypes.STRING(15), allowNull: true },
    tpentrega: { type: DataTypes.STRING(25), allowNull: true },
    total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    plataforma: { type: DataTypes.STRING, allowNull: true }, // <-- Nueva columna
    estado: {
      type: DataTypes.ENUM("pendiente", "confirmado", "anulado"),
      allowNull: false,
      defaultValue: "pendiente"
    },
    fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  }, {
    tableName: "pedidos_cab",
    timestamps: false,
  });
};