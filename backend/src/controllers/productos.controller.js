// src/controllers/producto.controller.js
import { Producto,  ProductoCategoria,MovimientoStock ,ProductoVariante,ImagenProducto,PedidoCab, PedidoDet } from "../database/syncModels.js";
import { Op } from "sequelize";
import ExcelJS from "exceljs";
import cloudinary from 'cloudinary';
 // Función para generar el siguiente código interno
const generarCodigoInterno = async () => {
  // Busca el último código interno existente
  const ultimoProducto = await Producto.findOne({
    order: [['codinterno', 'DESC']],
    attributes: ['codinterno'],
    where: {
      codinterno: { [Op.ne]: null }
    }
  });

  let siguienteCodigo = '0000001';
  if (ultimoProducto && ultimoProducto.codinterno) {
    // Convierte el código a número y suma 1
    const ultimoNumero = parseInt(ultimoProducto.codinterno, 10);
    if (!isNaN(ultimoNumero)) {
      siguienteCodigo = String(ultimoNumero + 1).padStart(7, '0');
    }
  }
  return siguienteCodigo;
};



/*
// Crear producto
export const crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock, oferta, tags, categorias, color, usuario_id, catinterna } = req.body;
    const nombreMayus = nombre ? nombre.toUpperCase() : '';
    const descripcionMayus = descripcion ? descripcion.toUpperCase() : '';
    const safeStock = stock === '' ? null : stock;
    const safePrecio = precio === '' ? null : precio;
    const safeOferta = oferta === '' ? null : oferta;
    const safeTags = Array.isArray(tags) ? tags : (typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : []);
    const safeColor = Array.isArray(color) ? color : (typeof color === 'string' ? color.split(',').map(c => c.trim()) : []);

    // Generar codinterno si no se envía
    let  codigoInterno = await generarCodigoInterno();
   

    // Crear producto
    const producto = await Producto.create({
      nombre: nombreMayus,
      descripcion: descripcionMayus,
      precio: safePrecio,
      stock: safeStock,
      oferta: safeOferta,
      tags: safeTags,
      color: safeColor,
      catinterna: catinterna || null,
      codinterno: codigoInterno
    });

    // Registrar movimiento de stock inicial si hay stock
    if (safeStock && !isNaN(safeStock) && Number(safeStock) > 0) {
      await MovimientoStock.create({
        producto_id: producto.id,
        cantidad: Number(safeStock),
        usuario_id: usuario_id || null,
        fecha: new Date()
      });
    }

    // Associar categorías si se envían
    if (categorias && Array.isArray(categorias)) {
      const categoriaIds = categorias.map(Number);
      await Promise.all(
        categoriaIds.map(categoria_id =>
          ProductoCategoria.create({ producto_id: producto.id, categoria_id })
        )
      );
    }

    res.status(201).json({
      ok: true,
      message: "Producto creado correctamente",
      producto_id: producto.id,
      codinterno: producto.codinterno
    });
  } catch (error) {
    console.error("Error al crear producto:", error);
    res.status(500).json({ message: "Error al crear producto", error: error.message });
  }
};
*/
export const crearProducto = async (req, res) => {
  try {
    const { nombre, descripcion, precio, oferta, tags, categorias, usuario_id, catinterna, codinterno, variantes, stock,preciocomp } = req.body;
 
    const nombreMayus = nombre ? nombre.toUpperCase() : '';
    const descripcionMayus = descripcion ? descripcion.toUpperCase() : '';
    const safePrecio = precio === '' ? null : precio;
    const safeOferta = oferta === '' ? null : oferta;
    const safeTags = Array.isArray(tags) ? tags : (typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : []);

    // Generar codinterno si no se envía
    let codigoInterno = codinterno;
    if (!codigoInterno) {
      codigoInterno = await generarCodigoInterno();
    }

    // Parsear variantes y categorias si llegan como string
    let variantesParsed = variantes;
    if (typeof variantes === 'string') {
      try {
        variantesParsed = JSON.parse(variantes);
      } catch (e) {
        variantesParsed = [];
      }
    }

    let categoriasParsed = categorias;
    if (typeof categorias === 'string') {
      // Si es tipo "1,2", conviértelo en array de números
      if (categorias.includes(',')) {
        categoriasParsed = categorias.split(',').map(id => Number(id.trim())).filter(id => !isNaN(id) && id > 0);
      } else {
        // Si es solo un id, conviértelo en array
        categoriasParsed = categorias ? [Number(categorias)] : [];
      }
    }

    // Si no hay variantes, usar el stock recibido; si hay variantes, stock = 0
    const stockProducto = (Array.isArray(variantesParsed) && variantesParsed.length > 0) ? 0 : (stock || 0);

    // Crear producto
    const producto = await Producto.create({
      nombre: nombreMayus,
      descripcion: descripcionMayus,
      precio: safePrecio,
      oferta: safeOferta,
      tags: safeTags,
      preciocomp: preciocomp || 0,
      catinterna: catinterna || null,
      codinterno: codigoInterno,
      stock: stockProducto
    });

    // Registrar movimiento de stock inicial para producto sin variantes
    if ((!variantesParsed || variantesParsed.length === 0) && stockProducto > 0) {
      await MovimientoStock.create({
        producto_id: producto.id,
        cantidad: Number(stockProducto),
        usuario_id: usuario_id || null,
        fecha: new Date()
      });
    }

    // Crear variantes si se envían
    let variantesCreadas = [];
    if (Array.isArray(variantesParsed) && variantesParsed.length > 0) {
      variantesCreadas = await Promise.all(
        variantesParsed.map(async v => {
          const variante = await ProductoVariante.create({
            producto_id: producto.id,
            atributos: v.atributos,
            stock: v.stock || 0
          });
          // Registrar movimiento de stock inicial para cada variante
          if (v.stock && Number(v.stock) > 0) {
            await MovimientoStock.create({
              producto_id: producto.id,
              producto_variante_id: variante.id,
              cantidad: Number(v.stock),
              usuario_id: usuario_id || null,
              fecha: new Date()
            });
          }
          return variante;
        })
      );
    }

    // Associar categorías si se envían
    if (Array.isArray(categoriasParsed) && categoriasParsed.length > 0) {
      await Promise.all(
        categoriasParsed.map(categoria_id =>
          ProductoCategoria.create({ producto_id: producto.id, categoria_id })
        )
      );
    }

    // Cargar imágenes si se envían archivos
    let imagenesCreadas = [];
    if (req.files && req.files.length > 0) {
      // Consultar cuántas imágenes ya tiene el producto (debería ser 0 recién creado)
      const cantidadActual = await ImagenProducto.count({
        where: { producto_id: producto.id },
      });

      const imagenes = req.files.map((file, index) => {
        const principalKey = `principal_${index}`;
        const principal = req.body[principalKey] === 'true';
        console.log(`file index: ${index}, principalKey: ${principalKey}, valor: ${req.body[principalKey]}, resultado: ${principal}`);
        return {
          producto_id: producto.id,
          url: file.path,
          public_id: file.filename,
          orden: cantidadActual + index + 1,
          principal
        };
      });

      imagenesCreadas = await ImagenProducto.bulkCreate(imagenes);
    }

    res.status(201).json({
      ok: true,
      message: "Producto creado correctamente",
      
    });
  } catch (error) {
    console.error("Error al crear producto:", error);
    res.status(500).json({ message: "Error al crear producto", error: error.message });
  }
};
// Listar todos los productos
export const listarProductos = async (req, res) => {
  try {
    const productos = await Producto.findAll({
      attributes: ["id", "nombre", "descripcion", "precio", "oferta", "tags", "activo", "stock", "createdAt","preciocomp"],
      order: [["id", "ASC"]],
      include: [{
        association: "imagenes",
        attributes: ["url", "principal"],
        where: { principal: true },
        required: false
      }]
    });

    // Obtener variantes de todos los productos
    const variantes = await ProductoVariante.findAll({
      attributes: ["producto_id", "stock"]
    });

    // Sumar stock de variantes por producto_id
    const stockPorProducto = {};
    variantes.forEach(v => {
      stockPorProducto[v.producto_id] = (stockPorProducto[v.producto_id] || 0) + (v.stock || 0);
    });

    // Formatear respuesta
    const resultado = productos.map(producto => {
      const stockVariante = stockPorProducto[producto.id];
      return {
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        preciocomp: producto.preciocomp,
        stock: stockVariante !== undefined && stockVariante > 0
          ? stockVariante
          : producto.stock,
        activo: producto.activo,
        imagen_principal: producto.imagenes?.[0]?.url || null
      };
    });

    res.json({
      ok: true,
      productos: resultado,
    });
  } catch (error) {
    console.error("Error al listar productos:", error);
    res.status(500).json({ message: "Error al listar productos", error: error.message });
  }
};

