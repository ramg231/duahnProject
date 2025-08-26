import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import duahnApi from "../../api/DuahnApi";
import { FaArrowLeft, FaShoppingCart, FaTag, FaSearchPlus, FaTimes } from "react-icons/fa";
import { useCarritoStore } from "../../store/useCarritoStore";

export const DetalleProducto = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [prod, setProd] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgSel, setImgSel] = useState(0);
  const [varianteSel, setVarianteSel] = useState(null);
  const [zoomOpen, setZoomOpen] = useState(false);

  const agregarProducto = useCarritoStore((state) => state.agregarProducto);

  useEffect(() => {
    setLoading(true);
    duahnApi.get(`/publica/obt/${id}`)
      .then(({ data }) => {
        setProd(data);
        if (data?.variantes?.length > 0) {
          const varianteConStock = data.variantes.find(v => v.stock > 0) || data.variantes[0];
          setVarianteSel(varianteConStock);
        }
      })
      .catch(() => setProd(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        <span className="text-blue-500 text-lg">Cargando producto...</span>
      </div>
    </div>
  );
  if (!prod) return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        <span className="text-red-500 text-lg mb-4 block">Producto no encontrado</span>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white font-bold shadow hover:bg-blue-700 transition mx-auto"
        >
          <FaArrowLeft />
          Volver al catálogo
        </button>
      </div>
    </div>
  );

  const tieneVariantes = prod.variantes && prod.variantes.length > 0;
  const stockDisponible = tieneVariantes
    ? prod.variantes.some((v) => v.stock > 0)
    : prod.stock > 0;

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      {/* Botón volver fijo arriba en móvil */}
      <button
        onClick={() => navigate(-1)}
        className="
          fixed top-2 left-2 z-50
          flex items-center gap-2 px-4 py-2
          rounded-lg bg-white/90 text-blue-700 font-bold shadow
          hover:bg-blue-600 hover:text-white transition
          md:hidden
        "
        style={{
          boxShadow: "0 2px 8px rgba(0,0,0,0.10)",
          border: "1px solid #e5e7eb"
        }}
      >
        <FaArrowLeft />
        Volver
      </button>

      {/* ZOOM MODAL */}
      {zoomOpen && (
        <div className="fixed inset-0 bg-black/90 flex justify-center items-center z-50">
          <div className="relative w-full h-full flex justify-center items-center">
            <img
              src={prod.imagenes?.[imgSel]?.url}
              alt={prod.nombre}
              className="max-h-[90vh] max-w-[98vw] w-auto h-auto rounded-xl shadow-2xl border-4 border-white object-contain"
              style={{ background: "#fff" }}
            />
            <button
              onClick={() => setZoomOpen(false)}
              className="absolute top-4 right-4 bg-white/80 hover:bg-white rounded-full p-2 shadow"
              title="Cerrar"
            >
              <FaTimes className="text-xl text-gray-700" />
            </button>
          </div>
        </div>
      )}

      <div
        className={`
          bg-white rounded-xl shadow-lg w-full max-w-2xl mx-2 my-4
          flex flex-col
          md:max-h-[90vh] md:h-auto md:overflow-visible
          max-h-[95vh] overflow-y-auto
          relative
        `}
        style={{ paddingTop: "3.5rem" }} // Deja espacio arriba para el botón en móvil
      >
        <div className="flex flex-col md:flex-row gap-6 px-2 pb-4 md:p-6 md:gap-8 md:pt-8">
          {/* Galería de imágenes */}
          <div className="flex flex-col items-center md:w-1/2 w-full md:items-start">
            <div
              className="
                relative w-full
                max-w-[95vw] md:max-w-full md:w-64
                h-60 xs:h-72 sm:h-80 md:h-72
                bg-gray-100 rounded-xl flex items-center justify-center
                overflow-hidden mb-2 md:mb-4 shadow
              "
              style={{ minHeight: 180 }}
            >
              <img
                src={prod.imagenes?.[imgSel]?.url}
                alt={prod.nombre}
                className="object-contain w-full h-full"
              />
              {/* Zoom button */}
              {prod.imagenes?.[imgSel]?.url && (
                <button
                  type="button"
                  className="absolute bottom-2 right-2 bg-white/90 hover:bg-blue-600 hover:text-white text-blue-700 rounded-full p-2 shadow transition"
                  title="Ver imagen grande"
                  onClick={() => setZoomOpen(true)}
                >
                  <FaSearchPlus className="w-5 h-5" />
                </button>
              )}
            </div>
            <div className="flex gap-2 flex-wrap justify-center md:justify-start">
              {prod.imagenes?.map((img, i) => (
                <button
                  key={img.url}
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-lg border-2 ${imgSel === i ? "border-blue-400" : "border-gray-200"} overflow-hidden`}
                  onClick={() => setImgSel(i)}
                  aria-label={`Imagen ${i + 1}`}
                >
                  <img src={img.url} alt={`Miniatura ${i + 1}`} className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          </div>
          {/* Info principal */}
          <div className="flex-1 flex flex-col justify-between md:min-h-[18rem]">
            <div>
              <h1 className="text-lg sm:text-2xl md:text-3xl font-bold text-blue-700 mb-2">{prod.nombre}</h1>
              <div className="text-gray-600 text-base mb-4">{prod.descripcion}</div>
              <div className="flex flex-wrap items-center gap-4 mb-4">
                {prod.oferta ? (
                  <>
                    <span className="text-pink-600 font-bold line-through text-lg">S/ {prod.precio}</span>
                    <span className="text-green-600 font-bold text-xl">Oferta: S/ {prod.oferta}</span>
                  </>
                ) : (
                  <span className="text-pink-600 font-bold text-xl">S/ {prod.precio}</span>
                )}
                {!stockDisponible && (
                  <span className="text-xs text-red-600 font-semibold ml-2">Sin stock</span>
                )}
              </div>
              {/* Variantes */}
              {tieneVariantes && (
                <div className="mb-4">
                  <span className="font-semibold text-gray-700 mr-2">Variante:</span>
                  <select
                    className="mb-4 px-2 py-1 rounded border text-sm"
                    value={varianteSel?.id || ""}
                    onChange={e => {
                      const v = prod.variantes.find(v => v.id === Number(e.target.value));
                      setVarianteSel(v);
                    }}
                  >
                    {prod.variantes.map(v => (
                      <option
                        key={v.id}
                        value={v.id}
                        disabled={v.stock <= 0}
                      >
                        {Object.entries(v.atributos)
                          .map(([k, val]) => `${k}: ${val}`)
                          .join(", ")}
                        {v.stock <= 0 ? " (No disponible)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {/* Categorías */}
              {prod.categoria?.length > 0 && (
                <div className="mb-4">
                  <span className="font-semibold text-gray-700 mr-2">Categorías:</span>
                  {prod.categoria.map((cat, i) => (
                    <span key={cat} className="inline-block px-3 py-1 rounded-full bg-pink-50 text-pink-600 text-xs font-bold mr-2 mb-1 border border-pink-200">{cat}</span>
                  ))}
                </div>
              )}
              {/* Tags */}
              {prod.tags?.length > 0 && (
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-gray-700">Tags:</span>
                  {prod.tags.map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-100 text-gray-600 text-xs font-semibold border border-gray-300">
                      <FaTag className="text-blue-400" /> {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {/* Botón agregar al carrito y volver */}
            <div className="mt-6 flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-blue-600 text-white font-bold shadow hover:bg-blue-700 transition"
                disabled={
                  (tieneVariantes && (!varianteSel || varianteSel.stock <= 0)) ||
                  (!tieneVariantes && prod.stock <= 0)
                }
                onClick={() => {
                  if (tieneVariantes) {
                    agregarProducto({
                      id: prod.id,
                      nombre: prod.nombre,
                      precio: prod.oferta || prod.precio,
                      varianteId: varianteSel.id,
                      atributos: varianteSel.atributos,
                      stock: varianteSel.stock,
                    });
                  } else {
                    agregarProducto({
                      id: prod.id,
                      nombre: prod.nombre,
                      precio: prod.oferta || prod.precio,
                      stock: prod.stock,
                    });
                  }
                }}
              >
                <FaShoppingCart className="text-xl" />
                Agregar al carrito
              </button>
              {/* Mostrar el botón solo en pantallas md y mayores */}
              <button
                onClick={() => navigate(-1)}
                className="hidden md:flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gray-100 text-blue-700 font-bold shadow hover:bg-gray-200 transition"
              >
                <FaArrowLeft />
                Volver
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};