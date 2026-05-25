import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { apiClient } from "../services/api";

const BACKEND_URL =
  import.meta.env.VITE_API_BASE_URL?.replace("/api", "");
import {
  MapPin,
  CreditCard,
  User,
  CalendarDays,
  FileText,
  Search,
  Eye
} from "lucide-react"; 

export const History = () => {

  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [filteredUbicaciones, setFilteredUbicaciones] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [userFilter, setUserFilter] = useState("");

  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState("cobros");
  const [ubicaciones, setUbicaciones] = useState([]);

  // =========================
  // CARGAR UBICACIONES
  // =========================

  const loadUbicaciones = async () => {

    try {

      const response = await apiClient.get("/v1/ubicaciones");

      const data = response.data || response || [];
      console.log(data);

      setUbicaciones(data);
      setFilteredUbicaciones(data);

    } catch (err) {

      console.error("Error cargando ubicaciones", err);

      setUbicaciones([]);

    }

  };

  // =========================
  // CARGAR COBROS
  // =========================

  const loadHistory = async () => {

    try {

      setError("");

      const response = await apiClient.get("/v1/cobros");

      const data = response.data || response || [];

      setRecords([...data]);
      setFilteredRecords([...data]);

      const uniqueUsers = [
        ...new Set(data.map((r) => r.username).filter(Boolean))
      ];

      setUsers(uniqueUsers);

    } catch (err) {

      console.error(err);

      setError("Error cargando historial");

      setRecords([]);
      setFilteredRecords([]);

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {

    if (activeTab === "cobros") {
      loadHistory();
    } else {
      loadUbicaciones();
    }

  }, [activeTab]);

  // =========================
  // FILTROS COBROS
  // =========================

  useEffect(() => {

    if (!records || records.length === 0) {

      setFilteredRecords([]);

      return;

    }

    let filtered = [...records];

    if (search && search.trim() !== "") {

      const term = search.toLowerCase();

      filtered = filtered.filter(
        (r) =>
          (r.codigo_credito || "")
            .toLowerCase()
            .includes(term) ||

          (r.gestion || "")
            .toLowerCase()
            .includes(term)
            
      );

    }

    if (userFilter && userFilter !== "") {

      filtered = filtered.filter(
        (r) => r.username === userFilter
      );

    }

    setFilteredRecords(filtered);

  }, [search, userFilter, records]);

  // =========================
  // FILTROS UBICACIONES
  // =========================

  useEffect(() => {

    if (!ubicaciones || ubicaciones.length === 0) {

      setFilteredUbicaciones([]);

      return;

    }

    let filtered = [...ubicaciones];

    if (search && search.trim() !== "") {

      const term = search.toLowerCase();

      filtered = filtered.filter(
        (item) =>
          (item.codigo_credito || "")
            .toLowerCase()
            .includes(term) ||

          (item.tipo_ubicacion || "")
            .toLowerCase()
            .includes(term) ||

          (item.observaciones || "")
            .toLowerCase()
            .includes(term)
      );

    }

    if (userFilter && userFilter !== "") {

      filtered = filtered.filter(
        (item) => item.username === userFilter
      );

    }

    setFilteredUbicaciones(filtered);

  }, [search, userFilter, ubicaciones]);

  return (

    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">

      <Navbar title="Historial de Cobros" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8">

        <Card className="rounded-3xl border border-white/50 shadow-2xl bg-white/90 backdrop-blur overflow-hidden">

          {/* HEADER */}

          <div className="border-b border-gray-100 p-5 sm:p-8">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

              <div>

                <h1 className="text-3xl sm:text-4xl font-black text-slate-800">
                  Historial de Cobros
                </h1>

                <p className="text-slate-500 mt-2 text-sm sm:text-base">
                  Consulta todos los registros de cobros y ubicaciones realizadas
                </p>

              </div>

              <Button
                variant="outline"
                onClick={() => navigate("/dashboard")}
                className="rounded-2xl border-blue-200 text-blue-700 hover:bg-blue-50"
              >
                ← Volver
              </Button>

            </div>

            {/* TABS */}

            <div className="flex gap-2 w-full mt-6 lg:mt-8">

              <button
                onClick={() => setActiveTab("cobros")}
                className={`px-5 py-3 rounded-2xl font-semibold transition-all whitespace-nowrap ${
                  activeTab === "cobros"
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                💰 Cobros
              </button>

              <button
                onClick={() => setActiveTab("ubicaciones")}
                className={`px-5 py-3 rounded-2xl font-semibold transition-all whitespace-nowrap ${
                  activeTab === "ubicaciones"
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                📍 Ubicaciones
              </button>

            </div>

          </div>

          {/* FILTROS */}

          <div className="p-5 sm:p-8 border-b border-gray-100">

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

              <div className="lg:col-span-2">

                <Input
                  label="Buscar"
                  placeholder="Buscar por crédito o gestión..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

              </div>

              <Select
                label="Filtrar por Usuario"
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                options={[
                  {
                    value: "",
                    label: "Todos los usuarios"
                  },

                  ...users.map((u) => ({
                    value: u,
                    label: u
                  }))
                ]}
              />

            </div>

          </div>

          {/* ESTADOS */}

          {loading && (

            <div className="p-8 text-center text-slate-500">
              Cargando registros...
            </div>

          )}

          {error && (

            <div className="p-8 text-center text-red-500">
              {error}
            </div>

          )}
                  {/* =========================
                        MÓVIL
                  ========================= */}

                  <div className="md:hidden px-3 py-4 space-y-4">

                  {/* COBROS */}

                  {activeTab === "cobros" &&

                  filteredRecords.map((item)=>(

                  <div
                  key={item.id}
                  className="
                  bg-white
                  rounded-3xl
                  border border-slate-200
                  p-4
                  shadow-sm
                  w-full
                  "
                  >

                  {/* HEADER */}

                  <div className="flex items-start justify-between gap-3">

                  <div className="flex items-start gap-3 flex-1 min-w-0">

                  <div className="
                  w-12 h-12
                  rounded-2xl
                  bg-blue-100
                  flex items-center justify-center
                  shrink-0
                  ">

                  💰

                  </div>

                  <div className="min-w-0 flex-1">

                  <h3 className="
                  font-bold
                  text-slate-800
                  text-sm
                  truncate
                  ">

                  {item.codigo_credito}

                  </h3>

                  <p className="
                  text-xs
                  text-slate-500
                  mt-1
                  line-clamp-2
                  ">

                  {item.gestion}

                  </p>

                  </div>

                  </div>

                  <button
                  onClick={()=>
                  window.open(
                  `https://maps.google.com/?q=${item.latitud},${item.longitud}`,
                  "_blank"
                  )
                  }
                  className="
                  w-10 h-10
                  rounded-2xl
                  bg-blue-50
                  text-blue-600
                  flex items-center justify-center
                  shrink-0
                  shadow-sm
                  "
                  >

                  <MapPin size={18} />

                  </button>

                  </div>

                  {/* OBSERVACIONES */}

                  <div className="
                  mt-4
                  bg-slate-50
                  rounded-2xl
                  p-3
                  ">

                  <p className="
                  text-[11px]
                  uppercase
                  tracking-wide
                  text-slate-400
                  font-semibold
                  ">

                  Observaciones

                  </p>

                  <p className="
                  text-sm
                  text-slate-700
                  mt-2
                  leading-relaxed
                  ">

                  {item.observaciones_generales ||
                  "Sin observaciones"}

                  </p>

                  </div>

                  {/* FECHA LIMITE */}

                  <div className="
                  mt-3
                  bg-emerald-50
                  border border-emerald-100
                  rounded-2xl
                  p-3
                  ">

                  <p className="
                  text-xs
                  text-emerald-600
                  font-semibold
                  ">

                  Fecha límite de pago

                  </p>

                  <p className="
                  text-sm
                  font-bold
                  text-emerald-800
                  mt-1
                  ">

                  {item.fecha_limite_pago
                  ? new Date(
                  item.fecha_limite_pago
                  ).toLocaleDateString()
                  : "Sin fecha límite"}

                  </p>

                  </div>

                  {/* DOCUMENTO */}

                  {item.documento_url && (

                  <img
                  src={`${BACKEND_URL}${item.documento_url}`}
                  alt="Documento"

                  className="
                  w-full
                  h-32
                  object-cover
                  rounded-2xl
                  mt-4
                  border
                  cursor-pointer
                  "

                  onClick={()=>
                  window.open(
                  `${BACKEND_URL}${item.documento_url}`,
                  "_blank"
                  )
                  }
                  />

                  )}

                  {/* INFO GRID */}

                  <div className="
                  grid
                  grid-cols-2
                  gap-3
                  mt-4
                  text-xs
                  ">

                  <div className="
                  bg-slate-50
                  rounded-2xl
                  p-3
                  ">

                  <p className="text-slate-400">
                  Usuario
                  </p>

                  <p className="
                  font-semibold
                  mt-1
                  truncate
                  ">

                  {item.username}

                  </p>

                  </div>

                  <div className="
                  bg-slate-50
                  rounded-2xl
                  p-3
                  ">

                  <p className="text-slate-400">
                  Fecha registro
                  </p>

                  <p className="
                  font-semibold
                  mt-1
                  text-[11px]
                  leading-tight
                  ">

                  {item.fecha_registro
                  ? new Date(
                  item.fecha_registro
                  ).toLocaleString()
                  : "Sin fecha"}

                  </p>

                  </div>

                  </div>

                  </div>

                  ))}

                  {/* UBICACIONES */}

                  {activeTab==="ubicaciones" &&

                  filteredUbicaciones.map((item)=>(

                  <div
                  key={item.id}
                  className="
                  bg-white
                  rounded-3xl
                  border border-slate-200
                  p-4
                  shadow-sm
                  w-full
                  "
                  >

                  <div className="flex items-start justify-between gap-3">

                  <div className="flex items-start gap-3 flex-1">

                  <div className="
                  w-12 h-12
                  rounded-2xl
                  bg-green-100
                  flex items-center justify-center
                  ">

                  📍

                  </div>

                  <div className="min-w-0">

                  <h3 className="
                  font-bold
                  text-sm
                  truncate
                  ">

                  {item.codigo_credito}

                  </h3>

                  <p className="
                  text-xs
                  text-slate-500
                  mt-1
                  ">

                  {item.tipo_ubicacion}

                  </p>

                  </div>

                  </div>

                  <button
                  onClick={()=>
                  window.open(
                  `https://maps.google.com/?q=${item.latitud},${item.longitud}`,
                  "_blank"
                  )
                  }
                  className="
                  w-10 h-10
                  rounded-2xl
                  bg-green-50
                  text-green-600
                  flex items-center justify-center
                  "
                  >

                  <MapPin size={18} />

                  </button>

                  </div>

                  {/* OBS */}

                  <div className="
                  mt-4
                  bg-slate-50
                  rounded-2xl
                  p-3
                  ">

                  <p className="
                  text-[11px]
                  uppercase
                  tracking-wide
                  text-slate-400
                  font-semibold
                  ">

                  Observaciones

                  </p>

                  <p className="
                  text-sm
                  text-slate-700
                  mt-2
                  ">

                  {item.observaciones ||
                  "Sin observaciones"}

                  </p>

                  </div>

                  {/* FOTO */}

                  {item.foto_url && (

                  <img
                  src={`${BACKEND_URL}${item.foto_url}`}
                  alt="Evidencia"

                  className="
                  w-full
                  h-32
                  object-cover
                  rounded-2xl
                  mt-4
                  border
                  "
                  />

                  )}

                  <div className="
                  grid
                  grid-cols-2
                  gap-3
                  mt-4
                  text-xs
                  ">

                  <div className="
                  bg-slate-50
                  rounded-2xl
                  p-3
                  ">

                  <p className="text-slate-400">
                  Usuario
                  </p>

                  <p className="font-semibold mt-1">
                  {item.username}
                  </p>

                  </div>

                  <div className="
                  bg-slate-50
                  rounded-2xl
                  p-3
                  ">

                  <p className="text-slate-400">
                  Fecha
                  </p>

                  <p className="
                  font-semibold
                  mt-1
                  text-[11px]
                  leading-tight
                  ">

                  {item.fecha_registro
                  ? new Date(
                  item.fecha_registro
                  ).toLocaleString()
                  : "Sin fecha"}

                  </p>

                  </div>

                  </div>

                  </div>

                  ))}

                  </div>

          {/* =========================
              PC COBROS
          ========================= */}

          {activeTab === "cobros" && (

            <div className="hidden md:block p-8">

              <div className="overflow-hidden rounded-3xl border border-gray-100">

                <table className="w-full">

                  <thead className="bg-slate-50">

                    <tr className="text-slate-600">

                      <th className="text-left p-5 font-semibold">
                        Crédito
                      </th>

                      <th className="text-left p-5 font-semibold">
                        Gestión
                      </th>

                      <th className="text-left p-5 font-semibold">
                        Observaciones
                      </th>

                      <th className="text-left p-5 font-semibold">
                      Fecha límite
                      </th>

                      <th className="text-left p-5 font-semibold">
                      Documento
                      </th>

                      <th className="text-left p-5 font-semibold">
                        Usuario
                      </th>

                      <th className="text-left p-5 font-semibold">
                        Fecha
                      </th>

                      <th className="text-center p-5 font-semibold">
                        Acción
                      </th>

                    </tr>
                    

                  </thead>

                      <tbody>

                        {filteredRecords.map((item) => (

                          <tr
                            key={item.id}
                            className="border-t border-gray-100 hover:bg-blue-50/40 transition-all"
                          >

                            {/* CRÉDITO */}

                            <td className="p-5">

                              <div className="flex items-center gap-3">

                                <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center">

                                  <CreditCard size={18} />

                                </div>

                                <div>

                                  <p className="font-bold text-slate-800">
                                    {item.codigo_credito}
                                  </p>

                                </div>

                              </div>

                            </td>

                            {/* GESTIÓN */}

                            <td className="p-5 text-slate-700 max-w-[320px]">

                              <p className="line-clamp-3">
                                {item.gestion}
                              </p>

                            </td>

                            {/* OBSERVACIONES */}

                            <td className="p-5 text-slate-500 max-w-[280px]">

                              <p className="line-clamp-3 text-sm">
                                {item.observaciones_generales || "Sin observaciones"}
                              </p>

                            </td>

                            {/* FECHA LIMITE */}

                              <td className="p-5 text-sm text-slate-600">

                                {item.fecha_limite_pago
                                  ? new Date(
                                      item.fecha_limite_pago
                                    ).toLocaleDateString()

                                  : "—"}

                              </td>
                              {/* DOCUMENTO */}

                                <td className="p-5">

                                  {item.documento_url ? (

                                    <img
                                      src={`${BACKEND_URL}${item.documento_url}`}
                                      alt="Documento"

                                      className="
                                      w-20
                                      h-20
                                      object-cover
                                      rounded-2xl
                                      border
                                      cursor-pointer
                                      hover:scale-105
                                      transition-all
                                      "

                                      onClick={() =>
                                        window.open(
                                          `${BACKEND_URL}${item.documento_url}`,
                                          "_blank"
                                        )
                                      }
                                    />

                                  ) : (

                                    <span className="text-slate-400 text-sm">
                                      Sin documento
                                    </span>

                                  )}

                                </td>

                            {/* USUARIO */}

                            <td className="p-5">

                              <div className="flex items-center gap-2 text-slate-600">

                                <User size={16} />

                                {item.username}

                              </div>

                            </td>

                            {/* FECHA */}

                            <td className="p-5 text-sm text-slate-500">

                              <div className="flex items-start gap-2">

                                <CalendarDays size={15} className="mt-0.5" />

                                <span>

                                  {item.fecha_registro
                                    ? new Date(
                                        item.fecha_registro
                                      ).toLocaleString()
                                    : "Sin fecha"}

                                </span>

                              </div>

                            </td>

                            {/* ACCIONES */}

                            <td className="p-5 text-center">

                              <button
                                onClick={() =>
                                  window.open(
                                    `https://maps.google.com/?q=${item.latitud},${item.longitud}`,
                                    "_blank"
                                  )
                                }
                                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition-all shadow-md"
                              >

                                <MapPin size={16} />

                                Ver mapa

                              </button>

                            </td>

                          </tr>

                        ))}

                      </tbody>

                </table>

              </div>

            </div>

          )}

          {/* =========================
              PC UBICACIONES
          ========================= */}

          {activeTab === "ubicaciones" && (

            <div className="hidden md:block p-8">

              <div className="overflow-hidden rounded-3xl border border-gray-100">

                <table className="w-full">

                  <thead className="bg-slate-50">

                    <tr>

                      <th className="p-5 text-left">
                        Crédito
                      </th>

                      <th className="p-5 text-left">
                        Tipo
                      </th>
                      <th className="p-5 text-left">
                        Observaciones
                      </th>

                      <th className="p-5 text-left">
                        Usuario
                      </th>

                      <th className="p-5 text-left">
                        Evidencia
                      </th>

                      <th className="p-5 text-left">
                        Fecha
                      </th>

                      <th className="p-5 text-center">
                        Acción
                      </th>

                    </tr>

                  </thead>

                    <tbody>

                      {filteredUbicaciones.map((item) => (

                        <tr
                          key={item.id}
                          className="border-t border-gray-100 hover:bg-green-50/40 transition-all"
                        >

                          {/* CRÉDITO */}

                          <td className="p-5">

                            <div className="flex items-center gap-3">

                              <div className="w-11 h-11 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center">

                                <MapPin size={18} />

                              </div>

                              <div>

                                <p className="font-bold text-slate-800">
                                  {item.codigo_credito}
                                </p>

                              </div>

                            </div>

                          </td>

                          {/* TIPO */}

                          <td className="p-5 text-slate-700">
                            {item.tipo_ubicacion}
                          </td>

                          {/* OBSERVACIONES */}

                          <td className="p-5 text-slate-500 max-w-[280px]">

                            <p className="line-clamp-3 text-sm">
                              {item.observaciones || "Sin observaciones"}
                            </p>

                          </td>

                          {/* USUARIO */}

                          <td className="p-5">

                            <div className="flex items-center gap-2 text-slate-600">

                              <User size={16} />

                              {item.username}

                            </div>

                          </td>

                          {/* FOTO */}

                          <td className="p-5">

                            {item.foto_url ? (

                              <img
                                src={`${BACKEND_URL}${item.foto_url}`}
                                alt="Evidencia"
                                className="w-20 h-20 object-cover rounded-2xl border cursor-pointer hover:scale-105 transition-all"
                                onClick={() =>
                                  window.open(
                                    `${BACKEND_URL}${item.foto_url}`,
                                    "_blank"
                                  )
                                }
                              />

                            ) : (

                              <span className="text-slate-400">
                                Sin imagen
                              </span>

                            )}

                          </td>

                          {/* FECHA */}

                          <td className="p-5 text-sm text-slate-500">

                            <div className="flex items-start gap-2">

                              <CalendarDays size={15} className="mt-0.5" />

                              <span>

                                {item.fecha_registro
                                  ? new Date(
                                      item.fecha_registro
                                    ).toLocaleString()
                                  : "Sin fecha"}

                              </span>

                            </div>

                          </td>

                          {/* MAPA */}

                          <td className="p-5 text-center">

                            <button
                              onClick={() =>
                                window.open(
                                  `https://maps.google.com/?q=${item.latitud},${item.longitud}`,
                                  "_blank"
                                )
                              }
                              className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl transition-all shadow-md"
                            >

                              <MapPin size={16} />

                              Ver mapa

                            </button>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                </table>

              </div>

            </div>

          )}

        </Card>

      </div>

    </div>

  );

};