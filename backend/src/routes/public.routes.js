import express from "express";
import { obtenerProductos, obtenerProductoPorId,eliminarContacto, crearContacto, 
    obtenerContactos, crearNumeroCarrito, listarNumeroCarrito, editarNumeroCarrito } from '../controllers/public.controller.js';
 const router = express.Router();
 

router.get("/catalogo", obtenerProductos);
router.get("/obt/:id", obtenerProductoPorId);
router.post("/contacto", crearContacto);
router.get("/contactos", obtenerContactos);
router.delete("/contacto/:id", eliminarContacto);
router.post("/numero-carrito", crearNumeroCarrito);
router.get("/numero-carrito", listarNumeroCarrito);
router.put("/numero-carrito/:id", editarNumeroCarrito);

export default router;
