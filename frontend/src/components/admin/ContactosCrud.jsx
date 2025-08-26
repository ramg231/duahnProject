import React, { useEffect, useState } from "react";
import duahnApi from "../../api/DuahnApi";
import Swal from "sweetalert2";
import { Dialog, DialogPanel } from "@headlessui/react";

const REDES = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "facebook", label: "Facebook" },
  { value: "email", label: "Email" },
  { value: "tiktok", label: "TikTok" },
  { value: "instagram", label: "Instagram" },
  { value: "address", label: "Dirección" },
];

export const ContactosCrud = () => {
  const [contactos, setContactos] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [redsocial, setRedsocial] = useState("whatsapp");
  const [nombre, setNombre] = useState("");
  const [enlace, setEnlace] = useState("");
  const [loading, setLoading] = useState(false);

  // Adaptador para soportar el nuevo formato con id y valor
  useEffect(() => {
    duahnApi
      .get("/publica/contactos")
      .then((res) => {
        if (res.data && typeof res.data === "object") {
          const arr = Object.entries(res.data).flatMap(([redsocial, items]) =>
            Array.isArray(items)
              ? items.map((item) => {
                  // WhatsApp puede tener 'valor' en vez de 'nombre'
                  if (redsocial === "whatsapp") {
                    return {
                      id: item.id,
                      redsocial,
                      nombre: item.valor,
                      enlace: item.valor,
                    };
                  }
                  // Address puede tener 'maps' en vez de 'url'
                  if (redsocial === "address") {
                    return {
                      id: item.id,
                      redsocial,
                      nombre: item.nombre,
                      enlace: item.url,
                    };
                  }
                  // Otros casos
                  return {
                    id: item.id,
                    redsocial,
                    nombre: item.nombre || item.valor || "",
                    enlace: item.url || item.enlace || "",
                  };
                })
              : []
          );
          setContactos(arr);
        } else {
          setContactos([]);
        }
      })
      .catch(() => setContactos([]));
  }, []);

  const handleAgregar = async (e) => {
    e.preventDefault();
    if (!redsocial || !nombre) return;
    setLoading(true);
    try {
      await duahnApi.post("/publica/contacto", {
        redsocial,
        nombre,
        enlace,
      });
      // Recarga la lista después de agregar
      duahnApi.get("/publica/contactos").then((res) => {
        const arr = Object.entries(res.data).flatMap(([redsocial, items]) =>
          Array.isArray(items)
            ? items.map((item) => {
                if (redsocial === "whatsapp") {
                  return {
                    id: item.id,
                    redsocial,
                    nombre: item.valor,
                    enlace: item.valor,
                  };
                }
                if (redsocial === "address") {
                  return {
                    id: item.id,
                    redsocial,
                    nombre: item.nombre,
                    enlace: item.url,
                  };
                }
                return {
                  id: item.id,
                  redsocial,
                  nombre: item.nombre || item.valor || "",
                  enlace: item.url || item.enlace || "",
                };
              })
            : []
        );
        setContactos(arr);
      });
      setNombre("");
      setEnlace("");
      setShowDialog(false);
      Swal.fire({
        icon: "success",
        title: "Contacto agregado",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error al agregar contacto",
        text: "Intenta nuevamente.",
      });
    } finally {
      setLoading(false);
    }
  };

  // Elimina contacto por id
  const handleEliminar = async (id) => {
    Swal.fire({
      title: "¿Seguro que deseas eliminar este contacto?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await duahnApi.delete(`/publica/contacto/${id}`);
          setContactos((prev) => prev.filter((c) => c.id !== id));
          Swal.fire({
            icon: "success",
            title: "Contacto eliminado",
            showConfirmButton: false,
            timer: 1200,
          });
        } catch {
          Swal.fire({
            icon: "error",
            title: "No se pudo eliminar el contacto",
            text: "Intenta nuevamente.",
          });
        }
      }
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-2xl text-blue-700 flex items-center gap-2">
          <span className="inline-block bg-blue-100 text-blue-600 px-2 py-1 rounded-full font-bold">Contactos</span>
        </h3>
        <button
          className="bg-gradient-to-r from-blue-500 to-pink-400 text-white px-5 py-2 rounded-lg font-semibold shadow hover:scale-105 transition"
          onClick={() => setShowDialog(true)}
        >
          + Nuevo contacto
        </button>
      </div>
      <div className="bg-white rounded-xl shadow-lg p-4">
        {contactos.length === 0 ? (
          <div className="text-gray-500 text-center py-8">No hay contactos registrados.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-blue-100 to-pink-100">
                <th className="text-left py-2 px-2 rounded-tl-lg">Red social</th>
                <th className="text-left py-2 px-2">Nombre</th>
                <th className="text-left py-2 px-2">Enlace</th>
                <th className="text-left py-2 px-2 rounded-tr-lg">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {contactos.map((c, idx) => (
                <tr key={c.id || idx} className="border-b hover:bg-blue-50 transition">
                  <td className="py-2 px-2 capitalize font-semibold text-blue-600">{c.redsocial}</td>
                  <td className="py-2 px-2">{c.nombre}</td>
                  <td className="py-2 px-2">
                    {c.enlace ? (
                      <a
                        href={c.enlace}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pink-600 underline break-all hover:text-blue-600 transition"
                      >
                        {c.enlace}
                      </a>
                    ) : (
                      <span className="text-gray-400 italic">Sin enlace</span>
                    )}
                  </td>
                  <td className="py-2 px-2">
                    <button
                      onClick={() => handleEliminar(c.id)}
                      className="bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition"
                      title="Eliminar"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Dialog HeadlessUI */}
      <Dialog open={showDialog} onClose={() => setShowDialog(false)} className="relative z-50">
        <div className="fixed inset-0 flex w-screen items-center justify-center p-4 bg-black/40">
          <DialogPanel className="relative max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 border border-blue-100">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-red-500 text-2xl"
              onClick={() => setShowDialog(false)}
              title="Cerrar"
              aria-label="Cerrar"
            >
              &times;
            </button>
            <Dialog.Title className="font-bold text-xl mb-6 text-blue-700 text-center">
              Agregar nuevo contacto
            </Dialog.Title>
            <form className="flex flex-col gap-4" onSubmit={handleAgregar}>
              <div>
                <label className="font-semibold mb-1 block text-blue-600">Red social:</label>
                <select
                  value={redsocial}
                  onChange={(e) => setRedsocial(e.target.value)}
                  className="border rounded px-3 py-2 w-full focus:ring-2 focus:ring-blue-300"
                >
                  {REDES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-semibold mb-1 block text-blue-600">Nombre:</label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="border rounded px-3 py-2 w-full focus:ring-2 focus:ring-blue-300"
                  required
                />
              </div>
              <div>
                <label className="font-semibold mb-1 block text-blue-600">Enlace:</label>
                <input
                  type="text"
                  value={enlace}
                  onChange={(e) => setEnlace(e.target.value)}
                  className="border rounded px-3 py-2 w-full focus:ring-2 focus:ring-pink-300"
                />
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-pink-400 text-white rounded-lg px-4 py-2 font-semibold mt-2 shadow hover:scale-105 transition"
                disabled={loading}
              >
                {loading ? "Agregando..." : "Agregar contacto"}
              </button>
            </form>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
};