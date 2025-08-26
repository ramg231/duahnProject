import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { FaUserAlt, FaLock } from "react-icons/fa";
import dduhanlogo from "../assets/dduhanlogo.png";
export const Login = () => {
  const navigate = useNavigate();
  const { startLogin, status, errorMessage } = useAuthStore();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [touched, setTouched] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);

    if (!formData.email || !formData.password) return;

    await startLogin(formData);

    if (useAuthStore.getState().status === "authenticated") {
      navigate("/admin/productos");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-pink-100 via-blue-100 to-white">
      <div className="bg-white/90 p-8 rounded-3xl shadow-2xl w-full max-w-sm border border-blue-100">
        <div className="flex flex-col items-center mb-6">
          <img
            src={dduhanlogo}
            alt="Duahn Store"
            className="w-60 h-20 mb-2 shadow"
          />
         
          <span className="text-pink-500 font-semibold text-lg">
            Iniciar Sesión
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <FaUserAlt className="absolute left-3 top-3 text-blue-400 text-lg" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Correo electrónico"
              className="pl-10 w-full border-2 border-blue-200 rounded-xl px-4 py-3 bg-transparent outline-none focus:border-blue-500 transition"
              autoFocus
            />
            {touched && !formData.email && (
              <p className="text-red-500 text-xs mt-1">Campo obligatorio</p>
            )}
          </div>

          <div className="relative">
            <FaLock className="absolute left-3 top-3 text-pink-400 text-lg" />
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Contraseña"
              className="pl-10 w-full border-2 border-pink-200 rounded-xl px-4 py-3 bg-transparent outline-none focus:border-pink-500 transition"
            />
            {touched && !formData.password && (
              <p className="text-red-500 text-xs mt-1">Campo obligatorio</p>
            )}
          </div>

          {errorMessage && (
            <div className="bg-red-100 text-red-600 text-sm p-2 rounded mb-2 text-center border border-red-200">
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={status === "checking"}
            className="bg-gradient-to-r from-blue-500 to-pink-500 hover:from-blue-600 hover:to-pink-600 text-white font-bold w-full py-3 rounded-xl shadow-lg transition"
          >
            {status === "checking" ? "Verificando..." : "Ingresar"}
          </button>
        </form>
        <div className="mt-6 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Duahn Store. Todos los derechos
          reservados.
        </div>
      </div>
    </div>
  );
};
