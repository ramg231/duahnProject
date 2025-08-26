import { useEffect, useState } from "react";
import { FaEdit, FaPlus, FaSearch } from "react-icons/fa";
import duahnApi from "../../api/DuahnApi";
import { ProductoForm } from "../../components/ProductoForm";
import Swal from "sweetalert2";
import { useAuthStore } from "../../store/useAuthStore";
const PAGE_SIZE = 5;

export const Productos = () => {
  const { user } = useAuthStore();
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [formVisible, setFormVisible] = useState(false);
  const [productoId, setProductoId] = useState(null);

  // Obtener productos
  const fetchProductos = async () => {
    try {
      const { data } = await duahnApi.get("/productos/");
      setProductos(data.productos);
    } catch {
      setProductos([]);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  // Buscador y paginación
  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );
  const totalPaginas = Math.ceil(productosFiltrados.length / PAGE_SIZE);
  const productosPagina = productosFiltrados.slice(
    (pagina - 1) * PAGE_SIZE,
    pagina * PAGE_SIZE
  );

  // Guardar producto (crear o editar)
  const handleGuardar = async () => {
    setFormVisible(false);
    setProductoId(null);
    await fetchProductos();
  };

  // Activar/desactivar producto
  const handleToggleActivo = async (id, activoActual) => {
    try {
      await duahnApi.patch(`/productos/${id}/activo`, { activo: !activoActual });
      await fetchProductos();
      Swal.fire({
        icon: "success",
        title: `Producto ${!activoActual ? "activado" : "desactivado"}`,
        showConfirmButton: false,
        timer: 1200,
      });
    } catch {
      Swal.fire({
        icon: "error",
        title: "No se pudo cambiar el estado",
        text: "Intenta nuevamente.",
      });
    }
  };

  // Añadir stock a un producto (con selección de variante)
  const handleAddStock = async (productoId) => {
    try {
      // 1. Traer variantes del producto
      const { data } = await duahnApi.get(`/productos/variante/${productoId}`);
      const variantes = data.variantes || [];

      if (variantes.length === 0) {
        Swal.fire({
          icon: "warning",
          title: "Sin variantes",
          text: "Este producto no tiene variantes para añadir stock.",
        });
        return;
      }

      // 2. Seleccionar variante si hay más de una
      let varianteId = variantes[0].id;
      if (variantes.length > 1) {
        const { value: seleccionada } = await Swal.fire({
          title: "Selecciona variante",
          input: "radio",
          inputOptions: variantes.reduce((acc, v) => {
            acc[v.id] = v.atributo || `Variante ${v.id}`;
            return acc;
          }, {}),
          inputValidator: (value) => !value && "Debes seleccionar una variante",
          showCancelButton: true,
          confirmButtonText: "Siguiente",
          cancelButtonText: "Cancelar",
        });
        if (!seleccionada) return;
        varianteId = seleccionada;
      }

      // 3. Pedir cantidad
      const { value: cantidad } = await Swal.fire({
        title: "Añadir stock",
        input: "number",
        inputLabel: "Cantidad a añadir",
        inputPlaceholder: "Ejemplo: 10",
        showCancelButton: true,
        confirmButtonText: "Añadir",
        cancelButtonText: "Cancelar",
        inputAttributes: {
          min: 1,
          step: 1,
        },
      });

      if (cantidad && cantidad > 0) {
        try {
          await duahnApi.post(`/productos/stock/${productoId}`, {
            cantidad: Number(cantidad),
            usuario_id: user.id,
            variante_id: varianteId, // <-- enviar variante_id en el body
          });
          await fetchProductos();
          Swal.fire({
            icon: "success",
            title: "Stock añadido",
            text: `Se añadieron ${cantidad} unidades.`,
            showConfirmButton: false,
            timer: 1200,
          });
        } catch {
          Swal.fire({
            icon: "error",
            title: "No se pudo añadir stock",
            text: "Intenta nuevamente.",
          });
        }
      }
    } catch {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudieron obtener las variantes.",
      });
    }
  };

  return (
    <div className="p-2 sm:p-4 max-w-5xl mx-auto">
      {formVisible ? (
        <ProductoForm
          productoId={productoId}
          onCancel={() => {
            setFormVisible(false);
            setProductoId(null);
          }}
          onSave={handleGuardar}
        />
      ) : (
        <>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 bg-white rounded-lg shadow px-3 py-2 w-full md:w-auto">
              <FaSearch className="text-gray-400" />
              <input
                type="text"
                placeholder="Buscar producto..."
                value={busqueda}
                onChange={(e) => {
                  setBusqueda(e.target.value);
                  setPagina(1);
                }}
                className="outline-none bg-transparent w-full md:w-56"
              />
            </div>
            <button
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-pink-400 text-white px-5 py-2 rounded-lg font-semibold shadow hover:scale-105 transition"
              onClick={() => {
                setProductoId(null);
                setFormVisible(true);
              }}
            >
              <FaPlus /> Crear producto
            </button>
          </div>
          {/* Tabla para escritorio, grid para móvil */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="min-w-full bg-white rounded-xl shadow-lg text-sm border-separate border-spacing-y-2">
              <thead>
                <tr className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-900">
                  <th className="p-3 rounded-l-xl">Imagen</th>
                  <th className="p-3">Nombre</th>
                  <th className="p-3">Precio</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3">Activo</th>
                  <th className="p-3">Editar</th>
                  <th className="p-3 rounded-r-xl">Añadir stock</th>
                </tr>
              </thead>
              <tbody>
                {productosPagina.map((p) => (
                  <tr key={p.id} className="bg-gray-50 hover:bg-blue-50 transition-all shadow rounded-xl">
                    <td className="p-3">
                      <div className="flex justify-center">
                        <img
                          src={p.imagen_principal}
                          alt={p.nombre}
                          className="w-16 h-16 object-cover rounded-lg border border-gray-200 shadow-sm"
                        />
                      </div>
                    </td>
                    <td className="p-3 font-semibold text-gray-800">{p.nombre}</td>
                    <td className="p-3 text-green-700 font-bold">S/ {p.precio}</td>
                    <td className="p-3 text-center">{p.stock}</td>
                    <td className="p-3 text-center">
                      <input
                        type="checkbox"
                        checked={!!p.activo}
                        onChange={() => handleToggleActivo(p.id, p.activo)}
                        className="w-5 h-5 accent-green-600 cursor-pointer"
                        title={p.activo ? "Desactivar" : "Activar"}
                      />
                    </td>
                    <td className="p-3 text-center">
                      <button
                        className="inline-flex items-center justify-center bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-full p-2 transition-all"
                        title="Editar"
                        onClick={() => {
                          setProductoId(p.id);
                          setFormVisible(true);
                        }}
                      >
                        <FaEdit />
                      </button>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        className="inline-flex items-center justify-center bg-green-100 hover:bg-green-200 text-green-700 rounded-full p-2 transition-all"
                        title="Añadir stock"
                        onClick={() => handleAddStock(p.id)}
                      >
                        <FaPlus />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Vista tipo tarjeta para móvil */}
          <div className="sm:hidden flex flex-col gap-4">
            {productosPagina.map((p) => (
              <div key={p.id} className="bg-white rounded-xl shadow p-3 flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <img
                    src={p.imagen_principal}
                    alt={p.nombre}
                    className="w-16 h-16 object-cover rounded-lg border border-gray-200 shadow-sm"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">{p.nombre}</div>
                    <div className="text-green-700 font-bold">S/ {p.precio}</div>
                    <div className="text-xs text-gray-500">Stock: {p.stock}</div>
                  </div>
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg py-2 font-semibold transition"
                    title="Editar"
                    onClick={() => {
                      setProductoId(p.id);
                      setFormVisible(true);
                    }}
                  >
                    <FaEdit /> Editar
                  </button>
                  <button
                    className="flex-1 flex items-center justify-center gap-2 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg py-2 font-semibold transition"
                    title="Añadir stock"
                    onClick={() => handleAddStock(p.id)}
                  >
                    <FaPlus /> Stock
                  </button>
                  <input
                    type="checkbox"
                    checked={!!p.activo}
                    onChange={() => handleToggleActivo(p.id, p.activo)}
                    className="w-5 h-5 accent-green-600 cursor-pointer ml-2"
                    title={p.activo ? "Desactivar" : "Activar"}
                  />
                </div>
              </div>
            ))}
          </div>
          {/* Paginación */}
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: totalPaginas }, (_, i) => (
              <button
                key={i}
                className={`px-4 py-2 rounded-lg font-semibold shadow transition-all duration-150 ${
                  pagina === i + 1
                    ? "bg-blue-600 text-white scale-105"
                    : "bg-gray-200 text-gray-700 hover:bg-blue-100"
                }`}
                onClick={() => setPagina(i + 1)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};