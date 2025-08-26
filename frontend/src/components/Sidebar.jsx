import { useState } from "react";
import {
  FaSignOutAlt,
  FaTachometerAlt,
  FaUser,
  FaAddressBook,
  FaTags,
  FaBoxOpen,
  FaImages,
  FaClipboardList,
  FaListAlt,
  FaShoppingBag,
  FaUserShield,
  FaShieldAlt,
  FaClipboardCheck,
  FaBars,
  FaTruck,
  FaStore,
  FaUsers,
  FaCubes,
  FaLayerGroup,
  FaRegListAlt,
  FaRegImage,
  FaChartBar
} from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import logo from "../assets/dduhanlogo.png"; // Asegúrate de tener el logo en assets

export const Sidebar = () => {
  const navigate = useNavigate();
  const { startLogout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    startLogout();
    navigate("/admin/login");
  };

  const closeMenu = () => setIsOpen(false);

  // Colores del logo: azul #2b9cd8, celeste #6ed3f7, fucsia #d12c7a
  const navLinks = [
  //  {      to: "/admin/dashboard",      icon: <FaTachometerAlt size={20} className="text-[#2b9cd8]" />,      label: "Dashboard",    },
    { to: "/admin/usuarios", icon: <FaUsers size={20} className="text-[#d12c7a]" />, label: "Usuarios" },
    { to: "/admin/contactos", icon: <FaAddressBook size={20} className="text-[#2b9cd8]" />, label: "Contactos" },
    { to: "/admin/categorias", icon: <FaLayerGroup size={20} className="text-[#6ed3f7]" />, label: "Categorías" },
    { to: "/admin/productos", icon: <FaCubes size={20} className="text-[#2b9cd8]" />, label: "Productos" },
    { to: "/admin/subir-imagenes", icon: <FaRegImage size={20} className="text-[#d12c7a]" />, label: "Imágenes" },
    { to: "/admin/pedidosint", icon: <FaClipboardList size={20} className="text-[#2b9cd8]" />, label: "Pedidos Internos" },
    { to: "/admin/listpedidos", icon: <FaRegListAlt size={20} className="text-[#d12c7a]" />, label: "Lista de Pedidos" },
    { to: "/admin/reportes", icon: <FaChartBar size={20} className="text-[#d12c7a]" />, label: "Reportes" },
   // { to: "/admin/pedido", icon: <FaShoppingBag size={20} className="text-[#6ed3f7]" />, label: "Pedidos" },
   // { to: "/admin/rol", icon: <FaUserShield size={20} className="text-[#2b9cd8]" />, label: "Roles" },
   /*
   {
      to: "/admin/permisos",
      icon: <FaShieldAlt size={20} className="text-[#d12c7a]" />,
      label: "Permisos",
    },
    {
      to: "/admin/asignar-permisos",
      icon: <FaClipboardCheck size={20} className="text-[#6ed3f7]" />,
      label: "Asignar Permisos-Rol",
    },
    */
  ];

  return (
    <>
      {/* Botón menú móvil */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 bg-white p-2 rounded-md shadow-md"
      >
        <FaBars size={24} className="text-[#d12c7a]" />
      </button>

      {/* Overlay en móviles */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-40"
          onClick={closeMenu}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed z-50 top-0 left-0 w-64 h-screen bg-gradient-to-b from-[#6ed3f7] via-white to-[#2b9cd8] border-r shadow-md transform transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0 md:static md:block flex flex-col justify-between`}
      >
        {/* Parte superior: navegación */}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <img src={logo} alt="DUAHN Store" className="h-10 w-auto" />
            
             
          </div>
          <nav className="flex flex-col gap-4">
            {navLinks.map((link, i) => (
              <Link
                key={i}
                to={link.to}
                className="flex items-center gap-3 text-gray-700 hover:text-[#d12c7a] font-medium transition-colors"
                onClick={closeMenu}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Parte inferior: logout */}
        <div className="p-6 border-t bg-white/80">
          <button
            onClick={() => {
              handleLogout();
              closeMenu();
            }}
            className="flex items-center gap-3 text-[#d12c7a] hover:text-[#2b9cd8] font-semibold"
          >
            <FaSignOutAlt size={20} />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
};