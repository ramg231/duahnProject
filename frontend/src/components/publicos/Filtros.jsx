import { useEffect, useState } from "react";
  import { Listbox, Transition } from "@headlessui/react";
  import {
    FaSearch,
    FaTimes,
    FaThLarge,
    FaList,
    FaChevronDown,
    FaSortAlphaDown,
    FaSortAmountDown,
  } from "react-icons/fa";

  const ordenes = [
    { value: "precio_asc", label: "Precio más bajo" },
    { value: "precio_desc", label: "Precio más alto" },
    { value: "nombre_asc", label: "A-Z" },
    { value: "nombre_desc", label: "Z-A" },
  ];

  export const Filtros = ({
    categoria,
    setCategoria,
    q,
    setQ,
    categoriasAll,
    vista,
    setVista,
    orden,
    setOrden,
  }) => {
    const [input, setInput] = useState(q || "");

    // Actualiza el input cuando cambia q externo
    useEffect(() => {
      setInput(q || "");
    }, [q]);

    return (
      <div>
        {/* Filtro de categorías y buscador SIN sticky */}
        <div className="flex flex-col sm:flex-row w-full gap-3 backdrop-blur-sm pb-2">
          {/* Buscador arriba SOLO en móvil */}
          <div className="flex w-full flex-col gap-2 sm:hidden">
            <div className="flex items-center w-full justify-center">
              <div className="flex items-center bg-white border border-gray-200 rounded-xl pl-2 pr-1 py-1 w-full max-w-xs h-11 shadow">
                <input
                  type="text"
                  className="flex-1 bg-transparent outline-none pl-1 pr-0 w-24 h-10"
                  placeholder="Buscar"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setQ(input);
                  }}
                />
                <button
                  type="button"
                  className="p-1 hover:bg-blue-100 rounded transition"
                  onClick={() => setQ(input)}
                  aria-label="Buscar"
                >
                  <FaSearch />
                </button>
                {input && (
                  <button
                    type="button"
                    className="p-2 hover:bg-red-100 rounded transition"
                    onClick={() => {
                      setInput("");
                      setQ("");
                    }}
                    aria-label="Limpiar"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            </div>
            {/* Categoría y ordenamiento juntos debajo del buscador */}
            <div className="flex w-full gap-2">
              <div className="flex items-center flex-1">
                <select
                  className="border border-gray-200 rounded-xl px-2 py-2 bg-white shadow focus:outline-none focus:ring-2 focus:ring-blue-300 w-full text-xs"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                >
                  <option value="all">Todos</option>
                  {categoriasAll.map((cat) => (
                    <option key={cat.id} value={String(cat.id)}>
                      {cat.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center flex-1 justify-end">
                <select
                  className="border border-gray-200 rounded-xl px-2 py-2 bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200 shadow focus:outline-none focus:ring-2 focus:ring-blue-300 w-full text-xs"
                  value={orden}
                  onChange={(e) => setOrden(e.target.value)}
                >
                  {ordenes.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          {/* Pantalla grande: todo en una fila */}
          <div className="hidden sm:flex w-full flex-row gap-3">
            <div className="flex items-center flex-1">
              <select
                className="border border-gray-200 rounded-xl px-2 py-2 bg-white shadow focus:outline-none focus:ring-2 focus:ring-blue-300 w-48 text-sm"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
              >
                <option value="all">Todos</option>
                {categoriasAll.map((cat) => (
                  <option key={cat.id} value={String(cat.id)}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center flex-1 justify-center">
              <div className="flex items-center bg-white border border-gray-200 rounded-xl pl-2 pr-1 py-1 w-full max-w-xs h-11 shadow">
                <input
                  type="text"
                  className="flex-1 bg-transparent outline-none pl-1 pr-0 w-24 h-10"
                  placeholder="Nombre"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setQ(input);
                  }}
                />
                <button
                  type="button"
                  className="p-1 hover:bg-blue-100 rounded transition"
                  onClick={() => setQ(input)}
                  aria-label="Buscar"
                >
                  <FaSearch />
                </button>
                {input && (
                  <button
                    type="button"
                    className="p-2 hover:bg-red-100 rounded transition"
                    onClick={() => {
                      setInput("");
                      setQ("");
                    }}
                    aria-label="Limpiar"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center flex-1 justify-end">
              <select
                className="border border-gray-200 rounded-xl px-2 py-2 bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200 shadow focus:outline-none focus:ring-2 focus:ring-blue-300 w-40 text-sm"
                value={orden}
                onChange={(e) => setOrden(e.target.value)}
              >
                {ordenes.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="w-full flex justify-end gap-2 mt-6 sm:mt-0 mb-8">
          <button
            type="button"
            className={`p-2 rounded-lg border ${
              vista === "grid"
                ? "bg-blue-100 border-blue-400"
                : "bg-white border-gray-200"
            } transition`}
            title="Vista de cuadrícula"
            onClick={() => setVista("grid")}
          >
            <FaThLarge />
          </button>
          <button
            type="button"
            className={`p-2 rounded-lg border ${
              vista === "list"
                ? "bg-blue-100 border-blue-400"
                : "bg-white border-gray-200"
            } transition`}
            title="Vista de lista"
            onClick={() => setVista("list")}
          >
            <FaList />
          </button>
        </div>
      </div>
    );
  };
