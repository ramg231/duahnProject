import React, { useEffect, useState } from "react";
import duahnApi from "../../api/DuahnApi";
import Swal from "sweetalert2";
import { Dialog, Transition } from "@headlessui/react";

export const Usuarios = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ nombre: "", email: "", password: "" });
  const [editId, setEditId] = useState(null);
  const [openForm, setOpenForm] = useState(false);

  // Para cambiar contraseña
  const [openPass, setOpenPass] = useState(false);
  const [pass1, setPass1] = useState("");
  const [pass2, setPass2] = useState("");
  const [passUserId, setPassUserId] = useState(null);

  // Listar usuarios
  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const res = await duahnApi.get("/user/");
      setUsuarios(res.data.usuarios || []);
    } catch {
      setUsuarios([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  // Crear usuario
  const handleCrear = async (e) => {
    e.preventDefault();
    try {
      await duahnApi.post("/user/crear", form);
      setForm({ nombre: "", email: "", password: "" });
      setOpenForm(false);
      fetchUsuarios();
      Swal.fire("Usuario creado", "El usuario fue creado correctamente.", "success");
    } catch (err) {
      Swal.fire("Error", "Error al crear usuario", "error");
    }
  };

  // Editar usuario (ya no se usa para contraseña)
  const handleEditar = async (e) => {
    e.preventDefault();
    try {
      await duahnApi.put(`/user/${editId}`, form);
      setEditId(null);
      setForm({ nombre: "", email: "", password: "" });
      setOpenForm(false);
      fetchUsuarios();
      Swal.fire("Usuario editado", "Cambios guardados correctamente.", "success");
    } catch {
      Swal.fire("Error", "Error al editar usuario", "error");
    }
  };

  // Cambiar estado usuario (activar/desactivar)
  const handleCambiarEstado = async (id, estadoActual) => {
    const accion = estadoActual ? "desactivar" : "activar";
    const result = await Swal.fire({
      title: `¿${accion.charAt(0).toUpperCase() + accion.slice(1)} usuario?`,
      text: `¿Seguro que deseas ${accion} este usuario?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: `Sí, ${accion}`,
      cancelButtonText: "Cancelar",
    });
    if (!result.isConfirmed) return;
    try {
      await duahnApi.put(`/user/desc/${id}`, { activo: !estadoActual });
      fetchUsuarios();
      Swal.fire(
        estadoActual ? "Desactivado" : "Activado",
        `El usuario fue ${estadoActual ? "desactivado" : "activado"}.`,
        "success"
      );
    } catch {
      Swal.fire("Error", "Error al cambiar estado del usuario", "error");
    }
  };

  // Abrir modal para cambiar contraseña
  const startChangePass = (user) => {
    setPassUserId(user.id);
    setPass1("");
    setPass2("");
    setOpenPass(true);
  };

  // Cambiar contraseña
  const handleChangePass = async (e) => {
    e.preventDefault();
    if (!pass1 || pass1 !== pass2) return;
    try {
      await duahnApi.put(`/user/${passUserId}`, { nuevaContrasena: pass1 });
      setOpenPass(false);
      setPassUserId(null);
      setPass1("");
      setPass2("");
      Swal.fire("Contraseña cambiada", "La contraseña fue actualizada.", "success");
    } catch {
      Swal.fire("Error", "Error al cambiar la contraseña", "error");
    }
  };

  // Abrir formulario para crear
  const startCrear = () => {
    setEditId(null);
    setForm({ nombre: "", email: "", password: "" });
    setOpenForm(true);
  };

  return (
    <div className="max-w-2xl mx-auto mt-6 px-2">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-2">
        <h2 className="text-xl font-bold">Usuarios</h2>
        <button
          className="bg-gradient-to-r from-pink-500 via-blue-400 to-blue-700 text-white px-4 py-2 rounded-xl shadow font-semibold hover:scale-105 transition"
          onClick={startCrear}
        >
          Crear usuario
        </button>
      </div>
      <div className="bg-white rounded-xl shadow p-2 sm:p-4 overflow-x-auto">
        {loading ? (
          <div className="py-6 text-center">Cargando...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-xl shadow-lg text-sm border-separate border-spacing-y-2">
              <thead>
                <tr className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-900">
                  <th className="p-3 rounded-l-xl">Nombre</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Rol</th>
                  <th className="p-3">Activo</th>
                  <th className="p-3 rounded-r-xl">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map(user => (
                  <tr key={user.id} className="bg-gray-50 hover:bg-blue-50 transition-all shadow rounded-xl">
                    <td className="p-3 font-semibold text-gray-800">{user.nombre}</td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3">{user.Rol?.nombre || "-"}</td>
                    <td className="p-3 text-center">
                      {user.activo ? (
                        <span className="inline-block w-6 h-6 bg-green-100 text-green-700 rounded-full items-center justify-center font-bold">✔</span>
                      ) : (
                        <span className="inline-block w-6 h-6 bg-red-100 text-red-700 rounded-full items-center justify-center font-bold">✖</span>
                      )}
                    </td>
                    <td className="p-3 flex gap-2 justify-center">
                      <button
                        className="inline-flex items-center justify-center bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-full p-2 transition-all"
                        title="Cambiar contraseña"
                        onClick={() => startChangePass(user)}
                      >
                        Cambiar contraseña
                      </button>
                      <button
                        className={`inline-flex items-center justify-center ${
                          user.activo
                            ? "bg-red-100 hover:bg-red-200 text-red-700"
                            : "bg-green-100 hover:bg-green-200 text-green-700"
                        } rounded-full p-2 transition-all`}
                        title={user.activo ? "Desactivar" : "Activar"}
                        onClick={() => handleCambiarEstado(user.id, user.activo)}
                      >
                        {user.activo ? "Desactivar" : "Activar"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Formulario modal para crear/editar */}
      <Transition show={openForm} as={React.Fragment}>
        <Dialog open={openForm} onClose={() => setOpenForm(false)} className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          <div className="relative z-50 w-full max-w-md mx-auto">
            <Dialog.Panel className="bg-white rounded-xl shadow p-6">
              <Dialog.Title className="font-bold mb-4">
                {editId ? "Editar usuario" : "Crear usuario"}
              </Dialog.Title>
              <form
                className="flex flex-col gap-3"
                onSubmit={editId ? handleEditar : handleCrear}
              >
                <input
                  type="text"
                  placeholder="Nombre"
                  className="border rounded px-3 py-2"
                  value={form.nombre}
                  onChange={e => setForm({ ...form, nombre: e.target.value })}
                  required
                />
                <input
                  type="email"
                  placeholder="Email"
                  className="border rounded px-3 py-2"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  className="border rounded px-3 py-2"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required={!editId}
                />
                <div className="flex gap-2 mt-2">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition flex-1"
                  >
                    {editId ? "Guardar cambios" : "Crear usuario"}
                  </button>
                  <button
                    type="button"
                    className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400 transition flex-1"
                    onClick={() => {
                      setOpenForm(false);
                      setEditId(null);
                      setForm({ nombre: "", email: "", password: "" });
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </Dialog.Panel>
          </div>
        </Dialog>
      </Transition>
      {/* Modal para cambiar contraseña */}
      <Transition show={openPass} as={React.Fragment}>
        <Dialog open={openPass} onClose={() => setOpenPass(false)} className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          <div className="relative z-50 w-full max-w-md mx-auto">
            <Dialog.Panel className="bg-white rounded-xl shadow p-6">
              <Dialog.Title className="font-bold mb-4">
                Cambiar contraseña
              </Dialog.Title>
              <form className="flex flex-col gap-3" onSubmit={handleChangePass}>
                <input
                  type="password"
                  placeholder="Nueva contraseña"
                  className="border rounded px-3 py-2"
                  value={pass1}
                  onChange={e => setPass1(e.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="Confirmar contraseña"
                  className="border rounded px-3 py-2"
                  value={pass2}
                  onChange={e => setPass2(e.target.value)}
                  required
                />
                {pass1 && pass2 && pass1 !== pass2 && (
                  <span className="text-red-500 text-xs">Las contraseñas no coinciden</span>
                )}
                <div className="flex gap-2 mt-2">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition flex-1"
                    disabled={!pass1 || !pass2 || pass1 !== pass2}
                  >
                    Cambiar contraseña
                  </button>
                  <button
                    type="button"
                    className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400 transition flex-1"
                    onClick={() => {
                      setOpenPass(false);
                      setPassUserId(null);
                      setPass1("");
                      setPass2("");
                    }}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </Dialog.Panel>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};