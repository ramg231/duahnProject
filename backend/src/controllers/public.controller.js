
 import { Op  } from "sequelize";
import { Producto, ImagenProducto, Categoria ,Contacto,NumeroCarritoModel,ProductoVariante} from "../database/syncModels.js";



// Obtener producto por id, incluyendo todas las imágenes
export const obtenerProductoPorId = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: "Falta el id del producto" });
    }
    const producto = await Producto.findOne({
      where: { id, activo: true },
      include: [
        {
          model: Categoria,
          as: "Categoria",
          attributes: ["nombre"],
          through: { attributes: [] }
        },
        {
          model: ImagenProducto,
          as: "imagenes",
          attributes: ["url", "principal", "orden"],
          order: [["orden", "ASC"]],
        }
      ]
    });
    if (!producto) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }
    const prod = producto.toJSON();

    // Obtener variantes del producto
    const variantes = await ProductoVariante.findAll({
      where: { producto_id: prod.id },
      attributes: ["id", "atributos", "stock"]
    });

    const resultado = {
      id: prod.id,
      nombre: prod.nombre,
      descripcion: prod.descripcion,
      precio: prod.precio,
      stock: variantes.length > 0 ? undefined : prod.stock, // Solo si no hay variantes
      destacado: prod.destacado,
      oferta: prod.oferta,
      tags: prod.tags,
      variantes, // <-- aquí se agregan las variantes
      categoria: prod.Categoria ? prod.Categoria.map(c => c.nombre) : [],
      imagenes: prod.imagenes || [],
    };
    res.json(resultado);
  } catch (error) {
    console.error("Error al obtener producto por id:", error);
    res.status(500).json({ message: "Error al obtener producto por id", error: error.message });
  }
};


export const obtenerProductos = async (req, res) => {
  try {
    let {
      categoria = "all",
      q = "",
      tags,
      offset = 0,
      limit = 20,
      orden = ""
    } = req.query;

    offset = parseInt(offset);
    limit = parseInt(limit);

    // Procesar categorías
    let categoriaIds = [];
    if (categoria !== "all") {
      if (Array.isArray(categoria)) {
        categoriaIds = categoria.map(Number);
      } else if (typeof categoria === "string") {
        categoriaIds = categoria.split(",").map(Number);
      }
    }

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

    // Relación con categorías (muchos a muchos)
    let include = [
      {
        model: Categoria,
        as: "Categoria",
        attributes: ["nombre"],
        through: { attributes: [] },
        required: categoriaIds.length > 0,
        ...(categoriaIds.length > 0 ? { where: { id: { [Op.in]: categoriaIds } } } : {})
      },
      {
        model: ImagenProducto,
        as: "imagenes",
        attributes: ["url", "principal", "orden"],
        where: { principal: true },
        order: [["orden", "ASC"]],
        required: false,
      }
    ];

    // Ordenamiento
    let order = [];
    switch (orden) {
      case "precio_asc":
        order = [["precio", "ASC"]];
        break;
      case "precio_desc":
        order = [["precio", "DESC"]];
        break;
      case "nombre_asc":
        order = [["nombre", "ASC"]];
        break;
      case "nombre_desc":
        order = [["nombre", "DESC"]];
        break;
      default:
        order = [["createdAt", "DESC"]];
    }

    const productos = await Producto.findAll({
      where,
      offset,
      limit,
      order,
      include,
      distinct: true
    });

    // Obtener variantes de todos los productos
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

    const resultado = productos.map((producto) => ({
      id: producto.id,
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      variantes: variantesPorProducto[producto.id] || [], // Stock por variante
      stock: variantesPorProducto[producto.id] ? undefined : producto.stock, // Solo si no hay variantes
      destacado: producto.destacado,
      oferta: producto.oferta,
      tags: producto.tags,
      categoria: producto.Categoria ? producto.Categoria.map(c => c.nombre) : [],
      imagen: producto.imagenes?.find(img => img.principal)?.url || producto.imagenes?.[0]?.url || null,
    }));

    res.json({
      productos: resultado,
      total: resultado.length
    });
  } catch (error) {
    console.error("Error al obtener productos:", error);
    res.status(500).json({
      message: "Error al obtener productos",
      error: error.message,
    });
  }
};

