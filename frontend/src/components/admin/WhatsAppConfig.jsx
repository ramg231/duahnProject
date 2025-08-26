import React, { useEffect, useState } from "react";
import duahnApi from "../../api/DuahnApi";
import { FaWhatsapp, FaEdit, FaSave } from "react-icons/fa";
import Swal from "sweetalert2";

export const WhatsAppConfig = () => {
  const [numero, setNumero] = useState("");
  const [id, setId] = useState(null);
  const [editando, setEditando] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchNumero = async () => {
      try {
        const res = await duahnApi.get("publica/numero-carrito");
        const lista = res.data?.numerosCarrito || [];
        if (lista.length > 0) {
          setNumero(lista[0].numero || "");
          setId(lista[0].id);
        } else {
          setNumero("");
          setId(null);
        }
      } catch {
        setNumero("");
        setId(null);
      }
    };
    fetchNumero();
  }, []);

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (!numero) return;
    setLoading(true);
    try {
      if (id) {
        await duahnApi.put(`publica/numero-carrito/${id}`, { numero });
        Swal.fire({
          icon: "success",
          title: "Número actualizado correctamente",
          showConfirmButton: false,
          timer: 1500,
        });
      } else {
        await duahnApi.post("publica/numero-carrito", { numero });
        Swal.fire({
          icon: "success",
          title: "Número guardado correctamente",
          showConfirmButton: false,
          timer: 1500,
        });
      }
      setEditando(false);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error al guardar el número",
        text: "Intenta nuevamente.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-8 bg-white rounded-2xl shadow-lg p-6 border border-green-100">
      <h2 className="text-2xl font-bold text-green-700 flex items-center gap-2 mb-6">
        <FaWhatsapp className="text-green-500" /> WhatsApp Carrito
      </h2>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-gray-700">Número actual:</span>
          <span className="bg-green-50 text-green-700 px-4 py-2 rounded-lg font-mono text-lg shadow">
            {numero || <span className="text-gray-400">No configurado</span>}
          </span>
          <button
            className="ml-2 px-3 py-2 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold flex items-center gap-1"
            onClick={() => setEditando(true)}
            disabled={editando}
            title="Editar número"
          >
            <FaEdit /> Editar
          </button>
        </div>
        {editando && (
          <form className="flex flex-col gap-3 mt-4" onSubmit={handleGuardar}>
            <label className="font-semibold text-gray-700">Nuevo número WhatsApp:</label>
            <input
              type="text"
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              className="border-2 border-green-300 rounded px-3 py-2 focus:border-green-500 outline-none font-mono"
              placeholder="+51999999999"
              required
            />
            <div className="flex gap-2 mt-2">
              <button
                type="submit"
                className="bg-green-600 text-white rounded px-4 py-2 font-semibold flex items-center gap-2 shadow hover:bg-green-700 transition"
                disabled={loading}
              >
                <FaSave /> {loading ? "Guardando..." : "Guardar"}
              </button>
              <button
                type="button"
                className="bg-gray-300 text-gray-700 rounded px-4 py-2 font-semibold shadow hover:bg-gray-400 transition"
                onClick={() => setEditando(false)}
                disabled={loading}
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};