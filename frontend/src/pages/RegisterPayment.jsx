import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { useGeolocation } from "../hooks/useGeolocation";
import { PAYMENT_TYPES } from "../utils/constants";
import { useAuth } from "../hooks/useAuth";
import { apiClient } from "../services/api";


export const RegisterPayment = () => {

  const [diasAtrasados, setDiasAtrasados] = useState("");

  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    location,
    loading: gpsLoading,
    error: gpsError,
    getCurrentLocation
  } = useGeolocation();

  const [formData, setFormData] = useState({
    creditCode: "",
    paymentType: "",
    fechaLimitePago: ""
  });

  const [seccion, setSeccion] = useState(null);

  const [section3Data, setSection3Data] = useState({
    respuestaSolucion: "",
    observacionCobro: ""
  });

  const [errors, setErrors] = useState({});
  const [observacionesGenerales, setObservacionesGenerales] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* ================================
     Cambios en formulario
  ================================= */

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    /* detectar sección según gestión */

    if (name === "paymentType") {

      const gestion = PAYMENT_TYPES.find(
        (g) => g.value == value
      );

      if (gestion) {
        setSeccion(gestion.seccion);
      }

    }

  };

  const handleSection3Change = (e) => {

    const { name, value } = e.target;

    setSection3Data((prev) => ({
      ...prev,
      [name]: value
    }));

  };

  /* ================================
     Capturar GPS
  ================================= */

  const handleGetLocation = async () => {

    try {

      await getCurrentLocation();

    } catch (error) {

      console.error("Error capturando GPS:", error);

    }

  };


  /* ================================
     Guardar cobro
  ================================= */

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formData.creditCode) {
    setErrors({ creditCode: "Código del crédito requerido" });
    return;
  }

  if (!formData.paymentType) {
    setErrors({ paymentType: "Seleccione gestión de cobranza" });
    return;
  }

  if (!location) {
    setErrors({ location: "Debe capturar ubicación GPS" });
    return;
  }

    if (
    (seccion === 2 || seccion === 3) &&
    !formData.fechaLimitePago
  ) {

    setErrors({
      fecha: "La fecha límite de pago es obligatoria"
    });

    return;
  }
  if (!observacionesGenerales.trim()) {
    setErrors({
      observaciones: "Las observaciones generales son obligatorias"
    });
    return;
  }
  setIsSubmitting(true);

  try {

    const formDataToSend = new FormData();

    // 🔹 básicos
    formDataToSend.append("codigo_credito", formData.creditCode);
    formDataToSend.append("tipo_gestion_id", formData.paymentType);
    formDataToSend.append(
      "observaciones_generales",
      observacionesGenerales || ""
    );

    // 📍 ubicación
    formDataToSend.append("ubicacion", JSON.stringify({
      latitud: location.latitude,
      longitud: location.longitude,
      precision: location.accuracy
    }));

    // 🔵 SECCIÓN 2 (CORREGIDO)
    if (seccion === 2) {

      formDataToSend.append("dias_atrasados", diasAtrasados || 0);

      if (formData.documento) {
        formDataToSend.append("documento", formData.documento);
      }

      if (formData.personas) {
        formDataToSend.append("personas", formData.personas);
      }
    }


   // 📅 FECHA LIMITE DE PAGO
      formDataToSend.append(
        "fecha_limite_pago",
        formData.fechaLimitePago || ""
      );

      // 🟣 SECCIÓN 3
      if (seccion === 3) {

      formDataToSend.append(
        "respuesta_solucion",
        section3Data.respuestaSolucion || ""
      );
    }

    // 🧪 DEBUG
    console.log("==== FORM DATA ====");
    for (let pair of formDataToSend.entries()) {
      console.log(pair[0], pair[1]);
    }

    const response = await apiClient.post("/v1/cobros", formDataToSend,{
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }
    );

    console.log("COBRO GUARDADO:", response);

    navigate("/history");

  } catch (error) {
    console.error("ERROR COMPLETO:", error);
    alert("Error guardando el cobro");
  }

  setIsSubmitting(false);
};

  return (

    <div className="min-h-screen bg-gray-50">

      <Navbar title="Registrar Cobro" />

      <div className="max-w-3xl mx-auto p-6">

        <Card>

          <h2 className="text-2xl font-bold mb-6">
            Registro de Cobro
          </h2>

          <form onSubmit={handleSubmit}>

            {/* ========================
               Código crédito
            ======================== */}

            <Input
              label="Código del Crédito"
              name="creditCode"
              value={formData.creditCode}
              onChange={handleChange}
              required
            />

            {/* ========================
               Tipo gestión
            ======================== */}

            <Select
              label="Gestión de Cobranza"
              name="paymentType"
              value={formData.paymentType}
              onChange={handleChange}
              options={PAYMENT_TYPES}
              required
            />

            {/* ========================
               SECCIÓN 2
            ======================== */}

            {seccion === 2 && (

              <Card className="my-4 bg-gray-50">

                <h3 className="font-bold mb-3">
                  Evidencia de Cobro
                </h3>
                <Input
                    label="Fecha límite de pago"
                    type="date"
                    name="fechaLimitePago"
                    value={formData.fechaLimitePago}
                    onChange={handleChange}
                  />

                <Input
                    label="Días Atrasados"
                    name="diasAtrasados"
                    value={diasAtrasados}
                    onChange={(e) => setDiasAtrasados(e.target.value)}
                  />

                <div className="mt-3">
                  <label className="block font-medium">
                    Foto del Documento de Cobro
                  </label>

                  <input
                  type="file"
                  className= "mt-2"
                  onChange={(e) =>
                    setFormData(prev => ({
                      ...prev,
                      documento: e.target.files[0]
                    }))
                  }
                  />
                </div>

                <div className="mt-3">
                  <label className="block font-medium">
                    Foto Personas Encontradas
                  </label>

                <input
                  type="file"
                  className= "mt-2"
                  onChange={(e) =>
                    setFormData(prev => ({
                      ...prev,
                      personas: e.target.files[0]
                    }))
                  }
                />
                </div>

                {/* ========================
                  OBSERVACIONES GENERALES (SIEMPRE)
                ======================== */}


              </Card>

            )}

            {/* ========================
               SECCIÓN 3
            ======================== */}

            {seccion === 3 && (

              <Card className="my-4 bg-blue-50 border border-white-300">

                <h3 className="font-bold mb-3">
                Seguimiento y Observaciones
                </h3>
                <Input
                    label="Fecha límite de pago"
                    type="date"
                    name="fechaLimitePago"
                    value={formData.fechaLimitePago}
                    onChange={handleChange}
                  />

                <textarea
                  className="w-full p-3 border rounded mt-3"
                  name="respuestaSolucion"
                  placeholder="Respuesta / solución o seguimiento"
                  value={section3Data.respuestaSolucion}
                  onChange={handleSection3Change}
                />

              </Card>

            )}

            {/* ========================
                OBSERVACIONES GENERALES
              ======================== */}

              <Card className="my-4 bg-gray-50">

                <h3 className="font-bold mb-3">
                  Observaciones Generales
                </h3>

                <textarea
                  className="w-full p-3 border rounded-xl mt-2 min-h-[120px]"
                  placeholder="Ingrese observaciones generales del cobro..."
                  value={observacionesGenerales}
                  onChange={(e) =>
                    setObservacionesGenerales(e.target.value)
                  }
                  required
                />

              </Card>

            {/* ========================
               GPS
            ======================== */}

            <div className="p-4 bg-blue-50 rounded mt-4">

              <Button
                type="button"
                onClick={handleGetLocation}
                disabled={gpsLoading}
                fullWidth
              >

                {gpsLoading
                  ? "Buscando señal GPS..."
                  : location
                  ? "Volver a Capturar"
                  : "Capturar Ubicación GPS"}

              </Button>

              {location && (

                <div className="text-sm mt-3">

                  <p>
                    Lat: {location.latitude.toFixed(6)}
                  </p>

                  <p>
                    Lng: {location.longitude.toFixed(6)}
                  </p>

                  <p>
                    Precisión: {location.accuracy.toFixed(0)} m
                  </p>

                </div>

              )}

              {gpsError && (

                <p className="text-red-500 mt-2 text-sm">
                  {gpsError}
                </p>

              )}

            </div>

            {/* ========================
               BOTONES
            ======================== */}

            <div className="flex gap-4 mt-6">

              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => navigate("/dashboard")}
              >
                Cancelar
              </Button>

              <Button
                type="submit"
                fullWidth
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Guardando..."
                  : "Guardar Cobro"}
              </Button>

            </div>

          </form>

        </Card>

      </div>

    </div>

  );

};