// Obtener producto por nombre
export const buscarProductosPorCategoriaYNombre = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ message: "Falta el parámetro de búsqueda" });
    }

    const productos = await Producto.findAll({
      where: {
        nombre: {
          [Op.like]: `%${q}%`,
        },
        ...(req.query.tags ? { tags: { [Op.overlap]: Array.isArray(req.query.tags) ? req.query.tags : req.query.tags.split(',').map(t => t.trim()) } } : {})
      },
      attributes: ["id", "nombre", "oferta", "tags", "createdAt"],
    });

    res.json(productos);
  } catch (error) {
    console.error("Error al buscar productos:", error);
    res.status(500).json({ message: "Error al buscar productos", error: error.message });
  }
};

// Actualizar producto
export const actualizarProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const { variantes, ...rest } = req.body;

    const producto = await Producto.findByPk(id);
    if (!producto) return res.status(404).json({ message: "Producto no encontrado" });

    // Convertir nombre y descripcion a mayúsculas si existen
    const updateData = { ...rest };
    if (updateData.nombre) updateData.nombre = updateData.nombre.toUpperCase();
    if (updateData.descripcion) updateData.descripcion = updateData.descripcion.toUpperCase();
    if (updateData.stock === '') updateData.stock = null;
    if (updateData.precio === '') updateData.precio = null;
    if (updateData.oferta === '') updateData.oferta = null;
    if (updateData.tags) updateData.tags = Array.isArray(updateData.tags) ? updateData.tags : updateData.tags.split(',').map(t => t.trim());
    if (updateData.preciocomp === '') updateData.preciocomp = null;

    await producto.update(updateData);

    // Editar variantes si se envían
    let variantesEditadas = [];
    if (Array.isArray(variantes)) {
      for (const v of variantes) {
        if (v.id) {
          // Editar variante existente
          const variante = await ProductoVariante.findByPk(v.id);
          if (variante) {
            await variante.update({
              atributos: v.atributos,
              stock: v.stock
            });
            variantesEditadas.push(variante);
          }
        } else {
          // Crear nueva variante si no tiene id
          const nuevaVariante = await ProductoVariante.create({
            producto_id: producto.id,
            atributos: v.atributos,
            stock: v.stock || 0
          });
          variantesEditadas.push(nuevaVariante);
        }
      }
    }

    // Actualizar categorías si se envían
    let categorias = [];
    console.log(req.body.categorias); 
    if (req.body.categorias && Array.isArray(req.body.categorias)) {
      await ProductoCategoria.destroy({ where: { producto_id: producto.id } });
      const categoriaIds = req.body.categorias.map(Number);
      await Promise.all(
        categoriaIds.map(categoria_id =>
          ProductoCategoria.create({ producto_id: producto.id, categoria_id })
        )
      );
      const productoCategorias = await ProductoCategoria.findAll({
        where: { producto_id: producto.id },
        include: [{ association: "Categoria", attributes: ["id", "nombre"] }]
      });
      categorias = productoCategorias.map(pc => pc.Categoria ? { id: pc.Categoria.id, nombre: pc.Categoria.nombre } : null).filter(Boolean);
    } else {
      const productoCategorias = await ProductoCategoria.findAll({
        where: { producto_id: producto.id },
        include: [{ association: "Categoria", attributes: ["id", "nombre"] }]
      });
      categorias = productoCategorias.map(pc => pc.Categoria ? { id: pc.Categoria.id, nombre: pc.Categoria.nombre } : null).filter(Boolean);
    }

    res.json({
      message: "Producto actualizado correctamente",
      producto_id: producto.id,
      variantes: variantesEditadas,
      categorias
    });
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    res.status(500).json({ message: "Error al actualizar producto", error: error.message });
  }
};

