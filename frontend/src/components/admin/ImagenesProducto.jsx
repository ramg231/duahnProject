import React, { useEffect, useState } from "react";
import duahnApi from "../../api/DuahnApi";
import Swal from "sweetalert2";
import { Dialog, DialogPanel } from "@headlessui/react";
import { useDropzone } from "react-dropzone";
import { FaPlus } from "react-icons/fa";

export const ImagenesProducto = ({ productoId }) => {
  const [imagenes, setImagenes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [zoomImg, setZoomImg] = useState(null);
  const [openUpload, setOpenUpload] = useState(false);

  // Cargar imágenes del producto
  useEffect(() => {
    if (!productoId) return;
    setLoading(true);
    duahnApi
      .get(`/img/buscarv/${productoId}`)
      .then(res => setImagenes(res.data.imagenes || []))
      .catch(() => setImagenes([]))
      .finally(() => setLoading(false));
  }, [productoId]);

  // Cambiar imagen principal
  const setPrincipal = async (imgId) => {
    try {
      await duahnApi.put(`/img/setprincipal/${imgId}`);
      const res = await duahnApi.get(`/img/buscarv/${productoId}`);
      setImagenes(res.data.imagenes || []);
      Swal.fire("¡Listo!", "Imagen principal actualizada.", "success");
    } catch (e) {
      Swal.fire("Error", "Error al cambiar imagen principal", "error");
    }
  };

  // Eliminar imagen
  const eliminarImagen = async (imgId) => {
    const result = await Swal.fire({
      title: "¿Eliminar esta imagen?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar"
    });
    if (!result.isConfirmed) return;
    try {
      await duahnApi.delete(`/img/imgdelete/${imgId}`);
      setImagenes(imagenes.filter(img => img.id !== imgId));
      Swal.fire("Eliminada", "La imagen fue eliminada.", "success");
    } catch (e) {
      Swal.fire("Error", "Error al eliminar imagen", "error");
    }
  };

  // Subir imágenes
  const handleUpload = async (e) => {
    e && e.preventDefault();
    if (!files.length) return;
    const formData = new FormData();
    files.forEach(f => formData.append("imagenes", f));
    setUploading(true);
    try {
      await duahnApi.post(
        `/img/productos/${productoId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setFiles([]);
      setOpenUpload(false);
      // Recargar imágenes
      const res = await duahnApi.get(`/img/buscarv/${productoId}`);
      setImagenes(res.data.imagenes || []);
      Swal.fire("¡Listo!", "Imágenes subidas correctamente.", "success");
    } catch (err) {
      Swal.fire("Error", "Error al subir imágenes", "error");
    } finally {
      setUploading(false);
    }
  };

  // Dropzone config
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [] },
    multiple: true,
    onDrop: acceptedFiles => setFiles(Array.from(acceptedFiles)),
  });

  if (!productoId) return null;

  return (
    <div className="mt-8 relative">
      <h3 className="font-bold mb-2">Imágenes del producto</h3>
      {loading ? (
        <div className="text-blue-500">Cargando imágenes...</div>
      ) : (
        <div className="flex flex-wrap gap-4 mt-6 items-end">
          {/* Renderiza imágenes */}
          {imagenes.map(img => (
            <div key={img.id} className="relative border rounded-lg p-2 bg-white shadow hover:shadow-lg transition">
              <img
                src={img.url}
                alt=""
                className="w-32 h-32 object-cover rounded mb-2 cursor-pointer border-2 border-transparent hover:border-blue-400"
                onClick={() => setZoomImg(img.url)}
                title="Click para ver grande"
              />
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={img.principal}
                  onChange={() => setPrincipal(img.id)}
                  disabled={img.principal}
                  title="Marcar como principal"
                />
                <span className="text-xs font-semibold text-blue-600">
                  {img.principal ? "Principal" : ""}
                </span>
                <button
                  className="ml-2 text-red-500 hover:text-red-700 text-xs"
                  onClick={() => eliminarImagen(img.id)}
                  title="Eliminar imagen"
                >
                  Eliminar
                </button>
              </div>
              <div className="text-xs text-gray-400">Orden: {img.orden}</div>
            </div>
          ))}
          {/* Botón "+" al final de la galería o solo si no hay imágenes */}
          <button
            type="button"
            className="border-2 border-dashed border-blue-400 bg-blue-50 hover:bg-blue-100 text-blue-600 flex flex-col items-center justify-center rounded-lg w-32 h-32 transition cursor-pointer"
            title="Agregar imágenes"
            onClick={() => setOpenUpload(true)}
            style={{ minWidth: 128, minHeight: 128 }}
          >
            <FaPlus size={32} />
            <span className="text-xs mt-2">Agregar</span>
          </button>
        </div>
      )}

      {/* Modal para subir imágenes */}
      <Dialog open={openUpload} onClose={() => setOpenUpload(false)} className="relative z-50">
        <div className="fixed inset-0 flex w-screen items-center justify-center p-4 bg-black/70">
          <DialogPanel className="relative max-w-lg w-full bg-white rounded-lg shadow-xl p-6 flex flex-col items-center">
            <h4 className="font-bold text-lg mb-4">Agregar imágenes</h4>
            <form onSubmit={handleUpload} className="w-full">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-6 mb-4 flex flex-col items-center justify-center cursor-pointer transition ${
                  isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
                }`}
              >
                <input {...getInputProps()} />
                {isDragActive ? (
                  <p className="text-blue-600">Suelta las imágenes aquí...</p>
                ) : files.length > 0 ? (
                  <ul className="text-sm text-gray-700">
                    {files.map((file, i) => (
                      <li key={i}>{file.name}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">Arrastra imágenes aquí o haz clic para seleccionar</p>
                )}
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-700"
                  onClick={() => setOpenUpload(false)}
                  disabled={uploading}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60"
                  disabled={uploading || !files.length}
                >
                  {uploading ? "Subiendo..." : "Subir"}
                </button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </Dialog>

      {/* Modal de zoom usando DialogPanel */}
      <Dialog open={!!zoomImg} onClose={() => setZoomImg(null)} className="relative z-50">
        <div className="fixed inset-0 flex w-screen items-center justify-center p-4 bg-black/70">
          <DialogPanel className="relative max-w-2xl w-full bg-white rounded-lg shadow-xl p-4 flex flex-col items-center">
            <img
              src={zoomImg}
              alt="Zoom"
              className="max-w-full max-h-[80vh] rounded-lg"
            />
            <button
              className="absolute top-2 right-2 text-gray-700 hover:text-red-500 text-2xl font-bold"
              onClick={() => setZoomImg(null)}
              title="Cerrar"
            >
              ×
            </button>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
};