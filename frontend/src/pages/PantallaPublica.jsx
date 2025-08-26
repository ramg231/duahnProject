import { NavLogo } from "../components/publicos/NavLogo";
import { Contacto } from "../components/Contacto";
import { Catalogo } from "../pages/Publico/Catalogo";
import { Navbar } from "../components/Navbar";

export const PantallaPublica = () => (
  <>
    <Navbar />
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200">
      <div className="w-full px-2">
        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8 py-8 lg:py-28 lg:px-8">
          {/* En pantallas grandes, Contacto a la izquierda */}
          <div className="hidden lg:block">
            <Contacto />
          </div>
          {/* NavLogo y Catalogo */}
          <div className="flex flex-col items-center w-full lg:ml-auto">
            <div className="mt-20 lg:mt-0 w-full flex justify-center">
              <NavLogo />
            </div>
            {/* Contacto debajo del logo en pantallas pequeñas */}
            <div className="flex lg:hidden w-full justify-center mt-8 mb-8">
              <Contacto />
            </div>
            <div className="w-full">
              <Catalogo />
            </div>
          </div>
        </div>
      </div>
    </div>
  </>
);