// Eliminar producto
export const eliminarProducto = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Buscar el producto con imágenes
    const producto = await Producto.findByPk(id, {
      include: [{
        association: "imagenes",
        attributes: ["id", "public_id"]
      }]
    });
    if (!producto) return res.status(404).json({ message: "Producto no encontrado" });

    // 2. Eliminar imágenes de Cloudinary y BD
    if (producto.imagenes && producto.imagenes.length > 0) {
      for (const img of producto.imagenes) {
        if (img.public_id) {
          try {
            await cloudinary.v2.uploader.destroy(img.public_id);
          } catch (err) {
            console.error(`Error eliminando imagen Cloudinary: ${img.public_id}`, err.message);
          }
        }
        await img.destroy();
      }
    }

    // 3. Eliminar variantes y sus movimientos de stock
    const variantes = await ProductoVariante.findAll({ where: { producto_id: id } });
    for (const variante of variantes) {
      await MovimientoStock.destroy({ where: { producto_variante_id: variante.id } });
      await variante.destroy();
    }

    // 4. Eliminar movimientos de stock del producto (sin variante)
    await MovimientoStock.destroy({ where: { producto_id: id, producto_variante_id: null } });

    // 5. Eliminar asociaciones de categorías
    await ProductoCategoria.destroy({ where: { producto_id: id } });

    // 6. Eliminar el producto
    await producto.destroy();

    res.json({ message: "Producto y todas sus relaciones eliminados correctamente" });
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    res.status(500).json({ message: "Error al eliminar producto", error: error.message });
  }
};


