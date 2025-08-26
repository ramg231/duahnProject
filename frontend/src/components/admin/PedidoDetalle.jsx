import React, { useEffect, useState } from "react";
import duahnApi from "../../api/DuahnApi";
import { Dialog, Transition } from "@headlessui/react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import autoTable from "jspdf-autotable";

export const PedidoDetalle = ({ idPedido, nombreCliente, direccion,celular, onClose }) => {
  const [detalles, setDetalles] = useState([]);
  const [loading, setLoading] = useState(false);
 
  useEffect(() => {
    const fetchDetalles = async () => {
      setLoading(true);
      try {
        const { data } = await duahnApi.get(`/pedidos/det/${idPedido}`);
        setDetalles(data.detalles || []);
      } catch (e) {
        setDetalles([]);
      }
      setLoading(false);
    };
    fetchDetalles();
  }, [idPedido]);

  const total = detalles.reduce((acc, d) => acc + Number(d.subtotal), 0);

const generarPDF = () => {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  // ===== ENCABEZADO =====
  doc.setFillColor(41, 128, 185);
  doc.rect(0, 0, 210, 25, "F"); // rectángulo azul arriba
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text(`Pedido #${idPedido}`, 105, 16, { align: "center" });

  // ===== INFORMACIÓN DEL CLIENTE =====
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setDrawColor(200, 200, 200);
  doc.rect(10, 35, 190, 25); // recuadro gris claro
  doc.text(`Cliente: ${nombreCliente}`, 15, 45);
  let y = 53;
  if (celular && direccion) {
    doc.text(`Celular: ${celular} - Dirección: ${direccion}`, 15, y);
    y += 8;
  } else if (celular) {
    doc.text(`Celular: ${celular}`, 15, y);
    y += 8;
  } else if (direccion) {
    doc.text(`Dirección: ${direccion}`, 15, y);
    y += 8;
  }

  // ===== TABLA DE DETALLES =====
  autoTable(doc, {
    startY: 70,
    head: [["Producto", "Variante", "Cant.", "Precio", "Subtotal"]],
    body: detalles.map(d => [
      d.nombre_producto,
      d.atributos ? Object.entries(d.atributos).map(([k, v]) => `${k}: ${v}`).join("\n") : "-",
      d.cantidad,
      `S/ ${Number(d.precio_unitario).toFixed(2)}`,
      `S/ ${Number(d.subtotal).toFixed(2)}`
    ]),
    theme: "striped",
    headStyles: {
      fillColor: [41, 128, 185],
      textColor: 255,
      fontSize: 11,
      halign: "center"
    },
    bodyStyles: {
      fontSize: 10,
      valign: "middle"
    },
    alternateRowStyles: {
      fillColor: [240, 240, 240]
    },
    columnStyles: {
      0: { cellWidth: 55 },
      1: { cellWidth: 40 },
      2: { cellWidth: 15, halign: "center" },
      3: { cellWidth: 30, halign: "right" },
      4: { cellWidth: 30, halign: "right" }
    },
    styles: {
      overflow: "linebreak",
      cellPadding: 3
    }
  });

  // ===== TOTAL =====
  doc.setFontSize(14);
  doc.setTextColor(41, 128, 185);
  doc.setFont("helvetica", "bold");
  doc.text(`Total: S/ ${total.toFixed(2)}`, 195, doc.lastAutoTable.finalY + 15, {
    align: "right"
  });

  // ===== PIE DE PÁGINA =====
  doc.setFontSize(10);
  doc.setTextColor(150);
  doc.text("Gracias por su compra", 105, 290, { align: "center" });

  doc.save(`pedido_${idPedido}.pdf`);
};


  return (
    <Transition show={true} as={React.Fragment}>
      <Dialog as="div" className="fixed inset-0 z-50 overflow-y-auto" onClose={onClose}>
        <div className="flex items-center justify-center min-h-screen px-4 bg-black bg-opacity-30">
          <Dialog.Panel className="bg-white rounded-xl shadow-xl w-full max-w-md mx-auto p-0">
            <div className="border-b px-6 py-4 flex justify-between items-center">
              <Dialog.Title className="font-bold text-lg text-blue-800">
                 Pedido #{idPedido}
              </Dialog.Title>
              <button
                className="text-red-500 text-2xl font-bold hover:text-red-700"
                onClick={onClose}
                title="Cerrar"
              >
                ×
              </button>
            </div>
            <div className="px-6 py-2 text-blue-700 font-semibold">
              Cliente: {nombreCliente}
              {direccion && (
                <div className="text-sm text-gray-600 font-normal mt-1">
                  Dirección: {direccion}
                </div>
              )}
            </div>
            <div className="px-6 py-4">
              {loading ? (
                <div className="text-blue-500 text-center py-4">Cargando...</div>
              ) : detalles.length === 0 ? (
                <div className="text-gray-400 text-center py-4">No hay detalles.</div>
              ) : (
                <div>
                  <table className="w-full text-sm mb-4">
                    <thead>
                      <tr className="bg-blue-50 text-blue-800">
                        <th className="py-2 px-2 text-left font-semibold">Producto</th>
                        <th className="py-2 px-2 text-left font-semibold">Variante</th>
                        <th className="py-2 px-2 text-center font-semibold">Cant.</th>
                        <th className="py-2 px-2 text-right font-semibold">Precio</th>
                        <th className="py-2 px-2 text-right font-semibold">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detalles.map((d, i) => (
                        <tr key={i} className="border-b last:border-b-0">
                          <td className="py-2 px-2">{d.nombre_producto}</td>
                          <td className="py-2 px-2 text-xs text-gray-600">
                            {d.atributos
                              ? Object.entries(d.atributos).map(([k, v]) => `${k}: ${v}`).join(", ")
                              : "-"}
                          </td>
                          <td className="py-2 px-2 text-center">{d.cantidad}</td>
                          <td className="py-2 px-2 text-right">S/ {Number(d.precio_unitario).toFixed(2)}</td>
                          <td className="py-2 px-2 text-right font-semibold text-blue-700">
                            S/ {Number(d.subtotal).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="flex justify-end items-center border-t pt-2">
                    <span className="text-base font-bold text-blue-900">
                      Total:&nbsp;S/ {total.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-end mt-4">
                    <button
                      className="bg-green-500 text-white px-4 py-2 rounded shadow hover:bg-green-600 transition"
                      onClick={generarPDF}
                    >
                      Descargar PDF
                    </button>
                  </div>
                </div>
              )}
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </Transition>
  );
}