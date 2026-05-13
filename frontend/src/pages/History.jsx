import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { apiClient } from "../services/api";

const BACKEND_URL =import.meta.env.VITE_API_BASE_URL?.replace("/api", "");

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

    setUbicaciones(data);
    setFilteredUbicaciones(data);

     console.log("UBICACIONES:", data); // 👈 AGREGA ESTO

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

    const uniqueUsers = [...new Set(data.map(r => r.username).filter(Boolean))];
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

  /* =========================
     Filtros
  ========================= */

  useEffect(() => {

  if (!records || records.length === 0) {
    setFilteredRecords([]);
    return;
  }

  let filtered = [...records];

  if (search && search.trim() !== "") {

    const term = search.toLowerCase();

    filtered = filtered.filter(r =>
      (r.codigo_credito || "").toLowerCase().includes(term) ||
      (r.gestion || "").toLowerCase().includes(term)
    );

  }

  if (userFilter && userFilter !== "") {

    filtered = filtered.filter(r =>
      r.username === userFilter
    );

  }

  setFilteredRecords(filtered);

}, [search, userFilter, records]);


useEffect(() => {

  if (!ubicaciones || ubicaciones.length === 0) {
    setFilteredUbicaciones([]);
    return;
  }

  let filtered = [...ubicaciones];

  // BUSCADOR
  if (search && search.trim() !== "") {

    const term = search.toLowerCase();

    filtered = filtered.filter(item =>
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

  // FILTRO USUARIO
  if (userFilter && userFilter !== "") {

    filtered = filtered.filter(item =>
      item.username === userFilter
    );
  }

  setFilteredUbicaciones(filtered);

}, [search, userFilter, ubicaciones]);

  return (

    <div className="min-h-screen bg-gray-50">

      <Navbar title="Historial de Cobros" />

      <div className="max-w-6xl mx-auto px-4 py-8">

        <Card>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

            <h2 className="text-2xl font-bold">
              Historial de Registros
            </h2>

            <div className="flex space-x-4 mt-4 border-b">

              <button
                onClick={() => setActiveTab("cobros")}
                className={`px-4 py-2 ${
                  activeTab === "cobros"
                    ? "border-b-2 border-blue-600 font-semibold text-blue-600"
                    : "text-gray-500"
                }`}
              >
                Cobros
              </button>

              <button
                onClick={() => setActiveTab("ubicaciones")}
                className={`px-4 py-2 ${
                  activeTab === "ubicaciones"
                    ? "border-b-2 border-blue-600 font-semibold text-blue-600"
                    : "text-gray-500"
                }`}
              >
                Ubicaciones
              </button>

              </div>
            <Button
              variant="outline"
              onClick={() => navigate("/dashboard")}
            >
              Volver
            </Button>

          </div>

          {/* =========================
             FILTROS
          ========================= */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

            <Input
              label="Buscar"
              placeholder="Buscar por crédito o tipo gestión"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <Select
              label="Filtrar por Usuario"
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              options={[
                { value: "", label: "Todos los usuarios" },
                // ✅ Mapear strings a objetos { value, label }
                ...users.map(u => ({ value: u, label: u }))
              ]}
            />

          </div>
          {/* =========================
             ESTADOS
          ========================= */}

          {loading && (
            <p className="text-gray-600">Cargando registros...</p>
          )}

          {error && (
            <p className="text-red-600">{error}</p>
          )}

          {!loading && filteredRecords.length === 0 && (
            <p className="text-gray-500">No existen registros.</p>
          )}

          {/* =========================
             TARJETAS (MÓVIL)
          ========================= */}

          <div className="md:hidden space-y-4">

            {filteredRecords.map((item) => (

              <div
                key={item.id}
                className="border rounded-lg p-4 bg-white shadow-sm"
              >

                <div className="mb-2">
                  <span className="text-gray-500 text-sm">Crédito</span>
                  <p className="font-semibold">{item.codigo_credito}</p>
                </div>

                <div className="mb-2">
                  <span className="text-gray-500 text-sm">Gestión</span>
                  <p>{item.gestion}</p>
                </div>

                <div className="mb-2">
                  <span className="text-gray-500 text-sm">Usuario</span>
                  <p>{item.username}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">

                  <div>
                    <span className="text-gray-500">Lat</span>
                    <p>{item.latitud}</p>
                  </div>

                  <div>
                    <span className="text-gray-500">Lng</span>
                    <p>{item.longitud}</p>
                  </div>

                </div>

                <div className="mt-2 text-xs text-gray-500">
                  {item.fecha_registro
                    ? new Date(item.fecha_registro).toLocaleString()
                    : "Sin fecha"}
                </div>

                <Button
                  className="mt-3"
                  variant="secondary"
                  onClick={() =>
                    window.open(
                      `https://maps.google.com/?q=${item.latitud},${item.longitud}`,
                      "_blank"
                    )
                  }
                >
                  Ver en mapa
                </Button>

              </div>

            ))}

          </div>

          {/* =========================
             TABLA (PC)
          ========================= */}

          {activeTab === "cobros" && (
            <div className="hidden md:block overflow-x-auto">

              <table className="w-full border border-gray-200 rounded-lg">

                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3 text-left">Crédito</th>
                    <th className="p-3 text-left">Gestión</th>
                    <th className="p-3 text-left">Usuario</th>
                    <th className="p-3 text-left">Latitud</th>
                    <th className="p-3 text-left">Longitud</th>
                    <th className="p-3 text-left">Fecha</th>
                    <th className="p-3 text-left">Mapa</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRecords.map((item) => (
                    <tr key={item.id} className="border-t hover:bg-gray-50">

                      <td className="p-3">{item.codigo_credito}</td>
                      <td className="p-3">{item.gestion}</td>
                      <td className="p-3">{item.username}</td>
                      <td className="p-3">{item.latitud}</td>
                      <td className="p-3">{item.longitud}</td>

                      <td className="p-3">
                        {item.fecha_registro
                          ? new Date(item.fecha_registro).toLocaleString()
                          : "Sin fecha"}
                      </td>

                      <td className="p-3">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            window.open(
                              `https://maps.google.com/?q=${item.latitud},${item.longitud}`,
                              "_blank"
                            )
                          }
                        >
                          Ver mapa
                        </Button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}
            
          {activeTab === "ubicaciones" && (
          <div className="hidden md:block overflow-x-auto">

            <table className="w-full border border-gray-200 rounded-lg">

              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Crédito</th>
                  <th className="p-3 text-left">Tipo</th>
                  <th className="p-3 text-left">Usuario</th>
                  <th className="p-3 text-left">Observaciones</th>
                  <th className="p-3 text-left">Evidencias</th>
                  <th className="p-3 text-left">Fecha</th>
                  <th className="p-3 text-left">Mapa</th>
                </tr>
              </thead>
      <tbody>
        {filteredUbicaciones.length === 0 ? (
          <tr>
            <td colSpan="6" className="p-4 text-center text-gray-500">
              No hay ubicaciones registradas
            </td>
          </tr>
        ) : (
          filteredUbicaciones.map((item) => (
            <tr key={item.id} className="border-t hover:bg-gray-50">

              <td className="p-3">{item.codigo_credito}</td>
              <td className="p-3">{item.tipo_ubicacion}</td>

              <td className="p-3">
                {item.username || "Sin usuario"}
              </td>

              <td className="p-3">
                {item.observaciones || "Sin observaciones"}
              </td>

             <td className="p-3">

              {item.foto_url ? (

                <img
                  src={`${BACKEND_URL}${item.foto_url}`}
                  alt="Evidencia"
                  className="w-20 h-20 object-cover rounded cursor-pointer border"
                  onClick={() =>
                   window.open(
                      `${BACKEND_URL}${item.foto_url}`,
                      "_blank"
                    )
                  }
                />

              ) : (

                <span className="text-gray-400">
                  Sin imagen
                </span>

              )}

            </td>

              <td className="p-3">
                {item.fecha_registro
                  ? new Date(item.fecha_registro).toLocaleString()
                  : "Sin fecha"}
              </td>
              <td className="p-3">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    window.open(
                      `https://maps.google.com/?q=${item.latitud},${item.longitud}`,
                      "_blank"
                    )
                  }
                >
                  Ver mapa
                </Button>
              </td>

            </tr>
          ))
        )}
      </tbody>

    </table>

  </div>
)}
        </Card>

      </div>

    </div>

  );

};