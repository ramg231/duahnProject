import React from "react";
import { ContactosCrud } from "../../components/admin/ContactosCrud";
import { WhatsAppConfig } from "../../components/admin/WhatsAppConfig";

export const ContactosAdmin = () => {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-4">Gestión de Contactos</h2>
      <ContactosCrud />
      <div className="my-8" />
      <WhatsAppConfig />
    </div>
  );
};