// Obtener todos los contactos agrupados por redsocial
// Crear un nuevo contacto
export const crearContacto = async (req, res) => {
  try {
    const { redsocial, nombre, enlace } = req.body;
    if (!redsocial  ) {
      return res.status(400).json({ message: "Faltan datos obligatorios: redsocial y enlace" });
    }
    const contacto = await Contacto.create({ redsocial, nombre, enlace });
    res.status(201).json({ message: "Contacto creado", contacto });
  } catch (error) {
    console.error("Error al crear contacto:", error);
    res.status(500).json({ message: "Error al crear contacto", error: error.message });
  }
};

// Eliminar un contacto por id
export const eliminarContacto = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: "Falta el id del contacto" });
    }
    const eliminado = await Contacto.destroy({ where: { id } });
    if (eliminado) {
      res.json({ message: "Contacto eliminado" });
    } else {
      res.status(404).json({ message: "Contacto no encontrado" });
    }
  } catch (error) {
    console.error("Error al eliminar contacto:", error);
    res.status(500).json({ message: "Error al eliminar contacto", error: error.message });
  }
};

export const obtenerContactos = async (req, res) => {
  try {
    const contactos = await Contacto.findAll();
    // Agrupar por redsocial
    const resultado = {};
    contactos.forEach(c => {
      const tipo = c.redsocial;
      if (!resultado[tipo]) resultado[tipo] = [];
      // whatsapp, email, phone solo guardan el enlace
      if (["whatsapp", "email", "phone"].includes(tipo)) {
                let valor = c.enlace;
                // Si el campo enlace está vacío y es whatsapp, usar el nombre como número
                if (tipo === "whatsapp" && (!valor || valor.trim() === "") && c.nombre && c.nombre.trim() !== "") {
                    valor = c.nombre;
                }
                // Si es whatsapp/phone y el número no tiene +, lo agrega
                if (["whatsapp", "phone"].includes(tipo) && valor && !valor.startsWith("+")) {
                    valor = "+" + valor;
                }
                // Solo agregar si el valor no está vacío
                if (valor && valor.trim() !== "") {
                    resultado[tipo].push({ id: c.id, valor });
                }
      } else if (tipo === "address") {
        if (c.nombre && c.enlace && c.enlace.trim() !== "") {
          resultado[tipo].push({ id: c.id, nombre: c.nombre, url: c.enlace });
        }
      } else {
        if (c.nombre && c.enlace && c.enlace.trim() !== "") {
          resultado[tipo].push({ id: c.id, nombre: c.nombre, url: c.enlace });
        }
      }
    });
    res.json(resultado);
  } catch (error) {
    console.error("Error al obtener contactos:", error);
    res.status(500).json({ message: "Error al obtener contactos", error: error.message });
  }
};

 // Crear número de carrito
export const crearNumeroCarrito = async (req, res) => {
  try {
    const { numero, usuario_id } = req.body;
    if (!numero) {
      return res.status(400).json({ message: "El campo 'numero' es obligatorio." });
    }
    const nuevo = await NumeroCarritoModel.create({ numero, usuario_id });
    res.status(201).json({ ok: true, numeroCarrito: nuevo });
  } catch (error) {
    console.error("Error al crear número de carrito:", error);
    res.status(500).json({ message: "Error al crear número de carrito", error: error.message });
  }
};

// Listar todos los números de carrito
export const listarNumeroCarrito = async (req, res) => {
  try {
    const lista = await NumeroCarritoModel.findAll();
    res.json({ ok: true, numerosCarrito: lista });
  } catch (error) {
    console.error("Error al listar números de carrito:", error);
    res.status(500).json({ message: "Error al listar números de carrito", error: error.message });
  }
};

// Editar número de carrito
export const editarNumeroCarrito = async (req, res) => {
  try {
    const { id } = req.params;
    const { numero, usuario_id } = req.body;
    const registro = await NumeroCarritoModel.findByPk(id);
    if (!registro) {
      return res.status(404).json({ message: "Número de carrito no encontrado" });
    }
    await registro.update({ numero, usuario_id });
    res.json({ ok: true, numeroCarrito: registro });
  } catch (error) {
    console.error("Error al editar número de carrito:", error);
    res.status(500).json({ message: "Error al editar número de carrito", error: error.message });
  }
};