// Obtener producto por id
export const obtenerProductoPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const producto = await Producto.findByPk(id, {
      attributes: [
        "id",
        "nombre",
        "descripcion",
        "precio",
        "stock",
        "oferta",
        "tags",
        "createdAt",
        "preciocomp",
        "catinterna",
        "codinterno"
      ],
      include: [{
        association: "imagenes",
        attributes: ["url", "principal"],
        where: { principal: true },
        required: false
      }]
    });

    if (!producto) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    // Obtener categorías usando ProductoCategoria
    const productoCategorias = await ProductoCategoria.findAll({
      where: { producto_id: producto.id },
      include: [{ association: "Categoria", attributes: ["id", "nombre"] }]
    });
    const categorias = productoCategorias.map(pc => pc.Categoria ? { id: pc.Categoria.id, nombre: pc.Categoria.nombre } : null).filter(Boolean);

    // Obtener el nombre de la categoría interna si existe
    let nombreCatinterna = null;
    if (producto.catinterna) {
      const categoriaInterna = categorias.find(cat => cat.id === producto.catinterna);
      nombreCatinterna = categoriaInterna ? categoriaInterna.nombre : null;
    }

    // Obtener variantes del producto
    const variantes = await ProductoVariante.findAll({
      where: { producto_id: producto.id },
      attributes: ["id", "atributos", "stock"]
    });

    const resultado = {
      id: producto.id,
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      stock: producto.stock,
      oferta: producto.oferta,
      tags: producto.tags,
      preciocomp: producto.preciocomp,
      catinterna: producto.catinterna,
      nombre_catinterna: nombreCatinterna,
      codinterno: producto.codinterno,
      createdAt: producto.createdAt,
      categorias,
      variantes, // <-- añadido
      imagen_principal: producto.imagenes?.[0]?.url || null
    };

    res.json(resultado);
  } catch (error) {
    console.error("Error al obtener producto por id:", error);
    res.status(500).json({ message: "Error al obtener producto por id", error: error.message });
  }
};
// Cambiar estado activo/inactivo de un producto
export const cambiarEstadoProducto = async (req, res) => {
  try {
    const { id } = req.params;
    const { activo } = req.body;

    if (typeof activo !== "boolean") {
      return res.status(400).json({ message: "El campo 'activo' debe ser booleano." });
    }

    const producto = await Producto.findByPk(id);
    if (!producto) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    producto.activo = activo;
    await producto.save();

    res.json({
      ok: true,
      message: `Producto ${activo ? "activado" : "desactivado"} correctamente`,
      producto_id: producto.id,
      activo: producto.activo
    });
  } catch (error) {
    console.error("Error al cambiar estado del producto:", error);
    res.status(500).json({ message: "Error al cambiar estado del producto", error: error.message });
  }
};

// Añadir stock a un producto y registrar el movimiento
export const añadirStock = async (req, res) => {
  try {
    const { id } = req.params; // id del producto
    const { cantidad, usuario_id, variante_id } = req.body; // variante_id opcional

    if (!cantidad || isNaN(cantidad)) {
      return res.status(400).json({ message: "La cantidad es obligatoria y debe ser un número." });
    }

    if (variante_id) {
      // Añadir stock a la variante
      const variante = await ProductoVariante.findByPk(variante_id);
      if (!variante) {
        return res.status(404).json({ message: "Variante no encontrada" });
      }
      variante.stock = (variante.stock || 0) + Number(cantidad);
      await variante.save();

      // Registrar el movimiento
      await MovimientoStock.create({
        producto_id: variante.producto_id,
        producto_variante_id: variante.id,
        cantidad: Number(cantidad),
        usuario_id: usuario_id || null,
        fecha: new Date()
      });

      return res.json({
        ok: true,
        message: "Stock añadido correctamente a la variante",
      });
    } else {
      // Añadir stock al producto principal
      const producto = await Producto.findByPk(id);
      if (!producto) {
        return res.status(404).json({ message: "Producto no encontrado" });
      }
      producto.stock = (producto.stock || 0) + Number(cantidad);
      await producto.save();

      // Registrar el movimiento
      await MovimientoStock.create({
        producto_id: producto.id,
        cantidad: Number(cantidad),
        usuario_id: usuario_id || null,
        fecha: new Date()
      });

      return res.json({
        ok: true,
        message: "Stock añadido correctamente al producto",
      });
    }
  } catch (error) {
    console.error("Error al añadir stock:", error);
    res.status(500).json({ message: "Error al añadir stock", error: error.message });
  }
};

