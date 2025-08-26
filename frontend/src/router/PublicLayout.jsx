// src/router/PublicLayout.jsx
 
import { Outlet } from "react-router-dom";
 
import { useState } from "react";
import { DrawerCarrito } from "../components/DrawerCarrito";
import { FaShoppingCart } from "react-icons/fa";
import { useCarritoStore } from "../store/useCarritoStore";

export const PublicLayout = () => {
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const carrito = useCarritoStore((state) => state.carrito);
   return (
    <>
      <Outlet />
      {/* Botón flotante del carrito */}
      <button
        onClick={() => setCarritoAbierto(true)}
        className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-pink-500 via-blue-400 to-blue-700 text-white rounded-full shadow-lg p-4 flex items-center gap-2 hover:bg-blue-700 transition"
      >
        <FaShoppingCart className="text-2xl" />
        {carrito.length > 0 && (
          <span className="ml-2 bg-white text-blue-600 rounded-full px-2 py-1 text-xs font-bold">
            {carrito.length}
          </span>
        )}
      </button>
      <DrawerCarrito abierto={carritoAbierto} onClose={() => setCarritoAbierto(false)} />
    </>
  
  );
};
