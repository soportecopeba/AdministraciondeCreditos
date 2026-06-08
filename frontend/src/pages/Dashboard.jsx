// ===============================
// IMPORTACIONES
// ===============================

import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// ICONOS
import {
  Home,
  DollarSign,
  MapPin,
  FileText,
  Clock3,
  Settings,
  Users,
  BarChart3,
  Bell,
  LogOut,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

import logo from "../assets/logo.png";
// ===============================
// DASHBOARD
// ===============================

export const Dashboard = () => {

  // ===============================
  // HOOKS
  // ===============================

  const navigate = useNavigate();

  const { logout, user } = useAuth();

  // ===============================
  // MENU LATERAL
  // ===============================

  const sideMenu = [

    {
      title: "Panel de Control",
      icon: <Home size={18} />,
      active: true,
    },

    {
      title: "Registrar Cobro",
      icon: <DollarSign size={18} />,
      action: () => navigate("/register-payment"),
    },

    {
      title: "Capturar Ubicación",
      icon: <MapPin size={18} />,
      action: () => navigate("/capture-location"),
    },

    {
      title: "Manuales",
      icon: <FileText size={18} />,
      action: () => navigate("/manuals"),
    },

    {
      title: "Historial",
      icon: <Clock3 size={18} />,
      action: () => navigate("/history"),
    },

    // FUTURO
    {
      title: "Configuración",
      icon: <Settings size={18} />,
    },

    {
      title: "Usuarios",
      icon: <Users size={18} />,
    },

    {
      title: "Reportes",
      icon: <BarChart3 size={18} />,
    },

  ];

  // ===============================
  // TARJETAS PRINCIPALES
  // ===============================

  const cards = [

    {
      title: "Registrar Cobro",

      description:
        "Registrar un nuevo cobro con ubicación GPS",

      icon: <DollarSign size={28} />,

      color:
        "from-blue-700 to-blue-800",

      buttonText: "Comenzar ahora",

      action: () => navigate("/register-payment"),
    },

    {
      title: "Capturar Ubicación",

      description:
        "Registrar ubicación de deudor, fiador o garantía",

      icon: <MapPin size={28} />,

      color:
        "from-green-700 to-green-800",

      buttonText: "Comenzar ahora",

      action: () => navigate("/capture-location"),
    },

    {
      title: "Manuales y Documentos",

      description:
        "Ver documentos y manuales institucionales",

      icon: <FileText size={28} />,

      color:
        "from-blue-500 to-blue-500",

      buttonText: "Ver documentos",

      action: () => navigate("/manuals"),
    },

    {
      title: "Historial",

      description:
        "Ver historial de cobros y ubicaciones registradas",

      icon: <Clock3 size={28} />,

      color:
        "from-purple-800 to-purple-800",

      buttonText: "Ver historial",

      action: () => navigate("/history"),
    },

        {
      title: "Carta de Consenmiento",

      description:
        "Generar documentos",

      icon: <FileText size={28} />,

      color:
        "from-sky-700 to-sky-500",

      buttonText: "Comenzar ahora",

      action: () => navigate("/documentos"),
    },

  ];

  // ===============================
  // CERRAR SESION
  // ===============================

  const handleLogout = () => {

    logout();

    navigate("/login");

  };

  // ===============================
  // RENDER
  // ===============================

  return (

    <div className="min-h-screen bg-[#f3f5f9] flex">

      {/* ========================================= */}
      {/* SIDEBAR */}
      {/* ========================================= */}

      <aside className="hidden xl:flex flex-col w-[230px] bg-[#00245b] text-white p-4">

        {/* LOGO */}
        <div className="mb-8">
           <img
              src={logo}
              alt="COPEBA"
              className="w-72 object-contain"
            />

        </div>

        {/* MENU */}
        <nav className="space-y-1">

          {sideMenu.map((item, index) => (

            <button
              key={index}
              onClick={item.action}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200
              
              ${
                item.active
                  ? "bg-blue-700 shadow-lg"
                  : "hover:bg-blue-800"
              }
              `}
            >

              {item.icon}

              <span className="text-[15px] font-medium">
                {item.title}
              </span>

            </button>

          ))}

        </nav>

        {/* ESPACIADOR */}
        <div className="flex-1" />

        {/* TARJETA SEGURIDAD */}
        <div className="bg-white/10 rounded-2xl p-4 mb-5">

          <div className="flex items-center gap-3 mb-3">

            <div className="bg-green-500/20 p-3 rounded-2xl">

              <ShieldCheck className="text-green-400" />

            </div>

            <h3 className="font-bold text-base">
              Sistema Seguro
            </h3>

          </div>
          <p className="text-gray-200 text-[13px] leading-relaxed">
            Tu información está protegida con altos estándares de seguridad.
          </p>

        </div>

        {/* USUARIO */}
        <div className="bg-white/10 rounded-2xl p-3 flex items-center justify-between">

          <div className="flex items-center gap-3">

            {/* AVATAR */}
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#00245b] font-bold text-lg">

              {user?.nombre_completo?.charAt(0)}

            </div>

            <div>

              <h3 className="font-semibold text-sm">

                {user?.nombre_completo}

              </h3>

              <p className="text-gray-300 text-sm">

                {user?.rol}

              </p>

            </div>

          </div>

        </div>

      </aside>

      {/* ========================================= */}
      {/* CONTENIDO PRINCIPAL */}
      {/* ========================================= */}

      <main className="flex-1 p-2 sm:p-3 md:p-4 lg:p-5 overflow-x-hidden w-full">

        {/* CONTENEDOR */}
        <div className="bg-white rounded-[24px] shadow-sm p-4 md:p-6 lg:p-7 min-h-full w-full overflow-hidden">

          {/* ========================================= */}
          {/* HEADER */}
          {/* ========================================= */}

          <div className="flex items-start justify-between flex-wrap gap-4 mb-6">

            {/* TITULOS */}
            <div>

              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[#0a1f44]">

                Bienvenido,
                <br />

                {user?.nombre_completo}

              </h1>

              <p className="text-gray-500 text-sm md:text-lg lg:text-xl mt-2">

                ¿Qué deseas hacer hoy?

              </p>

              {/* LINEA VERDE */}
              <div className="w-24 h-1 bg-green-500 rounded-full mt-4" />

            </div>

            {/* DERECHA */}
            <div className="flex items-center gap-4">

              {/* NOTIFICACIONES */}
              <div className="relative">

                <Bell
                  size={26}
                  className="text-[#0a1f44]"
                />
                

                {/* BADGE */}
                <div className="absolute -top-2 -right-2 bg-green-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center">

                  3

                </div>
              </div>


              {/* USER */}
              <div className="flex items-center gap-3">

                <span className="font-semibold text-base text-[#0a1f44]">

                  {user?.username}

                </span>

                {/* FOTO */}
                <div className="w-12 h-12 rounded-full bg-gray-200" />

              </div>
                  {/* LOGO */}
                  <div className="mb-8">

                    <img
                        src={logo}
                        alt="COPEBA"
                        className="w-72 object-contain"
                      />

                  </div>

            </div>

          </div>

          {/* ========================================= */}
          {/* TARJETAS */}
          {/* ========================================= */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

            {cards.map((item, index) => (

             <div
                key={index}
                className={`bg-gradient-to-r ${item.color} rounded-[22px] p-4 text-white shadow-md overflow-hidden relative`}
              >
                {/* CONTENIDO */}
                <div className="relative z-10 flex flex-col h-full">

                  {/* ICONO */}
                  <div className="bg-white text-gray-900 rounded-full p-2 shadow-md inline-flex mb-3 w-fit">

                    {item.icon}

                  </div>

                  {/* TITULO */}
                  <h2 className="text-xl md:text-2xl font-bold mb-2 leading-tight">

                    {item.title}

                  </h2>

                  {/* DESCRIPCION */}
                  <p className="text-sm text-white/90 leading-relaxed mb-4 max-w-[95%]">

                    {item.description}

                  </p>

                  {/* BOTON */}
                  <button
                    onClick={item.action}
                    className="mt-auto bg-white text-gray-900 inline-flex items-center justify-between gap-3 px-4 py-2 rounded-xl font-semibold text-sm hover:scale-105 transition-all duration-200 w-fit min-w-[160px]"
                  >

                    {item.buttonText}

                    <ArrowRight size={18} />

                  </button>

                </div>
              </div>

            ))}

          </div>

          {/* ========================================= */}
          {/* SESION ACTIVA */}
          {/* ========================================= */}

          <div className="bg-[#f8fafc] border border-gray-100 rounded-3xl p-5 mt-6 flex flex-col lg:flex-row gap-5 lg:items-center lg:justify-between">

            {/* IZQUIERDA */}
            <div className="flex items-center gap-4">

              {/* ICONO */}
              <div className="bg-green-100 text-green-600 p-3 rounded-2xl">

                <ShieldCheck size={28} />

              </div>

              {/* INFO */}
              <div>

                <h3 className="text-xl font-bold text-[#0a1f44] mb-1">

                  Sesión Activa

                </h3>

                <p className="text-gray-600 text-base">

                  Usuario:
                  <span className="font-semibold">
                    {" "}
                    {user?.username}
                  </span>

                </p>

                <p className="text-gray-600 text-base">

                  Rol:
                  <span className="font-semibold">
                    {" "}
                    {user?.rol}
                  </span>

                </p>

              </div>

            </div>

            {/* DERECHA */}
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">

              {/* ESTADO */}
              <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full font-semibold text-sm">

                ● En línea

              </div>

              {/* BOTON */}
              <button
                onClick={handleLogout}
                className="border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-200 px-6 py-3 rounded-2xl flex items-center gap-3 font-semibold text-sm"
              >

                <LogOut size={18} />

                Cerrar Sesión

              </button>

            </div>

          </div>

        </div>

      </main>

    </div>

  );

};