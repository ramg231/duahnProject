import React, { useState, useEffect, useRef } from "react";
import { ImagenesProducto } from "../../components/admin/ImagenesProducto";
import { Combobox, Transition } from "@headlessui/react";
import { FaSearch } from "react-icons/fa";
import duahnApi from "../../api/DuahnApi";

export const SubirImagenes = () => {
  const [query, setQuery] = useState("");
  const [productos, setProductos] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const timeoutRef = useRef();

  // Buscar productos async cuando cambia el query
  useEffect(() => {
    if (!query) {
      setProductos([]);
      return;
    }
    setLoading(true);
    // Debounce para evitar muchas llamadas
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      duahnApi
        .get("/img/buscar", {
          params: { nombre: query },
        })
        .then((res) => setProductos(res.data || []))
        .catch(() => setProductos([]))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timeoutRef.current);
  }, [query]);

  return (
    <div className="max-w-md mx-auto mt-10">
      <h2 className="text-xl font-bold mb-4">Buscar producto por nombre</h2>
      <Combobox value={selected} onChange={setSelected}>
        <div className="relative">
          <div className="relative w-full cursor-default overflow-hidden rounded-lg bg-white border border-gray-300 text-left shadow focus:outline-none focus:ring-2 focus:ring-blue-400">
            <Combobox.Input
              className="w-full border-none py-2 pl-10 pr-10 text-gray-900 focus:ring-0 outline-none"
              displayValue={(prod) => prod?.nombre || ""}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Escribe el nombre del producto..."
              autoComplete="off"
            />
            <span className="absolute inset-y-0 left-2 flex items-center text-gray-400">
              <FaSearch />
            </span>
            {loading && (
              <span className="absolute inset-y-0 right-3 flex items-center text-xs text-blue-500">
                Buscando...
              </span>
            )}
          </div>
          <Transition
            as={React.Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
            afterLeave={() => setProductos([])}
          >
            <Combobox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-lg bg-white py-1 text-base shadow-lg ring-1 ring-black/5 z-10">
              {productos.length === 0 && query && !loading ? (
                <div className="cursor-default select-none px-4 py-2 text-gray-500">
                  No se encontraron productos.
                </div>
              ) : (
                productos.map((prod) => (
                  <Combobox.Option
                    key={prod.id}
                    value={prod}
                    className={({ active }) =>
                      `relative cursor-pointer select-none py-2 pl-10 pr-4 ${
                        active ? "bg-blue-100 text-blue-900" : "text-gray-900"
                      }`
                    }
                  >
                    {({ selected, active }) => (
                      <>
                        <span
                          className={`block truncate ${
                            selected ? "font-semibold" : ""
                          }`}
                        >
                          {prod.nombre}{" "}
                          <span className="text-xs text-gray-400">
                            #{prod.id}
                          </span>
                        </span>
                        {selected ? (
                          <span
                            className={`absolute inset-y-0 left-0 flex items-center pl-3 text-blue-600`}
                          >
                            ✓
                          </span>
                        ) : null}
                      </>
                    )}
                  </Combobox.Option>
                ))
              )}
            </Combobox.Options>
          </Transition>
        </div>
      </Combobox>
      {selected && (
        <>
          <div className="mt-4 text-sm text-gray-700">
            <span className="font-semibold">Seleccionado:</span> {selected.nombre}{" "}
            (ID: {selected.id})
          </div>
          <ImagenesProducto productoId={selected.id} />
   </>
      )}
    </div>
  );
};