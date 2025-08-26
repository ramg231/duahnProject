import { Categoria, ProductoCategoria, Producto ,MovimientoStock ,ProductoVariante} from "../database/syncModels.js";

// Crear categoría
export const crearCategoria = async (req, res) => {
  try {
    const { nombre } = req.body;
    const nombreMayus = nombre ? nombre.toUpperCase() : '';

    // Verificar si ya existe una categoría con ese nombre
    const existe = await Categoria.findOne({ where: { nombre: nombreMayus } });
    if (existe) {
      return res.status(400).json({
        ok: false,
        message: "Ya existe una categoría con ese nombre",
      });
    }

    const categoria = await Categoria.create({ nombre: nombreMayus });

    res.status(201).json({
      ok: true,
      message: "Categoría creada con éxito",
    });
  } catch (error) {
    console.error("Error al crear categoría:", error);
    res.status(500).json({ message: "Error al crear categoría", error: error.message });
  }
};

// Listar todas las categorías
export const listarCategorias = async (req, res) => {
  try {
    const categorias = await Categoria.findAll({ attributes: ['id', 'nombre'] });

    res.json({
      ok: true,
      message: "Categorías obtenidas correctamente",
      categorias,
    });
  } catch (error) {
    console.error("Error al listar categorías:", error);
    res.status(500).json({ message: "Error al listar categorías", error: error.message });
  }
};

// Obtener una categoría por ID
export const obtenerCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const categoria = await Categoria.findByPk(id);

    if (!categoria) {
      return res.status(404).json({ message: "Categoría no encontrada" });
    }

    res.json(categoria);
  } catch (error) {
    console.error("Error al obtener categoría:", error);
    res.status(500).json({ message: "Error al obtener categoría", error: error.message });
  }
};

// Actualizar categoría
export const actualizarCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const categoria = await Categoria.findByPk(id);

    if (!categoria) {
      return res.status(404).json({ message: "Categoría no encontrada" });
    }

    await categoria.update(req.body);

    res.json({
      message: "Categoría actualizada correctamente",
      categoria,
    });
  } catch (error) {
    console.error("Error al actualizar categoría:", error);
    res.status(500).json({ message: "Error al actualizar categoría", error: error.message });
  }
};

// Eliminar categoría

export const eliminarCategoria = async (req, res) => {
  try {
    const { id } = req.params;
    const categoria = await Categoria.findByPk(id);

    if (!categoria) {
      return res.status(404).json({ message: "Categoría no encontrada" });
    }

    // Verificar si la categoría está asociada a algún producto (muchos a muchos)
    const existeEnProductoCategoria = await ProductoCategoria.findOne({
      where: { categoria_id: id }
    });

    // Verificar si la categoría está asociada como catinterna en algún producto
    const existeEnProducto = await Producto.findOne({
      where: { catinterna: id }
    });

    if (existeEnProductoCategoria || existeEnProducto) {
      return res.status(400).json({
        message: "No se puede eliminar la categoría porque está asociada a uno o más productos."
      });
    }

    await categoria.destroy();

    res.json({ message: "Categoría eliminada correctamente" });
  } catch (error) {
    console.error("Error al eliminar categoría:", error);
    res.status(500).json({ message: "Error al eliminar categoría", error: error.message });
  }
};


export const listarMovimientosPorProducto = async (req, res) => {
  try {
    const { producto_id } = req.params;

    if (!producto_id) {
      return res.status(400).json({ message: "Debe enviar producto_id" });
    }

    // Buscar el producto para obtener codinterno y nombre
    const producto = await Producto.findByPk(producto_id, {
      attributes: ["codinterno", "nombre"]
    });
    if (!producto) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    // Buscar movimientos (de producto y de todas sus variantes)
    const movimientos = await MovimientoStock.findAll({
      where: { producto_id },
      order: [["fecha", "DESC"]],
      attributes: ["fecha", "cantidad", "producto_variante_id"]
    });

    // Opcional: obtener los nombres de las variantes si existen
    const varianteIds = movimientos
      .filter(m => m.producto_variante_id)
      .map(m => m.producto_variante_id);

    let variantesMap = {};
    if (varianteIds.length > 0) {
      const variantes = await ProductoVariante.findAll({
        where: { id: varianteIds },
        attributes: ["id", "atributos"]
      });
      variantesMap = Object.fromEntries(
        variantes.map(v => {
          let atributo = "";
          if (v.atributos && typeof v.atributos === "object") {
            const keys = Object.keys(v.atributos);
            if (keys.length > 0) {
              atributo = `${keys[0]}: ${v.atributos[keys[0]]}`;
            }
          }
          return [v.id, atributo];
        })
      );
    }

    const resultado = movimientos.map(mov => ({
      codinterno: producto.codinterno,
      nombre: producto.nombre,
      variante: mov.producto_variante_id ? variantesMap[mov.producto_variante_id] : null,
      fecha: mov.fecha,
      cantidad: mov.cantidad
    }));

    res.json({ ok: true, movimientos: resultado });
  } catch (error) {
    console.error("Error al listar movimientos de stock:", error);
    res.status(500).json({ message: "Error al listar movimientos de stock", error: error.message });
  }
};