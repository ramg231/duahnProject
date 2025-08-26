import React from "react";
import duahnApi from "../../api/DuahnApi";

export const Reportes = () => {
  // Descargar reporte de inventario de productos usando duahnApi
  const descargarReporteStock = async () => {
    try {
      const response = await duahnApi.get("/productos/reporte-stock", {
        responseType: "blob",
      });
      // Crear un enlace para descargar el archivo
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "reporte_stock.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert("No se pudo descargar el reporte.");
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-blue-800">Reportes</h2>
      <div className="flex flex-col gap-4">
        <button
          onClick={descargarReporteStock}
          className="bg-gradient-to-r from-blue-500 to-pink-400 text-white px-6 py-3 rounded-lg font-semibold shadow hover:scale-105 transition"
        >
          Descargar reporte de inventario (Excel)
        </button>
        {/* Aquí puedes agregar más botones para otros reportes */}
      </div>
    </div>
  );
};
