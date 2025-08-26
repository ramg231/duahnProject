import { PedidoCab, PedidoDet, Producto, ProductoVariante } from "../database/syncModels.js";
import { Op } from "sequelize";

export const crearPedido = async (req, res) => {
  try {
    const { cliente, productos } = req.body;

    let total = 0;
    const detalles = [];

    for (const prod of productos) {
      const producto = await Producto.findByPk(prod.id);
      let precio_unitario = producto.precio;
      let nombre_producto = producto.nombre;
      let atributos = null;

      let producto_variante_id = prod.varianteId || null;
      if (producto_variante_id) {
        const variante = await ProductoVariante.findByPk(producto_variante_id);
        if (variante) {
          precio_unitario = producto.oferta && Number(producto.oferta) > 0 ? Number(producto.oferta) : Number(producto.precio);
          atributos = variante.atributos;
        }
      } else {
        precio_unitario = producto.oferta && Number(producto.oferta) > 0 ? Number(producto.oferta) : Number(producto.precio);
      }

      const subtotal = precio_unitario * prod.cantidad;
      total += subtotal;

      detalles.push({
        producto_id: prod.id,
        producto_variante_id,
        nombre_producto,
        cantidad: prod.cantidad,
        precio_unitario,
        subtotal
        
      });
    }

    // Determinar estado según plataforma
    let estado = "pendiente";
    if (cliente.plataforma && cliente.plataforma.toLowerCase() === "pre") {
      estado = "confirmado";
    }

    // Crear cabecera del pedido
    const pedidoCab = await PedidoCab.create({
      nombre_cliente: cliente.nombre,
      celular: cliente.telefono,
      direccion: cliente.direccion || null,
      plataforma: cliente.plataforma || null,
      tpentrega: cliente.tipoEntrega || null, // <-- agrega esta línea
      total,
      estado
    });

    // Crear los detalles del pedido
    for (const det of detalles) {
      await PedidoDet.create({
        pedido_id: pedidoCab.id,
        ...det
      });

      // Descuenta el stock de la variante en ambos casos (pendiente y confirmado)
      if (det.producto_variante_id) {
        const variante = await ProductoVariante.findByPk(det.producto_variante_id);
        if (variante && variante.stock >= det.cantidad) {
          variante.stock -= det.cantidad;
          await variante.save();
        }
      }
    }

    res.status(201).json({
      ok: true,
      message: "Pedido registrado correctamente",
      pedido_id: pedidoCab.id,
    });
  } catch (error) {
    console.error("Error al registrar pedido:", error);
    res.status(500).json({ message: "Error al registrar pedido", error: error.message });
  }
};

/*
export const listarPedidos = async (req, res) => {
  try {
    const pedidos = await PedidoCab.findAll({
      order: [["fecha", "DESC"]],
      include: [
        {
          model: PedidoDet,
          as: "detalles",
          attributes: [
            "producto_id",
            "producto_variante_id",
            "nombre_producto",
            "cantidad",
            "precio_unitario",
            "subtotal"
          ]
        }
      ]
    });

    // Opcional: Si quieres incluir los atributos de la variante en la respuesta
    const pedidosConVariante = await Promise.all(
      pedidos.map(async (pedido) => {
        const detalles = await Promise.all(
          pedido.detalles.map(async (det) => {
            let atributos = null;
            if (det.producto_variante_id) {
              const variante = await ProductoVariante.findByPk(det.producto_variante_id);
              atributos = variante ? variante.atributos : null;
            }
            return {
              ...det.toJSON(),
              atributos
            };
          })
        );
        return {
          ...pedido.toJSON(),
          detalles
        };
      })
    );

    res.json({
      ok: true,
      pedidos: pedidosConVariante
    });
  } catch (error) {
    console.error("Error al listar pedidos:", error);
    res.status(500).json({ message: "Error al listar pedidos", error: error.message });
  }
};
*/
export const listarPedidosCab = async (req, res) => {
  try {
    const { estado, nombre, fecha_inicio, fecha_fin, plataforma, offset = 0, limit = 20 } = req.query;
    const where = {};

    if (estado && ["pendiente", "confirmado", "anulado"].includes(estado)) {
      where.estado = estado;
    }

    if (nombre) {
      where.nombre_cliente = {
        [Op.like]: `%${nombre}%`
      };
    }

    if (plataforma) {
      where.plataforma = plataforma;
    }

    if (fecha_inicio && fecha_fin) {
      where.fecha = {
        [Op.between]: [new Date(fecha_inicio), new Date(fecha_fin)]
      };
    }

    // Obtiene el total de registros SIN paginación
    const total = await PedidoCab.count({ where });

    // Obtiene los pedidos paginados
    const pedidos = await PedidoCab.findAll({
      where,
      order: [["fecha", "DESC"]],
      offset: parseInt(offset),
      limit: parseInt(limit),
      attributes: [
        "id",
        "nombre_cliente",
        "direccion",
        "celular",
        "correo",
        "dni",
        "ruc",
        "total",
        "plataforma",
        "estado",
        "tpentrega",
        "fecha"
      ]
    });

    res.json({ ok: true, pedidos, total });
  } catch (error) {
    console.error("Error al listar pedidos cabecera:", error);
    res.status(500).json({ message: "Error al listar pedidos cabecera", error: error.message });
  }
};



