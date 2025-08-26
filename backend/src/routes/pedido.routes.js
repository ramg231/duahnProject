import { Router } from "express";
import {
  crearPedido,
  listarPedidosCab,
  obtenerPedidoDetalle,
  confirmarPedido,

  anularPedido
} from "../controllers/pedido.controller.js";

const router = Router();

router.post("/", crearPedido);
//router.get("/", listarPedidos);
router.get("/cab",listarPedidosCab)
router.get("/det/:id", obtenerPedidoDetalle);
router.put("/:id/confirmar", confirmarPedido);

router.put("/:id/anular", anularPedido);

export default router;