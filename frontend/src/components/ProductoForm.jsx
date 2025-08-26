import { useEffect, useState, Fragment } from "react";
import duahnApi from "../api/DuahnApi";
import { FaTags } from "react-icons/fa";
import Swal from "sweetalert2";

export const ProductoForm = ({ productoId, onCancel, onSave }) => {
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
   preciocomp: "", // <--- aquí
    oferta: "",
    tags: [],
    categorias: [],
    catinterna: "",
    codinterno: "",
  });
  const [categoriasAll, setCategoriasAll] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Variantes dinámicas
  const [variantes, setVariantes] = useState([]);

  // Sugerencias para autocompletado de atributos y valores
  const atributosSugeridos = ["Color", "Aroma", "Tamaño"];
  const valoresSugeridos = ["Rojo", "Azul", "Verde", "Negro", "Blanco", "Floral", "Cítrico", "Amaderado", "Dulce", "50ml", "100ml", "200ml"];

  // Cargar categorías
  useEffect(() => {
    duahnApi.get("/cat/")
      .then(({ data }) => setCategoriasAll(data.categorias || []))
      .catch(() => setCategoriasAll([]));
  }, []);

  // Cargar producto si es edición
  useEffect(() => {
    if (productoId) {
      duahnApi.get(`/productos/xid/${productoId}`).then(({ data }) => {
        setForm({
          nombre: data.nombre || "",
          descripcion: data.descripcion || "",
          precio: data.precio || "",
          oferta: data.oferta || "",
          tags: data.tags || [],
          categorias: data.categorias ? data.categorias.map(cat => cat.id) : [],
          catinterna: data.catinterna || "",
          codinterno: data.codinterno || "",
        });
        setVariantes(data.variantes || []);
      });
    } else {
      setForm({
        nombre: "",
        descripcion: "",
        precio: "",
        oferta: "",
        tags: [],
        categorias: [],
        catinterna: "",
        codinterno: "",
      });
      setVariantes([]);
    }
  }, [productoId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleTags = (e) => {
    setForm({ ...form, tags: e.target.value.split(",").map(t => t.trim()) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        categorias: form.categorias,
        catinterna: form.catinterna,
        tags: Array.isArray(form.tags) ? form.tags : String(form.tags).split(",").map(t => t.trim()),
        variantes,
      };
      if (productoId) {
        await duahnApi.put(`/productos/${productoId}`, payload);
        Swal.fire({ icon: "success", title: "Producto actualizado", showConfirmButton: false, timer: 1500 });
      } else {
        await duahnApi.post("/productos/crear", payload);
        Swal.fire({ icon: "success", title: "Producto creado", showConfirmButton: false, timer: 1500 });
      }
      onSave && onSave();
    } catch (err) {
      const msg = err?.response?.data?.message || "Ocurrió un error al guardar el producto.";
      Swal.fire({ icon: "error", title: "Error al guardar", text: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 bg-gradient-to-br from-white via-blue-50 to-pink-50 rounded-3xl shadow-2xl p-6 sm:p-10 border border-blue-100">
      <h2 className="text-2xl sm:text-3xl font-extrabold text-blue-700 mb-6 text-center tracking-tight">
        {productoId ? "Editar Producto" : "Crear Producto"}
      </h2>
      {loading ? (
        <div className="text-center py-8 text-blue-500 font-semibold">Cargando...</div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-7">
          {/* Código interno solo si existe y estamos en edición */}
          {productoId && form.codinterno && (
            <div className="relative mb-4">
              <label className="block mt-1 text-gray-600 text-sm font-semibold">
                Código interno
              </label>
              <input
                type="text"
                name="codinterno"
                value={form.codinterno}
                disabled
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 bg-gray-100 outline-none text-gray-700"
              />
            </div>
          )}
          {/* Categoría interna */}
          <div className="relative ">
            <label className="block mt-1 text-cyan-600 text-sm font-semibold">
              Categoría interna
            </label>
            <select
              name="catinterna"
              value={form.catinterna}
              onChange={handleChange}
              className="w-full border-2 border-cyan-200 rounded-xl px-4 py-3 bg-transparent outline-none focus:border-cyan-400 transition"
              required
            >
              <option value="">Selecciona categoría interna...</option>
              {categoriasAll.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.nombre}
                </option>
              ))}
            </select>
          </div>
          {/* Nombre y descripción */}
          <div className="relative">
            <input
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              className="peer w-full border-2  border-blue-200 rounded-xl px-4 py-3 bg-transparent outline-none focus:border-blue-500 transition  min-h-[60px]"
              required
              autoFocus
            />
            <label className="absolute left-4 top-3 text-blue-400 transition-all peer-focus:-top-5 peer-focus:text-xs peer-focus:text-blue-600 peer-valid:-top-5 peer-valid:text-xs bg-gradient-to-r from-white via-blue-50 to-pink-50 px-1">
              Nombre
            </label>
          </div>
          <div className="relative">
            <textarea
              name="descripcion"
              value={form.descripcion}
              onChange={handleChange}
              className="peer w-full border-2 border-blue-200 rounded-xl px-4 py-3 bg-transparent outline-none focus:border-blue-500 transition min-h-[60px]"
              rows={2}
            />
            <label className="absolute left-4 top-3 text-blue-400 transition-all peer-focus:-top-5 peer-focus:text-xs peer-focus:text-blue-600 peer-valid:-top-5 peer-valid:text-xs bg-gradient-to-r from-white via-blue-50 to-pink-50 px-1">
              Descripción
            </label>
          </div>
          {/* Precio, oferta, stock */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                name="precio"
                value={form.precio}
                onChange={handleChange}
                type="number"
                step="0.01"
                className="peer w-full border-2 border-blue-200 rounded-xl px-4 py-3 bg-transparent outline-none focus:border-blue-500 transition"
                required
              />
              <label className="absolute left-4 top-3 text-blue-400 transition-all peer-focus:-top-5 peer-focus:text-xs peer-focus:text-blue-600 peer-valid:-top-5 peer-valid:text-xs bg-gradient-to-r from-white via-blue-50 to-pink-50 px-1">
                Precio
              </label>
            </div>
            <div className="flex-1 relative">
              <input
                name="oferta"
                value={form.oferta}
                onChange={handleChange}
                type="number"
                step="0.01"
                className="peer w-full border-2 border-pink-200 rounded-xl px-4 py-3 bg-transparent outline-none focus:border-pink-400 transition"
              />
              <label className="absolute left-4 top-3 text-pink-400 transition-all peer-focus:-top-5 peer-focus:text-xs peer-focus:text-pink-600 peer-valid:-top-5 peer-valid:text-xs bg-gradient-to-r from-white via-blue-50 to-pink-50 px-1">
                Oferta
              </label>
            </div>
            <div className="flex-1 relative">
              <input
                name="preciocomp"
                value={form.preciocomp}
                onChange={handleChange}
                type="number"
                className="peer w-full border-2 border-green-200 rounded-xl px-4 py-3 bg-transparent outline-none focus:border-green-400 transition"
                disabled={Boolean(productoId)}
              />
              <label className="absolute left-4 top-3 text-green-400 transition-all peer-focus:-top-5 peer-focus:text-xs peer-focus:text-green-600 peer-valid:-top-5 peer-valid:text-xs bg-gradient-to-r from-white via-blue-50 to-pink-50 px-1">
                Precio de compra
              </label>
            </div>
          </div>
          {/* Tags */}
          <div className="relative">
            <input
              name="tags"
              value={form.tags.join(", ")}
              onChange={handleTags}
              className="peer w-full border-2 border-yellow-200 rounded-xl px-4 py-3 bg-transparent outline-none focus:border-yellow-400 transition"
              placeholder="Ej: anime, taza, goku"
            />
            <label className="absolute left-4 top-3 text-yellow-500 transition-all peer-focus:-top-5 peer-focus:text-xs peer-focus:text-yellow-600 peer-valid:-top-5 peer-valid:text-xs bg-gradient-to-r from-white via-blue-50 to-pink-50 px-1 flex items-center gap-1">
              <FaTags /> Tags (separados por coma)
            </label>
          </div>
          {/* Categorías seleccionadas como chips */}
          <div className="mb-2 flex flex-wrap gap-2">
            {form.categorias.map(catId => {
              const cat = categoriasAll.find(c => c.id === catId);
              if (!cat) return null;
              return (
                <span
                  key={catId}
                  className="flex items-center bg-cyan-100 text-cyan-700 px-3 py-1 rounded-full text-sm font-medium shadow"
                >
                  {cat.nombre}
                  <button
                    type="button"
                    className="ml-2 text-cyan-500 hover:text-red-500"
                    onClick={() =>
                      setForm(f => ({
                        ...f,
                        categorias: f.categorias.filter(id => id !== catId),
                      }))
                    }
                    title="Quitar"
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
          {/* Select para agregar más categorías */}
          <div className="relative">
            <select
              name="categorias"
              value=""
              onChange={e => {
                const id = Number(e.target.value);
                if (id && !form.categorias.includes(id)) {
                  setForm(f => ({
                    ...f,
                    categorias: [...f.categorias, id],
                  }));
                }
              }}
              className="w-full border-2 border-cyan-200 rounded-xl px-4 py-3 bg-transparent outline-none focus:border-cyan-400 transition"
            >
              <option value="">Agregar categoría...</option>
              {categoriasAll
                .filter(cat => !form.categorias.includes(cat.id))
                .map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </option>
                ))}
            </select>
            <label className="block mt-1 text-cyan-600 text-sm font-semibold">
              Categorías seleccionadas (haz click en la X para quitar)
            </label>
          </div>

          {/* Variantes dinámicas con autocompletado */}
          <div className="mb-6">
            <h3 className="font-semibold mb-2">Variantes</h3>
            {variantes.map((v, idx) => (
              <div key={idx} className="flex flex-col gap-2 mb-2 bg-gray-50 p-2 rounded">
                {/* Lista de atributos de la variante */}
                {Object.entries(v.atributos || {}).length > 0 ? (
                  Object.entries(v.atributos).map(([attr, valor], i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input
                        type="text"
                        list="atributos-sugeridos"
                        placeholder="Nombre atributo (ej: Color)"
                        value={attr}
                        onChange={e => {
                          const nuevoNombre = e.target.value;
                          setVariantes(variantes =>
                            variantes.map((variante, vi) => {
                              if (vi !== idx) return variante;
                              const nuevosAtributos = { ...variante.atributos };
                              delete nuevosAtributos[attr];
                              nuevosAtributos[nuevoNombre] = valor;
                              return { ...variante, atributos: nuevosAtributos };
                            })
                          );
                        }}
                        className="border rounded px-2 py-1 w-32"
                      />
                      <datalist id="atributos-sugeridos">
                        {atributosSugeridos.map(s => (
                          <option key={s} value={s} />
                        ))}
                      </datalist>
                      <input
                        type="text"
                        list="valores-sugeridos"
                        placeholder="Valor (ej: Fucsia)"
                        value={valor}
                        onChange={e => {
                          const nuevoValor = e.target.value;
                          setVariantes(variantes =>
                            variantes.map((variante, vi) =>
                              vi === idx
                                ? { ...variante, atributos: { ...variante.atributos, [attr]: nuevoValor } }
                                : variante
                            )
                          );
                        }}
                        className="border rounded px-2 py-1 w-32"
                      />
                      <datalist id="valores-sugeridos">
                        {valoresSugeridos.map(s => (
                          <option key={s} value={s} />
                        ))}
                      </datalist>
                      <button
                        type="button"
                        className="text-red-500"
                        onClick={() =>
                          setVariantes(variantes =>
                            variantes.map((variante, vi) =>
                              vi === idx
                                ? {
                                    ...variante,
                                    atributos: Object.fromEntries(
                                      Object.entries(variante.atributos).filter(([a]) => a !== attr)
                                    ),
                                  }
                                : variante
                            )
                          )
                        }
                      >
                        Quitar
                      </button>
                    </div>
                  ))
                ) : (
                  // Mostrar input automáticamente si no hay atributos
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      list="atributos-sugeridos"
                      placeholder="Nombre atributo (ej: Color)"
                      value={""}
                      onChange={e => {
                        const nuevoNombre = e.target.value;
                        setVariantes(variantes =>
                          variantes.map((variante, vi) =>
                            vi === idx
                              ? { ...variante, atributos: { [nuevoNombre]: "" } }
                              : variante
                          )
                        );
                      }}
                      className="border rounded px-2 py-1 w-32"
                    />
                    <datalist id="atributos-sugeridos">
                      {atributosSugeridos.map(s => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                    <input
                      type="text"
                      list="valores-sugeridos"
                      placeholder="Valor (ej: Fucsia)"
                      value={""}
                      onChange={e => {
                        const nuevoValor = e.target.value;
                        setVariantes(variantes =>
                          variantes.map((variante, vi) =>
                            vi === idx
                              ? { ...variante, atributos: { [""]: nuevoValor } }
                              : variante
                          )
                        );
                      }}
                      className="border rounded px-2 py-1 w-32"
                    />
                    <datalist id="valores-sugeridos">
                      {valoresSugeridos.map(s => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </div>
                )}
                {/* Stock y quitar variante */}
                <div className="flex gap-2 items-center mt-2">
                  <input
                    type="number"
                    min={0}
                    placeholder="Stock"
                    value={v.stock}
                    onChange={e => {
                      const value = e.target.value;
                      setVariantes(variantes =>
                        variantes.map((variante, vi) =>
                          vi === idx ? { ...variante, stock: Number(value) } : variante
                        )
                      );
                    }}
                    className="border rounded px-2 py-1 w-20"
                  />
                  <button
                    type="button"
                    className="text-red-500 ml-2"
                    onClick={() => setVariantes(variantes => variantes.filter((_, vi) => vi !== idx))}
                  >
                    Quitar variante
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="bg-blue-100 text-blue-700 px-3 py-1 rounded mt-2"
              onClick={() => setVariantes([...variantes, { atributos: {}, stock: 0 }])}
            >
              + Añadir variante
            </button>
          </div>

          <div className="flex gap-2 justify-end mt-6">
            <button
              type="button"
              className="bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800 px-6 py-2 rounded-xl font-semibold shadow hover:from-gray-400 hover:to-gray-500 transition"
              onClick={onCancel}
              disabled={saving}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-gradient-to-r from-blue-500 to-pink-500 text-white px-8 py-2 rounded-xl font-bold shadow-lg hover:from-blue-600 hover:to-pink-600 transition"
              disabled={saving}
            >
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};