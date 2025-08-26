import { Router } from "express";
import {
  crearCategoria,
  listarCategorias,
  obtenerCategoria,
  actualizarCategoria,
  eliminarCategoria,
  listarMovimientosPorProducto

} from "../controllers/categoria.controller.js";

const router = Router();

// Categorías
router.post("/crear", crearCategoria);
router.get("/", listarCategorias);
router.put("/:id", actualizarCategoria);
router.delete("/:id", eliminarCategoria);
router.get("/:id", obtenerCategoria);
router.get("/movimientos/:producto_id", listarMovimientosPorProducto);



export default router;
