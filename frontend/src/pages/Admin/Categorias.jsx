import React, { useEffect, useState, Fragment } from "react";
import duahnApi from "../../api/DuahnApi";
import Swal from "sweetalert2";
import { FaEdit, FaPlus } from "react-icons/fa";
import { Dialog, Transition } from "@headlessui/react";

const PAGE_SIZE = 8;

export const Categorias = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ nombre: "" });
  const [editId, setEditId] = useState(null);

  // Paginación y búsqueda
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Modales
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Listar categorías
  const fetchCategorias = async () => {
    setLoading(true);
    try {
      const res = await duahnApi.get("/cat/");
      setCategorias(res.data.categorias || []);
    } catch {
      setCategorias([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategorias();
  }, []);

  // Crear o editar categoría
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await duahnApi.put(`/cat/${editId}`, { nombre: form.nombre });
        Swal.fire("Editado", "Categoría editada correctamente", "success");
      } else {
        await duahnApi.post("/cat/crear", { nombre: form.nombre });
        Swal.fire("Creada", "Categoría creada correctamente", "success");
      }
      setForm({ nombre: "" });
      setEditId(null);
      setModalOpen(false);
      fetchCategorias();
    } catch (err) {
      const msg = err?.response?.data?.message || "No se pudo guardar la categoría";
      Swal.fire("Error", msg, "error");
    }
  };

  // Abrir modal para crear
  const openCreate = () => {
    setEditId(null);
    setForm({ nombre: "" });
    setModalOpen(true);
  };

  // Abrir modal para editar
  const startEdit = (cat) => {
    setEditId(cat.id);
    setForm({ nombre: cat.nombre });
    setModalOpen(true);
  };

  // Abrir modal para eliminar
  const startDelete = (id) => {
    setDeleteId(id);
    setDeleteModal(true);
  };

  // Eliminar categoría
  const handleEliminar = async () => {
    try {
      const res = await duahnApi.delete(`/cat/${deleteId}`);
      if (res.data && res.data.message) {
        Swal.fire("Eliminada", res.data.message, "success");
      } else {
        Swal.fire("Eliminada", "Categoría eliminada", "success");
      }
      setDeleteModal(false);
      setDeleteId(null);
      fetchCategorias();
    } catch (err) {
      const msg = err?.response?.data?.message || "No se pudo eliminar la categoría";
      Swal.fire("Error", msg, "error");
      setDeleteModal(false);
      setDeleteId(null);
    }
  };

  // Filtrado y paginación
  const categoriasFiltradas = categorias.filter(cat =>
    cat.nombre.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(categoriasFiltradas.length / PAGE_SIZE);
  const categoriasPagina = categoriasFiltradas.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1); // Reinicia a la primera página al buscar
  }, [search]);

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Buscar categoría..."
            className="border-2 border-blue-200 rounded-xl px-4 py-2 outline-none focus:border-blue-400 transition w-full"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
       
        <button
          className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-pink-400 text-white px-5 py-2 rounded-lg font-semibold shadow hover:scale-105 transition"
          onClick={openCreate}
        >
          <FaPlus /> Crear categoría
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded-xl shadow-lg text-sm border-separate border-spacing-y-2">
          <thead>
            <tr className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-900">
              <th className="p-3 rounded-l-xl">Nombre</th>
              <th className="p-3 rounded-r-xl">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={2} className="py-6 text-center">Cargando...</td>
              </tr>
            ) : categoriasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={2} className="py-6 text-center text-gray-400">No hay categorías registradas.</td>
              </tr>
            ) : (
              categoriasPagina.map(cat => (
                <tr key={cat.id} className="bg-gray-50 hover:bg-blue-50 transition-all shadow rounded-xl">
                  <td className="p-3 font-semibold text-gray-800">{cat.nombre}</td>
                  <td className="p-3 flex gap-2 justify-center">
                    <button
                      className="inline-flex items-center justify-center bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-full p-2 transition-all"
                      title="Editar"
                      onClick={() => startEdit(cat)}
                    >
                      <FaEdit className="mr-1" /> Editar
                    </button>
                    <button
                      className="inline-flex items-center justify-center bg-red-100 hover:bg-red-200 text-red-700 rounded-full p-2 transition-all"
                      title="Eliminar"
                      onClick={() => startDelete(cat.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button
            className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold"
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
          >
            {"<"}
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              className={`px-3 py-1 rounded font-semibold ${
                page === i + 1
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
              onClick={() => setPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button
            className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold"
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages}
          >
            {">"}
          </button>
        </div>
      )}

      {/* Modal Crear/Editar */}
      <Transition appear show={modalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setModalOpen(false)}>
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Dialog.Panel className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
              <Dialog.Title className="text-lg font-bold mb-4">
                {editId ? "Editar categoría" : "Crear categoría"}
              </Dialog.Title>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="Nombre de la categoría"
                  className="border-2 border-blue-200 rounded-xl px-4 py-3 outline-none focus:border-blue-400 transition"
                  value={form.nombre}
                  onChange={e => setForm({ ...form, nombre: e.target.value })}
                  required
                  autoFocus
                />
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    className="bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800 px-6 py-2 rounded-xl font-semibold shadow hover:from-gray-400 hover:to-gray-500 transition"
                    onClick={() => {
                      setModalOpen(false);
                      setEditId(null);
                      setForm({ nombre: "" });
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-blue-500 to-pink-500 text-white px-8 py-2 rounded-xl font-bold shadow-lg hover:from-blue-600 hover:to-pink-600 transition"
                  >
                    {editId ? "Guardar cambios" : "Crear"}
                  </button>
                </div>
              </form>
            </Dialog.Panel>
          </div>
        </Dialog>
      </Transition>

      {/* Modal Eliminar */}
      <Transition appear show={deleteModal} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setDeleteModal(false)}>
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Dialog.Panel className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm">
              <Dialog.Title className="text-lg font-bold mb-4">
                Eliminar categoría
              </Dialog.Title>
              <p className="mb-6">¿Estás seguro de que deseas eliminar esta categoría? Esta acción no se puede deshacer.</p>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  className="bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800 px-6 py-2 rounded-xl font-semibold shadow hover:from-gray-400 hover:to-gray-500 transition"
                  onClick={() => setDeleteModal(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-8 py-2 rounded-xl font-bold shadow-lg hover:from-red-600 hover:to-pink-600 transition"
                  onClick={handleEliminar}
                >
                  Eliminar
                </button>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};