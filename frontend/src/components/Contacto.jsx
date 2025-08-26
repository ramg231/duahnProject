import { useState, useEffect } from "react";
import { Dialog } from "@headlessui/react";
import { FaWhatsapp, FaEnvelope, FaPhone, FaMapMarkerAlt, FaAddressBook, FaFacebook, FaInstagram, FaTiktok  } from "react-icons/fa";
 
import duahnApi from "../api/DuahnApi";

export const Contacto = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [contactos, setContactos] = useState({});

  useEffect(() => {
    const fetchContactos = async () => {
      try {
        const { data } = await duahnApi.get("/publica/contactos");
        setContactos(data || {});
      } catch {
        setContactos({});
      }
    };
    fetchContactos();
  }, []);

  const renderContactos = () => (
    <>
      {/* WhatsApp */}
      {contactos?.whatsapp?.map((wsp, i) => {
        const wspNumber = (wsp.valor || wsp.nombre || "").replace(/[^\d]/g, "");
        const wspText = wsp.valor || wsp.nombre || "";
        const wspUrl = `https://wa.me/${wspNumber}`;
        return (
          <div className="flex items-center mb-2" key={"wsp"+i}>
            <FaWhatsapp className="mr-2 text-green-500" />
            <a
              href={wspUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              {wspText}
            </a>
          </div>
        );
      })}
      {/* Email */}
      {contactos?.email?.map((mail, i) => (
        <div className="flex items-center mb-2" key={"mail"+i}>
          <FaEnvelope className="mr-2 text-blue-500" />
          <span>{mail.nombre || mail.valor || mail}</span>
        </div>
      ))}
      {/* Facebook */}
      {contactos?.facebook?.map((fb, i) => (
        <div className="flex items-center mb-2" key={"fb"+i}>
          <FaFacebook className="mr-2 text-blue-700" />
          <a href={fb.url} target="_blank" rel="noopener noreferrer" className="underline">{fb.nombre}</a>
        </div>
      ))}
      {/* Instagram */}
      {contactos?.instagram?.map((ig, i) => (
        <div className="flex items-center mb-2" key={"ig"+i}>
          <FaInstagram className="mr-2 text-pink-500" />
          <a href={ig.url} target="_blank" rel="noopener noreferrer" className="underline">{ig.nombre}</a>
        </div>
      ))}
      {/* TikTok */}
      {contactos?.tiktok?.map((tt, i) => (
        <div className="flex items-center mb-2" key={"tt"+i}>
          <FaTiktok className="mr-2 text-black" />
          <a href={tt.url} target="_blank" rel="noopener noreferrer" className="underline">{tt.nombre}</a>
        </div>
      ))}
      {/* Teléfonos */}
      {contactos?.phone?.map((tel, i) => (
        <div className="flex items-center mb-2" key={"tel"+i}>
          <FaPhone className="mr-2 text-gray-500" />
          <span>{tel.nombre || tel.valor || tel}</span>
        </div>
      ))}
      {/* Direcciones */}
      {contactos?.address?.map((dir, i) => (
        <div className="flex items-center mb-2" key={"dir"+i}>
          <FaMapMarkerAlt className="mr-2 text-red-500" />
          <a href={dir.url || dir.maps} target="_blank" rel="noopener noreferrer" className="underline">{dir.nombre}</a>
        </div>
      ))}
    </>
  );

  return (
    <div>
      {/* Desktop view */}
      <div className="hidden md:block">
        <div className="bg-white rounded-xl shadow p-3 sm:p-6 w-full max-w-xs">
          <h3 className="font-bold mb-4">ENTRA EN CONTACTO</h3>
          {renderContactos()}
        </div>
      </div>
      {/* Mobile view */}
      <div className="block md:hidden">
        <button
          className="flex items-center gap-2 bg-gradient-to-r from-pink-500 via-blue-400 to-blue-700 text-white px-5 py-2.5 rounded-xl shadow-lg font-semibold hover:scale-105 hover:shadow-xl transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-pink-400"
          onClick={() => setIsOpen(true)}
        >
          <FaAddressBook className="text-lg drop-shadow" />
          <span className="tracking-wide">Contacto</span>
        </button>
        <Dialog open={isOpen} onClose={() => setIsOpen(false)} className="relative z-50">
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Dialog.Panel className="bg-white rounded-xl shadow p-6 w-full max-w-xs">
              <Dialog.Title className="font-bold mb-4">ENTRA EN CONTACTO</Dialog.Title>
              {renderContactos()}
              <button
                className="mt-4 w-full bg-blue-600 text-white py-2 rounded"
                onClick={() => setIsOpen(false)}
              >
                Cerrar
              </button>
            </Dialog.Panel>
          </div>
        </Dialog>
      </div>
    </div>
  );
};