
// src/controllers/imagenProducto.controller.js
import { ImagenProducto, Producto } from "../database/syncModels.js";
import cloudinary from "../helpers/cloudinary.js";
import { Op } from "sequelize";
// Subir imagen (asumiendo que ya subiste a Cloudinary)
export const agregarImagen = async (req, res) => {
  try {
    const { producto_id, url, public_id, orden } = req.body;

    // Verifica si existe el producto
    const producto = await Producto.findByPk(producto_id);
    if (!producto) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    const imagen = await ImagenProducto.create({
      producto_id,
      url,
      public_id,
      orden,
    });

    res.status(201).json({
      message: "Imagen agregada correctamente",
      imagen,
    });
  } catch (error) {
    console.error("Error al agregar imagen:", error);
    res.status(500).json({ message: "Error al agregar imagen", error: error.message });
  }
};

// Obtener imágenes por producto
export const obtenerImagenesPorProducto = async (req, res) => {
  try {
    const { producto_id } = req.params;

    const imagenes = await ImagenProducto.findAll({
      where: { producto_id },
      order: [["orden", "ASC"]],
    });

    res.json(imagenes);
  } catch (error) {
    console.error("Error al obtener imágenes:", error);
    res.status(500).json({ message: "Error al obtener imágenes", error: error.message });
  }
};

 

export const subirImagenesProducto = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No se subieron imágenes" });
    }

    // Verifica si existe el producto
    const producto = await Producto.findByPk(id);
    if (!producto) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    // Consultar cuántas imágenes ya tiene el producto
    const cantidadActual = await ImagenProducto.count({
      where: { producto_id: id },
    });

    // Agregar imágenes con orden correcto y campo principal (si lo envía el frontend)
    const imagenes = req.files.map((file, index) => ({
      producto_id: id,
      url: file.path,
      public_id: file.filename,
      orden: cantidadActual + index + 1,
      principal: file.principal === true || file.principal === 'true' ? true : false
    }));

    const registros = await ImagenProducto.bulkCreate(imagenes);

    res.status(201).json({
      ok: true,
      message: "Imágenes subidas correctamente",
      imagenes: registros,
    });
  } catch (error) {
    console.error("Error al subir imágenes:", error);
    res.status(500).json({ message: "Error al subir imágenes", error: error.message });
  }
};


export const eliminarImagen = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar imagen en la BD
    const imagen = await ImagenProducto.findByPk(id);

    if (!imagen) {
      return res.status(404).json({ message: "Imagen no encontrada" });
    }

    // Eliminar de Cloudinary
    await cloudinary.uploader.destroy(imagen.public_id);

    // Eliminar de la base de datos
    await imagen.destroy();

    res.json({ message: "Imagen eliminada correctamente" });

  } catch (error) {
    console.error("Error al eliminar imagen:", error);
    res.status(500).json({ message: "Error al eliminar imagen", error: error.message });
  }
};

export const buscarProductosPorId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Falta el id del producto" });
    }

    const producto = await Producto.findByPk(id, {
      attributes: ["id", "nombre"],
      include: [
        {
          model: ImagenProducto,
          as: "imagenes",
        },
      ],
      order: [[{ model: ImagenProducto, as: "imagenes" }, "orden", "ASC"]],
    });

    if (!producto) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    // Filtrar createdAt y updatedAt de las imágenes
    const productoJson = producto.toJSON();
    if (productoJson.imagenes) {
      productoJson.imagenes = productoJson.imagenes.map(img => {
        const { createdAt, updatedAt, ...rest } = img;
        return rest;
      });
    }
    res.json(productoJson);
  } catch (error) {
    console.error("Error al buscar productos:", error);
    res.status(500).json({ message: "Error al buscar productos", error: error.message });
  }
};

// Buscar id de producto por nombre (no exacto, insensible a mayúsculas/minúsculas)
export const buscarIdProductoPorNombre = async (req, res) => {
  try {
    const { nombre } = req.query;
    console.log("Buscar id de producto por nombre:", nombre);
    if (!nombre) {
      return res.status(400).json({ message: "Falta el parámetro 'nombre'" });
    }
    const productos = await Producto.findAll({
      where: {
        nombre: { [Op.iLike]: `%${nombre}%` }
      },
      attributes: ["id", "nombre"],
      order: [["nombre", "ASC"]],
      limit: 10
    });
    res.json(productos);
  } catch (error) {
    console.error("Error al buscar id de producto por nombre:", error);
    res.status(500).json({ message: "Error al buscar id de producto por nombre", error: error.message });
  }
};

// Establecer una imagen como principal para un producto
export const setImagenPrincipal = async (req, res) => {
  try {
    const { id } = req.params; // id de la imagen
    // Buscar la imagen
    const imagen = await ImagenProducto.findByPk(id);
    if (!imagen) {
      return res.status(404).json({ message: "Imagen no encontrada" });
    }
    // Desmarcar principal en todas las imágenes del producto
    await ImagenProducto.update(
      { principal: false },
      { where: { producto_id: imagen.producto_id } }
    );
    // Marcar esta imagen como principal
    imagen.principal = true;
    await imagen.save();
    res.json({ message: "Imagen principal actualizada", imagen });
  } catch (error) {
    console.error("Error al establecer imagen principal:", error);
    res.status(500).json({ message: "Error al establecer imagen principal", error: error.message });
  }
};

