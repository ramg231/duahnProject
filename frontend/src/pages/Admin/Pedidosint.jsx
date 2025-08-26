import React, { useState, useEffect } from "react";
import duahnApi from "../../api/DuahnApi";
import Swal from "sweetalert2"; // <-- Importa SweetAlert2

export const Pedidosint = () => {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [seleccionados, setSeleccionados] = useState([]);
  const [cliente, setCliente] = useState({ nombre: "", telefono: "" });
  const [variantesSeleccionadas, setVariantesSeleccionadas] = useState({});
  const [loading, setLoading] = useState(false);
  const [tipoEntrega, setTipoEntrega] = useState("tienda");
  const [direccion, setDireccion] = useState("");

  // Buscar productos al escribir (solo si hay texto)
  useEffect(() => {
    const fetchProductos = async () => {
      setLoading(true);
      try {
        const params = busqueda.trim()
          ? { params: { q: busqueda } }
          : { params: { limit: 0 } }; // No mostrar nada si no hay búsqueda
        const { data } = await duahnApi.get("/productos/catalogo", params);
        setProductos(data.productos || []);
      } catch (e) {
        setProductos([]);
      }
      setLoading(false);
    };
    // Debounce: espera 300ms después de dejar de escribir
    const handler = setTimeout(fetchProductos, 300);
    return () => clearTimeout(handler);
  }, [busqueda]);

  const cambiarCantidad = (id, cantidad, varianteId) => {
    setSeleccionados(seleccionados.map(p =>
      p.id === id && (p.varianteId || null) === (varianteId || null)
        ? { ...p, cantidad: Math.max(1, Math.min(Number(cantidad), p.stock || 1)) }
        : p
    ));
  };

  const quitarProducto = (id, varianteId) => {
    setSeleccionados(seleccionados.filter(
      p => !(p.id === id && (p.varianteId || null) === (varianteId || null))
    ));
  };

  const guardarPedido = async () => {
    const pedido = {
      cliente: {
        ...cliente,
        plataforma: "pre",
        tipoEntrega,
        ...(tipoEntrega === "delivery" && { direccion }),
      },
      productos: seleccionados.map(({ id, varianteId, cantidad }) => ({
        id,
        varianteId,
        cantidad,
      }))
    };

    try {
      await duahnApi.post("/pedidos", pedido);
      await Swal.fire({
        title: "Pedido guardado",
        text: "El pedido se guardó correctamente.",
        icon: "success",
        confirmButtonColor: "#3085d6",
      });
      // No limpiar productos seleccionados
      setCliente({ nombre: "", telefono: "" });
      setTipoEntrega("tienda");
      setDireccion("");
    } catch (e) {
      await Swal.fire({
        title: "Error",
        text: "Error al guardar el pedido.",
        icon: "error",
        confirmButtonColor: "#3085d6",
      });
    }
  };

  const cancelarPedido = async () => {
    const res = await Swal.fire({
      title: "¿Cancelar pedido?",
      text: "¿Seguro que deseas cancelar el pedido? Se borrarán los productos y datos del cliente.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar",
      cancelButtonText: "No",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
    });
    if (res.isConfirmed) {
      setSeleccionados([]);
      setCliente({ nombre: "", telefono: "" });
      setTipoEntrega("tienda");
      setDireccion("");
      await Swal.fire({
        title: "Pedido cancelado",
        icon: "info",
        confirmButtonColor: "#3085d6",
      });
    }
  };

  return (
    <div className="bg-gray-50 text-gray-900 min-h-screen">
      <div className="max-w-md mx-auto p-2 sm:p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg sm:text-2xl font-bold">Nuevo Pedido Interno</h2>
        </div>
        <div className="relative mb-2">
          <input
            type="text"
            placeholder="Buscar producto..."
            className="border px-3 py-2 rounded w-full focus:ring-2 focus:ring-blue-400 outline-none text-base pr-14"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            autoFocus
          />
          {busqueda && (
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 text-2xl font-bold"
              onClick={() => {
                setBusqueda("");
                setProductos([]); // Limpia productos al borrar búsqueda
              }}
              tabIndex={-1}
              aria-label="Limpiar búsqueda"
              style={{ paddingRight: "0.25rem" }}
            >
              ×
            </button>
          )}
        </div>

        <div className="rounded-lg shadow mb-4 bg-white">
          {loading ? (
            <div className="text-center py-4 text-blue-500 text-sm">Buscando...</div>
          ) : productos.length === 0 && busqueda.trim() ? (
            <div className="text-center py-4 text-gray-400 text-sm">No hay productos.</div>
          ) : (
            <table className="w-full">
              <tbody>
                {productos.map(prod => {
                  const varianteSel =
                    prod.variantes && prod.variantes.length > 0
                      ? prod.variantes.find(v => v.id === variantesSeleccionadas[prod.id]) ||
                        prod.variantes.find(v => v.stock > 0) ||
                        prod.variantes[0]
                      : null;

                  const yaAgregado = prod.variantes && prod.variantes.length > 0
                    ? seleccionados.find(p => p.id === prod.id && p.varianteId === varianteSel?.id)
                    : seleccionados.find(p => p.id === prod.id && !p.varianteId);

                  return (
                    <tr key={prod.id + (varianteSel?.id || "")} className="border-b">
                      <td className="py-2 pr-2 w-1/3 text-xs sm:text-sm font-semibold">{prod.nombre}</td>
                      <td className="py-2 pr-2 w-1/3">
                        {prod.variantes && prod.variantes.length > 0 ? (
                          <select
                            className="px-2 py-1 rounded border text-xs sm:text-sm bg-white"
                            value={varianteSel?.id || ""}
                            onChange={e => {
                              setVariantesSeleccionadas({
                                ...variantesSeleccionadas,
                                [prod.id]: Number(e.target.value)
                              });
                            }}
                          >
                            {prod.variantes.map(v => (
                              <option key={v.id} value={v.id} disabled={v.stock <= 0}>
                                {Object.entries(v.atributos).map(([k, val]) => `${k}: ${val}`).join(", ")}
                                {v.stock > 0 ? ` - Stock: ${v.stock}` : " (Sin stock)"}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-2 w-1/3">
                        <button
                          className={`w-full px-2 py-1 rounded font-bold text-xs sm:text-sm transition
                            ${yaAgregado
                              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                              : "bg-blue-600 text-white hover:bg-blue-700"}
                          `}
                          onClick={() => {
                            if (prod.variantes && prod.variantes.length > 0) {
                              if (!yaAgregado && varianteSel && varianteSel.stock > 0) {
                                setSeleccionados([
                                  ...seleccionados,
                                  {
                                    id: prod.id,
                                    nombre: prod.nombre,
                                    precio: prod.precio, // <-- AGREGA ESTA LÍNEA
                                    varianteId: varianteSel.id,
                                    atributos: varianteSel.atributos,
                                    stock: varianteSel.stock,
                                    cantidad: 1,
                                  }
                                ]);
                              }
                            } else {
                              if (!yaAgregado) {
                                setSeleccionados([
                                  ...seleccionados,
                                  { ...prod, cantidad: 1, precio: prod.precio } // <-- AGREGA precio aquí también
                                ]);
                              }
                            }
                          }}
                          disabled={
                            yaAgregado ||
                            (prod.variantes && prod.variantes.length > 0 && (!varianteSel || varianteSel.stock <= 0))
                          }
                        >
                          {yaAgregado ? "Agregado" : "Añadir"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <h3 className="font-semibold mb-2 text-sm sm:text-base">Productos seleccionados</h3>
        {seleccionados.length === 0 ? (
          <div className="text-gray-400 mb-4 text-xs">No hay productos en el pedido.</div>
        ) : (
          <div className="rounded-lg shadow mb-4 bg-blue-50 border border-blue-200">
            <ul className="divide-y divide-blue-200">
              {seleccionados.map(p => (
                <li key={p.id + (p.varianteId || "")} className="flex items-center py-2 px-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-xs sm:text-sm truncate text-blue-800">{p.nombre}</div>
                    <div className="text-[11px] text-blue-600 truncate">
                      {p.atributos
                        ? Object.entries(p.atributos).map(([k, v]) => (
                            <span key={k} className="mr-2">{k}: {v}</span>
                          ))
                        : "-"}
                    </div>
                  </div>
                  <div className="flex flex-col items-end min-w-[80px]">
                    <div className="text-xs text-blue-900 font-semibold">
                      S/ {Number(p.precio).toFixed(2)}
                    </div>
                    <div className="text-[11px] text-blue-700">
                      Total: <span className="font-bold">S/ {(Number(p.precio) * p.cantidad).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 ml-2">
                    <button
                      className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-bold hover:bg-blue-200"
                      onClick={() =>
                        cambiarCantidad(
                          p.id,
                          Math.max(1, p.cantidad - 1),
                          p.varianteId
                        )
                      }
                      disabled={p.cantidad <= 1}
                      tabIndex={-1}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={p.stock || undefined}
                      value={p.cantidad}
                      onChange={e => {
                        let val = Number(e.target.value);
                        if (p.stock && val > p.stock) val = p.stock;
                        if (val < 1) val = 1;
                        cambiarCantidad(p.id, val, p.varianteId);
                      }}
                      className="w-10 border rounded px-1 py-1 text-center text-xs bg-blue-50 border-blue-200"
                    />
                    <button
                      className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-bold hover:bg-blue-200"
                      onClick={() =>
                        cambiarCantidad(
                          p.id,
                          p.stock ? Math.min(p.stock, p.cantidad + 1) : p.cantidad + 1,
                          p.varianteId
                        )
                      }
                      disabled={p.stock ? p.cantidad >= p.stock : false}
                      tabIndex={-1}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="text-red-500 text-xs px-2 py-1 ml-2"
                    onClick={() => quitarProducto(p.id, p.varianteId)}
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex justify-end items-center px-4 py-2 border-t border-blue-200 bg-blue-100 rounded-b-lg">
              <span className="font-bold text-blue-900 text-sm">
                Total pedido:&nbsp;
                S/ {seleccionados.reduce((acc, p) => acc + Number(p.precio) * p.cantidad, 0).toFixed(2)}
              </span>
            </div>
          </div>
        )}

        <h3 className="font-semibold mb-2 text-sm sm:text-base">Datos del cliente</h3>
        <div className="flex flex-col sm:flex-row gap-2 mb-2">
          <input
            type="text"
            placeholder="Nombre"
            className="border px-3 py-2 rounded flex-1 focus:ring-2 focus:ring-blue-400 outline-none text-sm"
            value={cliente.nombre}
            onChange={e => setCliente({ ...cliente, nombre: e.target.value })}
          />
          <input
            type="text"
            placeholder="Teléfono"
            className="border px-3 py-2 rounded flex-1 focus:ring-2 focus:ring-blue-400 outline-none text-sm"
            value={cliente.telefono}
            onChange={e => setCliente({ ...cliente, telefono: e.target.value })}
          />
        </div>
        <div className="flex gap-2 mb-2">
          <button
            onClick={() => setTipoEntrega("tienda")}
            className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
              tipoEntrega === "tienda"
                ? "bg-gradient-to-r from-blue-500 to-pink-400 text-white shadow-md"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Recoger en tienda
          </button>
          <button
            onClick={() => setTipoEntrega("delivery")}
            className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
              tipoEntrega === "delivery"
                ? "bg-gradient-to-r from-blue-500 to-pink-400 text-white shadow-md"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Envío a domicilio
          </button>
        </div>
        {tipoEntrega === "delivery" && (
          <input
            type="text"
            placeholder="Dirección"
            className="w-full border rounded px-3 py-2 mb-2"
            value={direccion}
            onChange={e => setDireccion(e.target.value)}
          />
        )}
        <div className="flex gap-2">
          <button
            className="bg-green-600 text-white px-6 py-2 rounded font-bold w-full hover:bg-green-700 transition text-sm"
            onClick={guardarPedido}
            disabled={seleccionados.length === 0 || !cliente.nombre}
          >
            Guardar pedido
          </button>
          <button
            className="bg-red-500 text-white px-6 py-2 rounded font-bold w-full hover:bg-red-600 transition text-sm"
            onClick={cancelarPedido}
            disabled={seleccionados.length === 0 && !cliente.nombre && !cliente.telefono}
          >
            Cancelar pedido
          </button>
        </div>
      </div>
    </div>
  );
};