import express from "express";
import { subirImagenesProducto, eliminarImagen,buscarProductosPorId,buscarIdProductoPorNombre,
    setImagenPrincipal
} from '../controllers/imagenProducto.controller.js';
import upload from '../middlewares/upload.js';
const router = express.Router();
router.post('/productos/:id', upload.array('imagenes', 10), subirImagenesProducto);
//router.get('/productos/:producto_id', obtenerImagenesPorProducto);
router.delete('/imgdelete/:id', eliminarImagen);    
router.get("/buscarv/:id", buscarProductosPorId);
router.get("/buscar", buscarIdProductoPorNombre);
router.put('/setprincipal/:id', setImagenPrincipal);


export default router;
