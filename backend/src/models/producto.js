export default (sequelize, DataTypes) => {
  return sequelize.define("Producto", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    nombre: { type: DataTypes.STRING, allowNull: false },
    descripcion: { type: DataTypes.TEXT },
    precio: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    stock: { type: DataTypes.INTEGER, defaultValue: 0 },
    oferta: { type: DataTypes.DECIMAL(10, 2), allowNull: true }, // precio de oferta
    color: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: true }, // colores del producto
    tags: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: true }, // etiquetas como goku, sonic, etc
    activo: { type: DataTypes.BOOLEAN, defaultValue: true }, // producto activo/desactivado
    catinterna: { type: DataTypes.INTEGER, allowNull: true }, // solo una categoría interna (id numérico)
    codinterno: { type: DataTypes.STRING, allowNull: true }, // código interno
    createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    preciocomp: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  });
};
