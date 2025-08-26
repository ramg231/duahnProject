import ContactoModel from "../models/contacto.js";
export const Contacto = ContactoModel(sequelize, DataTypes);
import { sequelize } from "./config.js";
import { DataTypes } from "sequelize";

// Importar modelos
import UsuarioModel from "../models/usuario.js";
import RolModel from "../models/rol.js";
import PermisoModel from "../models/permiso.js";
import RolPermisoModel from "../models/rolpermiso.js";
import CategoriaModel from "../models/categoria.js";
import ProductoModel from "../models/producto.js";
import ProductoCategoriaModel from "../models/productoCategoria.js";
import ImagenProductoModel from "../models/imagenproducto.js";
import MovimientoStockModel from "../models/movimientoStock.js";
import VentaModel from "../models/venta.js";
import DetalleVentaModel from "../models/detalleventa.js";
import NumeroCarrito from "../models/numeroCarrito.js";
import ProductoVarianteModel from "../models/productoVariante.js";
import PedidoCabModel from "../models/pedido_cab.js";
import PedidoDetModel from "../models/pedido_det.js";

// Inicializar modelos
export const Usuario = UsuarioModel(sequelize, DataTypes);
export const Rol = RolModel(sequelize, DataTypes);
export const Permiso = PermisoModel(sequelize, DataTypes);
export const RolPermiso = RolPermisoModel(sequelize, DataTypes);
export const Categoria = CategoriaModel(sequelize, DataTypes);
export const Producto = ProductoModel(sequelize, DataTypes);
export const ProductoCategoria = ProductoCategoriaModel(sequelize, DataTypes);
export const ImagenProducto = ImagenProductoModel(sequelize, DataTypes);
export const MovimientoStock = MovimientoStockModel(sequelize, DataTypes);
export const Venta = VentaModel(sequelize, DataTypes);
export const DetalleVenta = DetalleVentaModel(sequelize, DataTypes);
export const NumeroCarritoModel = NumeroCarrito(sequelize, DataTypes);
export const ProductoVariante = ProductoVarianteModel(sequelize, DataTypes);
export const PedidoCab = PedidoCabModel(sequelize, DataTypes);
export const PedidoDet = PedidoDetModel(sequelize, DataTypes);

// RELACIONES

Rol.hasMany(Usuario, { foreignKey: "rol_id" });
Usuario.belongsTo(Rol, { foreignKey: "rol_id" });

Rol.belongsToMany(Permiso, {
  through: RolPermiso,
  foreignKey: "rol_id",
});
Permiso.belongsToMany(Rol, {
  through: RolPermiso,
  foreignKey: "permiso_id",
});

Producto.belongsToMany(Categoria, {
  through: ProductoCategoria,
  foreignKey: "producto_id",
  otherKey: "categoria_id"
});
Categoria.belongsToMany(Producto, {
  through: ProductoCategoria,
  foreignKey: "categoria_id",
  otherKey: "producto_id"
});

// Relación para poder incluir Categoria en ProductoCategoria
ProductoCategoria.belongsTo(Categoria, { foreignKey: "categoria_id", as: "Categoria" });

Producto.hasMany(ImagenProducto, { foreignKey: "producto_id", as: "imagenes" });
ImagenProducto.belongsTo(Producto, { foreignKey: "producto_id" });

Producto.hasMany(MovimientoStock, { foreignKey: "producto_id" });
MovimientoStock.belongsTo(Producto, { foreignKey: "producto_id" });

Usuario.hasMany(MovimientoStock, { foreignKey: "usuario_id" });
MovimientoStock.belongsTo(Usuario, { foreignKey: "usuario_id" });

Usuario.hasMany(Venta, { foreignKey: "usuario_id" });
Venta.belongsTo(Usuario, { foreignKey: "usuario_id" });

Venta.hasMany(DetalleVenta, { foreignKey: "venta_id", as: "detalles" });
DetalleVenta.belongsTo(Venta, { foreignKey: "venta_id" });

Producto.hasMany(ProductoVariante, { foreignKey: "producto_id", as: "variantes" });
ProductoVariante.belongsTo(Producto, { foreignKey: "producto_id" });

ProductoVariante.hasMany(MovimientoStock, { foreignKey: "producto_variante_id", as: "movimientos" });
MovimientoStock.belongsTo(ProductoVariante, { foreignKey: "producto_variante_id" });

// Relación entre PedidoCab y PedidoDet
PedidoCab.hasMany(PedidoDet, { foreignKey: "pedido_id", as: "detalles" });
PedidoDet.belongsTo(PedidoCab, { foreignKey: "pedido_id" });
PedidoDet.belongsTo(Producto, { foreignKey: "producto_id", as: "Producto" });
Producto.hasMany(PedidoDet, { foreignKey: "producto_id" });

export const db = {
  sequelize,
 
};

// Función para sincronizar los modelos
export const syncModels = async () => {
  try {
    await sequelize.sync({ alter: true }); // Cambia a { force: true } si quieres borrar todo
    console.log("🟢 Modelos sincronizados correctamente.");
  } catch (error) {
    console.error("🔴 Error al sincronizar modelos:", error);
  }
};

