import React, { useState } from "react";
import { useCarritoStore } from "../store/useCarritoStore";
import {
  FaTimes,
  FaTrash,
  FaMinus,
  FaPlus,
  FaShoppingCart,
  FaStore,
  FaHome,
} from "react-icons/fa";
import duahnApi from "../api/DuahnApi";
import Swal from "sweetalert2";

export const DrawerCarrito = ({ abierto, onClose }) => {
  const carrito = useCarritoStore((state) => state.carrito);
  const quitarProducto = useCarritoStore((state) => state.quitarProducto);
  const cambiarCantidad = useCarritoStore((state) => state.cambiarCantidad);
  const limpiarCarrito = useCarritoStore((state) => state.limpiarCarrito);

  const [enviando, setEnviando] = useState(false);

  const total = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [tipoEntrega, setTipoEntrega] = useState("tienda");
  const [direccion, setDireccion] = useState("");

  const handleConfirmarPedido = async () => {
    if (!nombre || !telefono) {
      await Swal.fire({
        title: "Campos requeridos",
        text: "Por favor, completa tu nombre y teléfono.",
        icon: "warning",
        confirmButtonColor: "#3085d6",
      });
      return;
    }
    setEnviando(true);
    try {
      // 1. Obtén el número de WhatsApp desde tu API
      const wspRes = await duahnApi.get("publica/numero-carrito");
      const numeroWsp =
        Array.isArray(wspRes.data?.numerosCarrito) &&
        wspRes.data.numerosCarrito.length > 0
          ? wspRes.data.numerosCarrito[0].numero
          : "51953307699"; // fallback si no hay dato

      // 2. Guarda el pedido en la base de datos
      const pedido = {
        cliente: {
          nombre,
          telefono,
          plataforma: "web",
          tipoEntrega,
          ...(tipoEntrega === "delivery" && { direccion }),
        },
        productos: carrito.map(({ id, varianteId, cantidad }) => ({
          id,
          varianteId,
          cantidad,
        })),
      };

      // Mostrar por consola lo que se envía
      console.log("Pedido enviado:", pedido);

      await duahnApi.post("/pedidos", pedido);

      // 3. Arma el mensaje para WhatsApp
      const resumen = carrito
        .map((item) => {
          let detalles = item.nombre;
          if (item.atributos && typeof item.atributos === "object") {
            detalles +=
              " | " +
              Object.entries(item.atributos)
                .map(([k, v]) => `${k}: ${v}`)
                .join(" | ");
          }
          return `- ${detalles} x${item.cantidad} (S/ ${parseFloat(item.precio).toFixed(2)})`;
        })
        .join("\n");

      const tipoEntregaTexto =
        tipoEntrega === "delivery"
          ? "🛵 Envío a domicilio"
          : "🏬 Recoger en tienda";

      const mensaje = `${tipoEntregaTexto}\nHola, quiero hacer un pedido:\n${resumen}\nTotal: S/ ${total.toFixed(
        2
      )}\nNombre: ${nombre}\nTeléfono: ${telefono}${
        tipoEntrega === "delivery" ? `\nDirección: ${direccion}` : ""
      }`;

      // 4. Espera confirmación antes de redirigir a WhatsApp
      await Swal.fire({
        title: "Pedido enviado",
        text: "Tu pedido fue enviado correctamente.",
        icon: "success",
        confirmButtonText: "Ir a WhatsApp",
        allowOutsideClick: false,
        allowEscapeKey: false,
      });

      limpiarCarrito();
      onClose();

      // Redirige a WhatsApp después de confirmar
      const numeroWspLimpio = numeroWsp.replace("+", "");
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const url = isMobile
        ? `https://wa.me/${numeroWspLimpio}?text=${encodeURIComponent(mensaje)}`
        : `https://web.whatsapp.com/send?phone=${numeroWspLimpio}&text=${encodeURIComponent(mensaje)}`;

      if (isMobile) {
        window.location.href = url;
      } else {
        window.open(url, "_blank");
        window.location.reload();
      }
    } catch (error) {
      await Swal.fire({
        title: "Error",
        text: "Hubo un error al enviar el pedido. Intenta nuevamente.",
        icon: "error",
        confirmButtonColor: "#3085d6",
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white shadow-2xl z-50 transition-transform duration-300 flex flex-col ${
        abierto ? "translate-x-0" : "translate-x-full"
      }`}
      style={{ maxWidth: "100vw" }}
    >
      <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-500 to-pink-400">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <FaShoppingCart /> Tu carrito
        </h2>
        <button onClick={onClose}>
          <FaTimes className="w-6 h-6 text-white" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-2 sm:p-4">
        {carrito.length === 0 ? (
          <div className="text-center text-gray-500 mt-10">
            Tu carrito está vacío 🛒
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {carrito.map((item, idx) => (
              <div
                key={item.id + (item.varianteId || "") + idx}
                className="flex items-center justify-between rounded-lg bg-gray-50 shadow-sm px-2 py-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-blue-700 truncate">
                    {item.nombre}
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500 mt-1">
                    {item.atributos &&
                      Object.entries(item.atributos).map(([k, v]) => (
                        <span key={k}>
                          {k}: {v}
                        </span>
                      ))}
                  </div>
                  <div className="text-sm text-pink-600 font-bold mt-1">
                    S/ {(parseFloat(item.precio) * item.cantidad).toFixed(2)}
                  </div>
                  <div className="flex items-center mt-2 gap-2">
                    <button
                      onClick={() =>
                        cambiarCantidad(
                          item.id,
                          Math.max(1, item.cantidad - 1),
                          item.varianteId,
                          item.stock
                        )
                      }
                      className="p-1 rounded-full bg-blue-100 hover:bg-blue-200"
                    >
                      <FaMinus className="w-4 h-4" />
                    </button>
                    <span className="px-2 font-bold">{item.cantidad}</span>
                    <button
                      onClick={() =>
                        cambiarCantidad(
                          item.id,
                          item.cantidad + 1,
                          item.varianteId,
                          item.stock
                        )
                      }
                      className="p-1 rounded-full bg-blue-100 hover:bg-blue-200"
                    >
                      <FaPlus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => quitarProducto(item.id, item.varianteId)}
                  className="p-2 rounded-full hover:bg-red-100 ml-2"
                  title="Quitar"
                >
                  <FaTrash className="w-5 h-5 text-red-500" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      {carrito.length > 0 && (
        <div className="p-2 sm:p-4 border-t bg-white space-y-2">
          <input
            type="text"
            placeholder="Tu nombre"
            className="w-full border rounded px-3 py-2 mb-2"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
          <input
            type="tel"
            placeholder="Tu teléfono"
            className="w-full border rounded px-3 py-2 mb-2"
            value={telefono}
            onChange={(e) => {
              const soloNumeros = e.target.value.replace(/\D/g, "");
              setTelefono(soloNumeros);
            }}
          />
          <div className="flex gap-2 mb-2">
            <button
              onClick={() => setTipoEntrega("tienda")}
              className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                tipoEntrega === "tienda"
                  ? "bg-gradient-to-r from-blue-500 to-pink-400 text-white shadow-md"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <FaStore className="w-5 h-5" />
              Recoger en tienda
            </button>
            <button
              onClick={() => setTipoEntrega("delivery")}
              className={`flex-1 px-4 py-2 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                tipoEntrega === "delivery"
                  ? "bg-gradient-to-r from-blue-500 to-pink-400 text-white shadow-md"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              <FaHome className="w-5 h-5" />
              Envío a domicilio
            </button>
          </div>
          {tipoEntrega === "delivery" && (
            <input
              type="text"
              placeholder="Dirección"
              className="w-full border rounded px-3 py-2 mb-2"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
            />
          )}
          <div className="flex justify-between font-bold text-lg mb-3">
            <span>Total:</span>
            <span className="text-pink-600">S/ {total.toFixed(2)}</span>
          </div>
          <button
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-pink-400 text-white rounded-lg font-semibold mb-2"
            disabled={carrito.length === 0 || enviando}
            onClick={handleConfirmarPedido}
          >
            {enviando ? "Enviando..." : "Confirmar pedido"}
          </button>
          <button
            className="w-full py-2 text-blue-600 hover:underline"
            onClick={limpiarCarrito}
            disabled={carrito.length === 0}
          >
            Vaciar carrito
          </button>
        </div>
      )}
    </div>
  );
};