export const obtenerProductos = async (req, res) => {
  try {
    let {
      q = "",
      tags,
      offset = 0,
      limit = 20
    } = req.query;

    offset = parseInt(offset);
    limit = parseInt(limit);

    // Procesar tags
    let tagsArray = [];
    if (tags) {
      if (Array.isArray(tags)) {
        tagsArray = tags;
      } else if (typeof tags === "string") {
        tagsArray = tags.split(",").map(t => t.trim());
      }
    }

    // Filtros
    const where = {
      nombre: { [Op.iLike]: `%${q}%` },
      activo: true
    };

    if (tagsArray.length > 0) {
      where.tags = { [Op.overlap]: tagsArray };
    }

    // Solo paginación y campos necesarios, sin ordenamiento especial
    const { count, rows: productos } = await Producto.findAndCountAll({
      where,
      offset,
      limit,
      attributes: ["id", "nombre", "precio", "oferta", "stock"],
      distinct: true
    });

    // Solo variantes de los productos de la página actual
    const productoIds = productos.map(p => p.id);
    const variantes = await ProductoVariante.findAll({
      attributes: ["id", "producto_id", "atributos", "stock"],
      where: { producto_id: productoIds }
    });

    // Agrupar variantes por producto_id
    const variantesPorProducto = {};
    variantes.forEach(v => {
      if (!variantesPorProducto[v.producto_id]) variantesPorProducto[v.producto_id] = [];
      variantesPorProducto[v.producto_id].push({
        id: v.id,
        atributos: v.atributos,
        stock: v.stock
      });
    });

    // Solo id, nombre, precio/oferta y variantes
    const resultado = productos.map((producto) => ({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.oferta && Number(producto.oferta) > 0 ? producto.oferta : producto.precio,
      variantes: variantesPorProducto[producto.id] || [],
      stock: variantesPorProducto[producto.id] ? undefined : producto.stock,
    }));

    res.json({
      productos: resultado,
      total: count
    });
  } catch (error) {
    console.error("Error al obtener productos:", error);
    res.status(500).json({
      message: "Error al obtener productos",
      error: error.message,
    });
  }
};
export const reporteStockExcel = async (req, res) => {
  try {
    // Obtener productos y variantes
    const productos = await Producto.findAll({
      attributes: ["id", "codinterno", "nombre", "precio", "oferta", "stock"],
      order: [["nombre", "ASC"]]
    });
    const variantes = await ProductoVariante.findAll({
      attributes: ["id", "producto_id", "atributos", "stock"]
    });

    // Agrupar variantes por producto_id
    const variantesPorProducto = {};
    variantes.forEach(v => {
      if (!variantesPorProducto[v.producto_id]) variantesPorProducto[v.producto_id] = [];
      variantesPorProducto[v.producto_id].push({
        id: v.id,
        atributos: v.atributos,
        stock: v.stock
      });
    });

    // Crear workbook y hoja
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Stock");

    // Encabezados
    worksheet.columns = [
      { header: "Cod. Interno", key: "codinterno", width: 15 },
      { header: "Nombre", key: "nombre", width: 30 },
      { header: "Precio", key: "precio", width: 12 },
      { header: "Oferta", key: "oferta", width: 12 },
      { header: "Stock Total", key: "stock_total", width: 14 },
      { header: "Atributos", key: "atributos", width: 30 },
      { header: "Stock", key: "stock_variante", width: 14 }
    ];

    // Llenar filas
    for (const producto of productos) {
      const variantes = variantesPorProducto[producto.id] || [];
      if (variantes.length > 0) {
        for (const v of variantes) {
          // Formatear atributos como texto legible, no JSON
          let atributosStr = "";
          if (v.atributos && typeof v.atributos === "object") {
            atributosStr = Object.entries(v.atributos)
              .map(([key, value]) => `${key}: ${value}`)
              .join(", ");
          } else if (typeof v.atributos === "string") {
            atributosStr = v.atributos;
          }

          worksheet.addRow({
            codinterno: producto.codinterno,
            nombre: producto.nombre,
            precio: producto.precio,
            oferta: producto.oferta,
            stock_total: variantes.reduce((sum, v) => sum + (v.stock || 0), 0),
            variante_id: v.id,
            atributos: atributosStr,
            stock_variante: v.stock
          });
        }
      } else {
        worksheet.addRow({
          codinterno: producto.codinterno,
          nombre: producto.nombre,
          precio: producto.precio,
          oferta: producto.oferta,
          stock_total: producto.stock,
          variante_id: "",
          atributos: "",
          stock_variante: ""
        });
      }
    }

    // Enviar archivo Excel
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=reporte_stock.xlsx"
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Error al generar reporte de stock en Excel:", error);
    res.status(500).json({ message: "Error al generar reporte de stock en Excel", error: error.message });
  }
};


