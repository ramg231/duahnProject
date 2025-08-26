import { Router } from 'express';
import {
  crearProducto,
  listarProductos,
   buscarProductosPorCategoriaYNombre,
  actualizarProducto,
  eliminarProducto,
  obtenerProductoPorId,
  cambiarEstadoProducto,
  añadirStock,
  obtenerProductos,
  reporteStockExcel,listarVariantes,
  reporteVentasExcel
} from '../controllers/productos.controller.js';
import upload from '../middlewares/upload.js';

const router = Router();
router.get('/catalogo', obtenerProductos); // Obtener todos los productos
router.post('/crear',  upload.array('imagenes', 10),crearProducto);       
router.get('/xid/:id', obtenerProductoPorId);               // Crear producto
router.get('/', listarProductos);                 // Listar todos
              // Listar todos
router.get('/buscar', buscarProductosPorCategoriaYNombre);              // Obtener por ID
router.put('/:id', actualizarProducto);           // Actualizar por ID
router.delete('/:id', eliminarProducto);          // Eliminar por ID
 // Ruta para activar/desactivar producto
router.patch('/:id/activo', cambiarEstadoProducto);
router.post('/stock/:id', añadirStock);
// En tu archivo de rutas de productos
router.get("/reporte-stock", reporteStockExcel);
router.get("/reporte-ventas", reporteVentasExcel);
router.get("/variante/:producto_id", listarVariantes);
export default router;