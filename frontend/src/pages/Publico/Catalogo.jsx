import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaShoppingCart, FaPlus, FaTimes } from "react-icons/fa";
import duahnApi from "../../api/DuahnApi";
import { Filtros } from "../../components/publicos/Filtros";
import { useCarritoStore } from "../../store/useCarritoStore";

const LIMIT = 20;

export const Catalogo = () => {
  const [productos, setProductos] = useState([]);
  const [categoriasAll, setCategoriasAll] = useState([]);
  const [categoria, setCategoria] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [vista, setVista] = useState("grid");
  const [orden, setOrden] = useState("precio_desc");
  const [modalColor, setModalColor] = useState(null); // {prod, colorSel}
  const [modalVariante, setModalVariante] = useState(null); // {prod, varianteSel}

  const agregarProducto = useCarritoStore((state) => state.agregarProducto);

  const loadingRef = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    duahnApi
      .get("/cat/")
      .then(({ data }) => setCategoriasAll(data.categorias || []))
      .catch(() => setCategoriasAll([]));
  }, []);

  useEffect(() => {
    setProductos([]);
    setOffset(0);
    setHasMore(true);
  }, [categoria, q, orden]);

  useEffect(() => {
    if (!hasMore || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);

    duahnApi
      .get("/publica/catalogo", {
        params: {
          categoria: categoria === "all" ? undefined : categoria,
          q: q || undefined,
          tags: q
            ? q
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
            : undefined,
          offset,
          limit: LIMIT,
          orden,
        },
      })
      .then(({ data }) => {
        if (offset === 0) {
          setProductos(data.productos || []);
        } else {
          setProductos((prev) => [...prev, ...(data.productos || [])]);
        }
        setHasMore((data.productos || []).length === LIMIT);
      })
      .catch(() => {
        if (offset === 0) setProductos([]);
      })
      .finally(() => {
        setLoading(false);
        loadingRef.current = false;
      });
  }, [categoria, q, offset, hasMore, orden]);

  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + window.scrollY >= document.body.offsetHeight - 200 &&
      !loading &&
      hasMore
    ) {
      setOffset((prev) => prev + LIMIT);
    }
  }, [loading, hasMore]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // Mini modal para elegir variante
  const handleAgregarClick = (prod) => {
    if (prod.variantes && prod.variantes.length > 0) {
      // Selecciona la primera variante con stock > 0, si existe
      const varianteConStock = prod.variantes.find((v) => v.stock > 0) || prod.variantes[0];
      setModalVariante({ prod, varianteSel: varianteConStock });
    } else {
      // Producto sin variantes
      if (prod.stock > 0) {
        agregarProducto({
          id: prod.id,
          nombre: prod.nombre,
          precio: prod.oferta || prod.precio,
          stock: prod.stock, // <--- AGREGA ESTO
        });
      }
    }
  };

  const handleConfirmarVariante = () => {
    if (!modalVariante.varianteSel || modalVariante.varianteSel.stock <= 0) return;
    agregarProducto({
      id: modalVariante.prod.id,
      nombre: modalVariante.prod.nombre,
      precio: modalVariante.prod.oferta || modalVariante.prod.precio,
      varianteId: modalVariante.varianteSel.id,
      atributos: modalVariante.varianteSel.atributos,
      stock: modalVariante.varianteSel.stock, // <--- AGREGA ESTO
    });
    setModalVariante(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Filtros
        categoria={categoria}
        setCategoria={setCategoria}
        q={q}
        setQ={setQ}
        categoriasAll={categoriasAll}
        vista={vista}
        setVista={setVista}
        orden={orden}
        setOrden={setOrden}
      />
      {productos.length === 0 && !loading ? (
        <div className="flex flex-col sm:flex-row items-center justify-center py-10 gap-6">
          <img
            src="https://i.imgur.com/UZVOleP.jpeg"
            alt="No hay resultados"
            className="w-40 h-40 object-contain"
          />
          <div className="text-left">
            <div className="font-bold text-lg text-gray-700 mb-2">Vaya...</div>
            <div className="text-gray-700 mb-1">
              No encontramos ningún producto
              {q && (
                <>
                  {" "}
                  con <span className="font-semibold text-black">"{q}"</span>
                </>
              )}
            </div>
            <div className="text-gray-500">
              ¿Qué tal si lo intentas nuevamente?
            </div>
          </div>
        </div>
      ) : vista === "grid" ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {productos.map((prod) => {
            // Determinar si tiene variantes y stock
            const tieneVariantes = prod.variantes && prod.variantes.length > 0;
            const stockDisponible = tieneVariantes
              ? prod.variantes.some((v) => v.stock > 0)
              : prod.stock > 0;

            return (
              <div
                key={prod.id}
                onClick={() => navigate(`/producto/${prod.id}`)}
                className="relative cursor-pointer bg-white rounded-xl shadow p-2 sm:p-4 flex flex-col items-center border-2 border-transparent [background:linear-gradient(white,white)_padding-box,linear-gradient(90deg,#ec4899,#3b82f6,#22d3ee)_border-box]"
              >
                {stockDisponible && (
                  <button
                    type="button"
                    className="absolute top-2 right-2 z-10 rounded-full p-3 shadow-lg bg-white active:scale-90 hover:bg-fuchsia-600/80 transition boton-gradiente"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAgregarClick(prod);
                    }}
                    title="Agregar al carrito"
                    style={{
                      boxShadow: "0 4px 16px rgb(236, 72, 153)",
                    }}
                  >
                    <FaPlus className="text-lg" />
                  </button>
                )}
                {prod.imagen && (
                  <img
                    src={prod.imagen}
                    alt={prod.nombre}
                    className="w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 object-cover rounded mb-2"
                  />
                )}
                <h3 className="font-bold text-base sm:text-lg text-blue-700 mb-1 text-center">
                  {prod.nombre}
                </h3>
                {prod.oferta ? (
                  <div className="flex flex-col items-center mb-1">
                    <span className="text-pink-600 font-bold line-through text-sm sm:text-base">
                      S/ {prod.precio}
                    </span>
                    <span className="text-green-600 font-bold text-base sm:text-lg">
                      Oferta: S/ {prod.oferta}
                    </span>
                  </div>
                ) : (
                  <div className="text-pink-600 font-bold mb-1 text-sm sm:text-base">
                    S/ {prod.precio}
                  </div>
                )}
                {!stockDisponible && (
                  <div className="text-xs text-red-600 font-semibold mt-1">
                    Sin stock
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-4 relative z-0">
          {productos.map((prod) => {
            const tieneVariantes = prod.variantes && prod.variantes.length > 0;
            const stockDisponible = tieneVariantes
              ? prod.variantes.some((v) => v.stock > 0)
              : prod.stock > 0;
            return (
              <div
                key={prod.id}
                onClick={() => navigate(`/producto/${prod.id}`)}
                className="relative cursor-pointer bg-white rounded-xl shadow p-4 flex flex-row items-center border-2 border-transparent
                  [background:linear-gradient(white,white)_padding_box,linear-gradient(90deg,#ec4899,#3b82f6,#22d3ee)_border-box]"
              >
                {prod.imagen && (
                  <img
                    src={prod.imagen}
                    alt={prod.nombre}
                    className="w-24 h-24 object-cover rounded mr-4"
                  />
                )}
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-blue-700 mb-1">
                    {prod.nombre}
                  </h3>
                  {prod.descripcion && (
                    <div
                      className="text-gray-500 text-sm line-clamp-2 mb-1"
                      dangerouslySetInnerHTML={{ __html: prod.descripcion }}
                    />
                  )}
                  {prod.oferta ? (
                    <div className="flex items-center gap-2">
                      <span className="text-pink-600 font-bold line-through text-base">
                        S/ {prod.precio}
                      </span>
                      <span className="text-green-600 font-bold text-lg">
                        Oferta: S/ {prod.oferta}
                      </span>
                    </div>
                  ) : (
                    <div className="text-pink-600 font-bold">
                      S/ {prod.precio}
                    </div>
                  )}
                  {!stockDisponible && (
                    <div className="text-xs text-red-600 font-semibold mt-1">
                      Sin stock
                    </div>
                  )}
                </div>
                {stockDisponible && (
                  <button
                    type="button"
                    className="absolute right-3 bottom-3 z-10 rounded-full p-4 shadow bg-white active:scale-90 hover:bg-fuchsia-600/80 transition"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAgregarClick(prod);
                    }}
                    title="Agregar al carrito"
                    style={{
                      fontSize: "1.1rem",
                      boxShadow: "0 4px 16px rgb(236, 72, 153)",
                    }}
                  >
                    <FaPlus />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal para elegir variante */}
      {modalVariante && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 min-w-[300px]">
            <div className="flex justify-between items-center mb-4">
              <div className="font-bold text-lg text-blue-700">
                Elige la variante
              </div>
              <button
                onClick={() => setModalVariante(null)}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <FaTimes className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="mb-4">
              <select
                className="w-full px-2 py-2 rounded border text-base"
                value={modalVariante.varianteSel?.id}
                onChange={(e) => {
                  const variante = modalVariante.prod.variantes.find(
                    (v) => v.id === Number(e.target.value)
                  );
                  setModalVariante((prev) => ({
                    ...prev,
                    varianteSel: variante,
                  }));
                }}
              >
                {modalVariante.prod.variantes.map((v) => (
                  <option
                    key={v.id}
                    value={v.id}
                    disabled={v.stock <= 0}
                  >
                    {Object.entries(v.atributos)
                      .map(([k, val]) => `${k}: ${val}`)
                      .join(", ")}{" "}
                    {v.stock > 0 ? `- Stock: ${v.stock}` : " (Sin stock)"}
                  </option>
                ))}
              </select>
            </div>
            <button
              className="w-full py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 transition"
              onClick={handleConfirmarVariante}
              disabled={!modalVariante.varianteSel || modalVariante.varianteSel.stock <= 0}
            >
              Agregar al carrito
            </button>
          </div>
        </div>
      )}
      {loading && (
        <div className="text-center text-blue-500 py-6">
          Cargando productos...
        </div>
      )}
      {!hasMore && productos.length > 0 && (
        <div className="text-center text-gray-400 py-4">
          No hay más productos.
        </div>
      )}
    </div>
  );
};