export const listarVariantes = async (req, res) => {
  try {
    const { producto_id } = req.params;

    const variantes = await ProductoVariante.findAll({
      where: { producto_id },
      attributes: ["id", "atributos"]
    });

    const resultado = variantes.map(v => {
      let atributo = "";
      if (v.atributos && typeof v.atributos === "object") {
        const keys = Object.keys(v.atributos);
        if (keys.length > 0) {
          atributo = `${keys[0]}: ${v.atributos[keys[0]]}`;
        }
      }
      return {
        id: v.id,
        atributo
      };
    });

    res.json({ ok: true, variantes: resultado });
  } catch (error) {
    console.error("Error al listar variantes:", error);
    res.status(500).json({ message: "Error al listar variantes", error: error.message });
  }
};

export const reporteVentasExcel = async (req, res) => {
  try {
    // Obtener solo pedidos confirmados y sus detalles
    const pedidos = await PedidoCab.findAll({
      where: { estado: "confirmado" },
      include: [{
        model: PedidoDet,
        as: "detalles",
        include: [{ model: Producto, as: "Producto", attributes: ["nombre", "codinterno", "precio", "preciocomp"] }]
      }],
      order: [["fecha", "DESC"]]
    });

    // Crear workbook y hoja
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Ventas");

    worksheet.columns = [
      { header: "N° Pedido", key: "pedido_id", width: 12 },
      { header: "Fecha y Hora", key: "fecha_hora", width: 22 },
      { header: "Cliente", key: "cliente", width: 25 },
      { header: "Producto", key: "producto", width: 30 },
      { header: "Cod. Interno", key: "codinterno", width: 15 },
      { header: "Cantidad", key: "cantidad", width: 10 },
      { header: "Precio Venta", key: "precio_venta", width: 15 },
      { header: "Precio Compra", key: "precio_compra", width: 15 },
      { header: "Utilidad Unidad", key: "utilidad_unidad", width: 15 },
      { header: "Utilidad Total", key: "utilidad_total", width: 15 }
    ];

    // Llenar filas
    pedidos.forEach(pedido => {
      if (pedido.detalles && Array.isArray(pedido.detalles)) {
        pedido.detalles.forEach(det => {
          const producto = det.Producto;
          const precioVenta = Number(det.precio_unitario);
          const precioCompra = producto ? Number(producto.preciocomp) : 0;
          const utilidadUnidad = precioVenta - precioCompra;
          const utilidadTotal = utilidadUnidad * det.cantidad;

          worksheet.addRow({
            pedido_id: pedido.id,
            fecha_hora: pedido.fecha ? new Date(pedido.fecha).toLocaleString() : "",
            cliente: pedido.nombre_cliente,
            producto: producto ? producto.nombre : det.nombre_producto,
            codinterno: producto ? producto.codinterno : "",
            cantidad: det.cantidad,
            precio_venta: precioVenta,
            precio_compra: precioCompra,
            utilidad_unidad: utilidadUnidad,
            utilidad_total: utilidadTotal
          });
        });
      }
    });

    // Enviar archivo Excel
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=reporte_ventas.xlsx"
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Error al generar reporte de ventas en Excel:", error);
    res.status(500).json({ message: "Error al generar reporte de ventas en Excel", error: error.message });
  }
};