import {useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { validateLoginForm } from "../utils/validators";
import { apiClient } from "../services/api";

import {
  FaUser,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaShieldAlt
} from "react-icons/fa";

import logo from "../assets/logo.png";

export const Login = () => {

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionExpired,setSessionExpired] = useState(false);

  useEffect(() => {

  const expired =
    sessionStorage.getItem(
      "session_expired"
    );

  if (expired) {

    setSessionExpired(true);

    sessionStorage.removeItem(
      "session_expired"
    );

  }

}, []);

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    if (loginError) {
      setLoginError("");
    }
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    const validation = validateLoginForm(
      formData.username,
      formData.password
    );

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    setLoginError("");

    try {

      const response = await apiClient.post("/v1/auth/login", {
        username: formData.username,
        password: formData.password
      });

      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));

      navigate("/dashboard");

    } catch (error) {

      console.error(error);

      setLoginError("Usuario o contraseña incorrectos");

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100 flex items-center justify-center p-4">

      <div className="w-full max-w-md bg-white rounded-[35px] shadow-2xl p-8 relative overflow-hidden">

        {/* Fondo decorativo */}
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-r from-green-100 to-green-200 opacity-40 rounded-t-[100px]" />

        {/* Logo */}
        <div className="flex justify-center mb-6 relative z-10">

          <img
            src={logo}
            alt="COPEBA"
            className="w-72 object-contain"
          />

        </div>

        {/* Título */}
        <div className="text-center mb-8 relative z-10">

          <h1 className="text-2xl font-bold text-[#0B2250]">
            Administración de Créditos 
          </h1>

          <p className="text-gray-600 mt-2 text-lg">
        
          </p>

        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="relative z-10">

          {/* Usuario */}
          <div className="mb-5">

            <label className="block text-gray-700 font-semibold mb-2">
              Usuario
            </label>

            <div className="flex items-center border border-gray-200 rounded-2xl px-4 py-4 shadow-sm focus-within:ring-2 focus-within:ring-green-500">

              <FaUser className="text-green-600 text-xl mr-3" />

              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Ingrese su usuario"
                className="w-full outline-none text-lg"
              />

            </div>

            {errors.username && (
              <p className="text-red-500 text-sm mt-1">
                {errors.username}
              </p>
            )}

          </div>

          {/* Password */}
          <div className="mb-5">

            <label className="block text-gray-700 font-semibold mb-2">
              Contraseña
            </label>

            <div className="flex items-center border border-gray-200 rounded-2xl px-4 py-4 shadow-sm focus-within:ring-2 focus-within:ring-green-500">

              <FaLock className="text-green-600 text-xl mr-3" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Ingrese su contraseña"
                className="w-full outline-none text-lg"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <FaEyeSlash className="text-gray-500 text-xl" />
                ) : (
                  <FaEye className="text-gray-500 text-xl" />
                )}
              </button>

            </div>

            {errors.password && (
              <p className="text-red-500 text-sm mt-1">
                {errors.password}
              </p>
            )}

          </div>

          {/* Error */}
          {loginError && (

            <div className="mb-5 p-4 bg-red-100 border border-red-300 text-red-700 rounded-2xl">

              {loginError}

            </div>

          )}

          {/* Botón */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-4 rounded-2xl shadow-lg transition-all duration-300 text-xl"
          >

            {loading ? "Iniciando sesión..." : "Iniciar Sesión"}

          </button>

        </form>

        {sessionExpired && (

          <div className="
            fixed inset-0
            bg-black/40
            z-50
            flex
            items-center
            justify-center
            p-4
          ">

            <div className="
              bg-white
              rounded-3xl
              shadow-2xl
              max-w-sm
              w-full
              p-8
              text-center
            ">

              <div className="
                w-20 h-20
                rounded-full
                bg-red-100
                mx-auto
                flex
                items-center
                justify-center
                mb-5
              ">

                <span className="text-4xl">

                  ⚠️

                </span>

              </div>

              <h3 className="
                text-2xl
                font-bold
                text-slate-800
              ">

                Sesión Expirada

              </h3>

              <p className="
                text-slate-500
                mt-3
              ">

                Su sesión terminó.

                Vuelva a iniciar sesión
                nuevamente.

              </p>

              <button
                onClick={() =>
                  setSessionExpired(false)
                }
                className="
                  mt-6
                  bg-red-600
                  hover:bg-red-700
                  text-white
                  px-6 py-3
                  rounded-2xl
                  font-semibold
                "
              >

                Entendido

              </button>

            </div>

          </div>

)}

        {/* Footer */}
        <div className="flex justify-between items-center mt-8 text-sm text-green-800 relative z-10">

          <div className="flex items-center gap-2">
            <FaShieldAlt />
            <span>Conexión segura</span>
          </div>

          <span>Versión 1.0.0</span>

        </div>

      </div>

    </div>

  );

};