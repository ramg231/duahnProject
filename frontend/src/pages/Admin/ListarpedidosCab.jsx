import React, { useEffect, useState } from "react";
import duahnApi from "../../api/DuahnApi";
import { FaEye, FaCheck, FaTimes } from "react-icons/fa";
import { PedidoDetalle } from "../../components/admin/PedidoDetalle";
import Swal from "sweetalert2";
import { Transition } from "@headlessui/react";

export const ListarpedidosCab = () => {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 6;
  const [filtros, setFiltros] = useState({
    estado: "",
    plataforma: "",
    nombre: "",
    fecha_inicio: "",
    fecha_fin: ""
  });
  const [detalleId, setDetalleId] = useState(null);

  const fetchPedidos = async () => {
    setLoading(true);
    try {
      const query = [];
      if (filtros.estado) query.push(`estado=${encodeURIComponent(filtros.estado)}`);
      if (filtros.nombre) query.push(`nombre=${encodeURIComponent(filtros.nombre)}`);
      if (filtros.fecha_inicio) query.push(`fecha_inicio=${encodeURIComponent(filtros.fecha_inicio)}`);
      if (filtros.fecha_fin) query.push(`fecha_fin=${encodeURIComponent(filtros.fecha_fin)}`);
      if (filtros.plataforma) query.push(`plataforma=${encodeURIComponent(filtros.plataforma)}`);
      query.push(`offset=${(page - 1) * pageSize}`);
      query.push(`limit=${pageSize}`);
      const url = `/pedidos/cab${query.length ? "?" + query.join("&") : ""}`;
      const { data } = await duahnApi.get(url);
      setPedidos(data.pedidos || []);
      setTotal(data.total !== undefined ? data.total : (data.pedidos ? data.pedidos.length : 0));
    } catch (e) {
      setPedidos([]);
      setTotal(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPedidos();
    // eslint-disable-next-line
  }, [page]);

  const handleBuscar = (e) => {
    e.preventDefault();
    setPage(1);
    fetchPedidos();
  };

  const handleAnular = async (id) => {
    const result = await Swal.fire({
      title: "¿Seguro que deseas anular este pedido?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, anular",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6"
    });
    if (!result.isConfirmed) return;
    try {
      await duahnApi.put(`/pedidos/${id}/anular`);
      Swal.fire({
        title: "Pedido anulado",
        text: "El pedido fue anulado correctamente.",
        icon: "success",
        timer: 1800,
        showConfirmButton: false
      });
      fetchPedidos();
    } catch (e) {
      Swal.fire({
        title: "Error",
        text: "Error al anular el pedido",
        icon: "error"
      });
    }
  };

  const handleConfirmar = async (id) => {
    const result = await Swal.fire({
      title: "¿Seguro que deseas confirmar este pedido?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, confirmar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33"
    });
    if (!result.isConfirmed) return;
    try {
      await duahnApi.put(`/pedidos/${id}/confirmar`);
      Swal.fire({
        title: "Pedido confirmado",
        text: "El pedido fue confirmado correctamente.",
        icon: "success",
        timer: 1800,
        showConfirmButton: false
      });
      fetchPedidos();
    } catch (e) {
      Swal.fire({
        title: "Error",
        text: "Error al confirmar el pedido",
        icon: "error"
      });
    }
  };

  const totalPages = total > 0 ? Math.ceil(total / pageSize) : 1;

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <h2 className="text-2xl font-bold mb-4 text-blue-800 flex items-center gap-2">
          <span>Pedidos Cabecera</span>
        </h2>
        <form className="mb-4 flex flex-col gap-4" onSubmit={handleBuscar}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Estado</label>
              <select
                className="border rounded px-2 py-1 text-sm w-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
                value={filtros.estado}
                onChange={e => setFiltros({ ...filtros, estado: e.target.value })}
              >
                <option value="">Todos los estados</option>
                <option value="pendiente">Pendiente</option>
                <option value="confirmado">Confirmado</option>
                <option value="anulado">Anulado</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Plataforma</label>
              <select
                className="border rounded px-2 py-1 text-sm w-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
                value={filtros.plataforma || ""}
                onChange={e => setFiltros({ ...filtros, plataforma: e.target.value })}
              >
                <option value="">Todas las plataformas</option>
                <option value="pre">Presencial</option>
                <option value="web">Web</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Nombre cliente</label>
            <input
              type="text"
              className="border rounded px-2 py-1 text-sm w-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
              placeholder="Buscar por nombre"
              value={filtros.nombre}
              onChange={e => setFiltros({ ...filtros, nombre: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Desde</label>
              <input
                type="date"
                className="border rounded px-2 py-1 text-sm w-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
                value={filtros.fecha_inicio}
                onChange={e => setFiltros({ ...filtros, fecha_inicio: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Hasta</label>
              <input
                type="date"
                className="border rounded px-2 py-1 text-sm w-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
                value={filtros.fecha_fin}
                onChange={e => setFiltros({ ...filtros, fecha_fin: e.target.value })}
              />
            </div>
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-1 rounded font-bold text-sm mt-2"
          >
            Buscar
          </button>
        </form>
      </div>
      <Transition
        show={loading}
        enter="transition-opacity duration-200"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="transition-opacity duration-200"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
      >
        <div className="text-center py-4 text-blue-500 text-sm">Cargando...</div>
      </Transition>
      {!loading && pedidos.length === 0 ? (
        <div className="text-center py-4 text-gray-400 text-sm bg-white rounded shadow">No hay pedidos.</div>
      ) : (
        <Transition
          show={!loading}
          enter="transition-opacity duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="transition-opacity duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <ul className="divide-y divide-gray-200 rounded-xl shadow bg-white mb-4">
            {pedidos.map(p => (
              <li key={p.id} className="py-4 px-3 flex flex-col hover:bg-blue-50 transition">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-blue-800">{p.nombre_cliente} - {p.direccion}</span>
                  <span className="text-xs text-gray-500">{new Date(p.fecha).toLocaleString()}</span>
                </div>
                <div className="text-xs text-gray-600 mb-1">
                  Celular: {p.celular || "-"} | Estado: <span className="font-semibold">{p.estado}</span>
                </div>
                <div className="text-xs text-gray-600 mb-2">
                  Plataforma: {p.plataforma} |  Entrega: {p.tpentrega} |  Total: <span className="font-bold">S/ {Number(p.total).toFixed(2)}</span>
                </div>
                
                <div className="flex gap-2 mt-1">
                  <button
                    className="px-2 py-1 rounded bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 flex items-center"
                    title="Detalle"
                    onClick={() => setDetalleId(p)}
                  >
                    <FaEye />
                  </button>
                  {p.estado === "pendiente" && (
                    <>
                      <button
                        className="px-2 py-1 rounded bg-green-600 text-white text-xs font-bold hover:bg-green-700 flex items-center"
                        title="Confirmar"
                        onClick={() => handleConfirmar(p.id)}
                      >
                        <FaCheck />
                      </button>
                      <button
                        className="px-2 py-1 rounded bg-red-600 text-white text-xs font-bold hover:bg-red-700 flex items-center"
                        title="Anular"
                        onClick={() => handleAnular(p.id)}
                      >
                        <FaTimes />
                      </button>
                    </>
                  )}
                  {p.estado === "confirmado" && (
                    <button
                      className="px-2 py-1 rounded bg-red-600 text-white text-xs font-bold hover:bg-red-700 flex items-center"
                      title="Anular"
                      onClick={() => handleAnular(p.id)}
                    >
                      <FaTimes />
                    </button>
                  )}
                  {/* Estado anulado solo muestra Detalle */}
                </div>
              </li>
            ))}
          </ul>
        </Transition>
      )}
      <div className="flex justify-center items-center gap-2 mt-4">
        <button
          className="px-3 py-1 rounded bg-blue-100 text-blue-700 text-sm font-bold"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          Anterior
        </button>
        <span className="text-sm font-semibold">
          Página {page} de {totalPages}
        </span>
        <button
          className="px-3 py-1 rounded bg-blue-100 text-blue-700 text-sm font-bold"
          disabled={page === totalPages || totalPages === 0}
          onClick={() => setPage(page + 1)}
        >
          Siguiente
        </button>
      </div>
      {detalleId && (
        <PedidoDetalle
          idPedido={detalleId.id}
          celular={detalleId.celular}
          nombreCliente={detalleId.nombre_cliente}
          direccion={detalleId.direccion} // <-- agrega esta línea
          onClose={() => setDetalleId(null)}
        />
      )}
    </div>
  );
}