export const obtenerPedidoDetalle = async (req, res) => {
  try {
    const { id } = req.params;

    const detalles = await PedidoDet.findAll({
      where: { pedido_id: id },
      attributes: [
        "producto_id",
        "producto_variante_id",
        "nombre_producto",
        "cantidad",
        "precio_unitario",
        "subtotal"
      ]
    });

    // Opcional: incluir atributos de la variante
    const detallesConAtributos = await Promise.all(
      detalles.map(async (det) => {
        let atributos = null;
        if (det.producto_variante_id) {
          const variante = await ProductoVariante.findByPk(det.producto_variante_id);
          atributos = variante ? variante.atributos : null;
        }
        return {
          ...det.toJSON(),
          atributos
        };
      })
    );

    res.json({
      ok: true,
      detalles: detallesConAtributos
    });
  } catch (error) {
    console.error("Error al obtener detalle del pedido:", error);
    res.status(500).json({ message: "Error al obtener detalle del pedido", error: error.message });
  }
};



export const confirmarPedido = async (req, res) => {
  try {
    const { id } = req.params;
    const pedido = await PedidoCab.findByPk(id);
    if (!pedido) {
      return res.status(404).json({ message: "Pedido no encontrado" });
    }
    pedido.estado = "confirmado";
    await pedido.save();
    res.json({ ok: true, message: "Pedido confirmado" });
  } catch (error) {
    console.error("Error al confirmar pedido:", error);
    res.status(500).json({ message: "Error al confirmar pedido", error: error.message });
  }
};

export const denegarPedido = async (req, res) => {
  try {
    const { id } = req.params;
    const pedido = await Pedido.findByPk(id);
    if (!pedido) {
      return res.status(404).json({ message: "Pedido no encontrado" });
    }
    pedido.estado = "denegado";
    await pedido.save();
    res.json({ ok: true, message: "Pedido denegado" });
  } catch (error) {
    console.error("Error al denegar pedido:", error);
    res.status(500).json({ message: "Error al denegar pedido", error: error.message });
  }
};

export const anularPedido = async (req, res) => {
  try {
    const { id } = req.params;
    const pedido = await PedidoCab.findByPk(id);
    if (!pedido) {
      return res.status(404).json({ message: "Pedido no encontrado" });
    }

    // Reestablece el stock de las variantes en cualquier estado
    const detalles = await PedidoDet.findAll({ where: { pedido_id: id } });
    for (const det of detalles) {
      if (det.producto_variante_id) {
        const variante = await ProductoVariante.findByPk(det.producto_variante_id);
        if (variante) {
          variante.stock += det.cantidad;
          await variante.save();
        }
      }
    }

    pedido.estado = "anulado";
    await pedido.save();
    res.json({ ok: true, message: "Pedido anulado y stock reestablecido" });
  } catch (error) {
    console.error("Error al anular pedido:", error);
    res.status(500).json({ message: "Error al anular pedido", error: error.message });
  }
};