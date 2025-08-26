import { Dialog } from "@headlessui/react";

export const ConfirmDialog = ({ open, onClose, onConfirm, message }) => (
  <Dialog open={open} onClose={onClose} className="relative z-50">
    <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
    <div className="fixed inset-0 flex items-center justify-center p-4">
      <Dialog.Panel className="bg-white rounded-xl shadow p-6 w-full max-w-xs">
        <Dialog.Title className="font-bold mb-4">Confirmar</Dialog.Title>
        <p className="mb-4">{message}</p>
        <div className="flex gap-2 justify-end">
          <button className="bg-gray-300 px-4 py-2 rounded" onClick={onClose}>
            Cancelar
          </button>
          <button className="bg-red-600 text-white px-4 py-2 rounded" onClick={onConfirm}>
            Eliminar
          </button>
        </div>
      </Dialog.Panel>
    </div>
  </Dialog>
);
