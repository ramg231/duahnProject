import { create } from "zustand";

export const useCarritoStore = create((set) => ({
  carrito: [],
  agregarProducto: (nuevo) =>
    set((state) => {
      // Busca si ya existe el producto con esa variante
      const existe = state.carrito.find(
        (p) =>
          p.id === nuevo.id &&
          (p.varianteId || "") === (nuevo.varianteId || "")
      );
      // Determina el stock máximo permitido para esta variante
      // Si ya existe en el carrito, usa el stock guardado en el carrito, sino usa el del nuevo
      const stockMax = existe?.stock ?? nuevo.stock ?? 1;

      if (existe) {
        // Si existe, suma la cantidad solo si no supera el stock
        if ((existe.cantidad || 1) < stockMax) {
          return {
            carrito: state.carrito.map((p) =>
              p.id === nuevo.id &&
              (p.varianteId || "") === (nuevo.varianteId || "")
                ? { ...p, cantidad: (p.cantidad || 1) + 1 }
                : p
            ),
          };
        }
        // Si ya está al máximo, no agrega más
        return { carrito: state.carrito };
      }
      // Si no existe, lo agrega como nuevo ítem (solo si hay stock)
      if (stockMax > 0) {
        return {
          carrito: [
            ...state.carrito,
            { ...nuevo, cantidad: 1, stock: nuevo.stock }, // Asegura guardar el stock en el carrito
          ],
        };
      }
      return { carrito: state.carrito };
    }),
  quitarProducto: (id, varianteId) =>
    set((state) => ({
      carrito: state.carrito.filter(
        (p) => !(p.id === id && (p.varianteId || "") === (varianteId || ""))
      ),
    })),
  cambiarCantidad: (id, cantidad, varianteId, stockMax) =>
    set((state) => ({
      carrito: state.carrito.map((p) => {
        // Usa el stock guardado en el carrito si no se pasa stockMax
        const max = stockMax ?? p.stock ?? 1;
        return p.id === id && (p.varianteId || "") === (varianteId || "")
          ? { ...p, cantidad: Math.max(1, Math.min(cantidad, max)) }
          : p;
      }),
    })),
  limpiarCarrito: () => set({ carrito: [] }),
}));