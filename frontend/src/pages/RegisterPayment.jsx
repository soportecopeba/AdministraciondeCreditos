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
  const [showSuccess, setShowSuccess] =useState(false);

  // PREVIEWS
  const [documentoPreview, setDocumentoPreview] = useState(null);
  const [personasPreview, setPersonasPreview] = useState(null);

  /* ================================
     Cambios en formulario
  ================================= */

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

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
     PREVIEW IMAGENES
  ================================= */

  const handleFilePreview = (file, type) => {

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {

      if (type === "documento") {
        setDocumentoPreview(reader.result);
      }

      if (type === "personas") {
        setPersonasPreview(reader.result);
      }

    };

    reader.readAsDataURL(file);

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

      const creditRegex =
        /^\d{9}-\d{1,2}-\d{1}$/;

      if (
        !creditRegex.test(
          formData.creditCode
        )
      ) {

        setErrors({
          creditCode:
            "Formato inválido. Ej: 100003353-99-9"
        });

        return;

      }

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

      // 🔵 SECCIÓN 2
      if (seccion === 2) {

        formDataToSend.append(
          "dias_atrasados",
          diasAtrasados || 0
        );

        if (formData.documento) {
          formDataToSend.append(
            "documento",
            formData.documento
          );
        }

        if (formData.personas) {
          formDataToSend.append(
            "personas",
            formData.personas
          );
        }

      }

      // 📅 FECHA LIMITE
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

      console.log("==== FORM DATA ====");

      for (let pair of formDataToSend.entries()) {
        console.log(pair[0], pair[1]);
      }

      const response = await apiClient.post(
        "/v1/cobros",
        formDataToSend,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );
        console.log(
          "COBRO GUARDADO:",
          response
        );

        setShowSuccess(true);

        setTimeout(() => {

          navigate("/history");

        }, 2000);

    } catch (error) {

      console.error("ERROR COMPLETO:", error);

      alert("Error guardando el cobro");

    }

    setIsSubmitting(false);

  };

  return (

    <div className="min-h-screen bg-slate-100">

      <Navbar title="Registrar Cobro" />

      <div className="max-w-5xl mx-auto px-4 py-6 md:py-10">

        <Card className="bg-white rounded-3xl shadow-2xl border border-slate-100 p-4 md:p-8">

          {/* HEADER */}

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8">

            <div>

              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800">
                Registro de Cobro
              </h2>

              <p className="text-slate-500 mt-2">
                Complete la información para registrar un nuevo cobro
              </p>

            </div>

            <div className="hidden md:flex items-center justify-center w-24 h-24 rounded-3xl bg-green-50">

              <span className="text-5xl">
                💵
              </span>

            </div>

          </div>

          {/* USER */}

          <div className="mb-6 bg-slate-50 border border-slate-200 rounded-2xl p-4">

            <p className="text-sm text-slate-600">

              <span className="font-bold text-slate-800">
                Registrado por:
              </span>{" "}

              {user?.username || "Usuario"}

            </p>

          </div>

          <form onSubmit={handleSubmit}>

            {/* INFO PRINCIPAL */}

            <Card className="mb-6 border border-blue-100 bg-blue-50/30 p-5 rounded-3xl">

              <div className="flex items-center gap-3 mb-5">

                <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
                  <span className="text-2xl">📍</span>
                </div>

                <h3 className="text-xl font-bold text-blue-800">
                  Información Principal
                </h3>

              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  <Input
                    label="Código del Crédito"
                    name="creditCode"
                    value={formData.creditCode}
                    onChange={handleChange}
                    placeholder="100003353-99-9"
                    maxLength={13}
                    error={errors.creditCode}
                    required
                  />

                <Select
                  label="Gestión de Cobranza"
                  name="paymentType"
                  value={formData.paymentType}
                  onChange={handleChange}
                  options={PAYMENT_TYPES}
                  required
                />

              </div>

            </Card>

            {/* SECCION 2 */}

            {seccion === 2 && (

            <Card className="my-6 border border-green-100 bg-green-50/30 rounded-3xl p-5">

                <div className="flex items-center gap-3 mb-5">

                    <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center">

                        <span className="text-2xl">
                            📸
                        </span>

                    </div>

                    <h3 className="text-xl font-bold text-green-700">
                        Evidencia de Cobro
                    </h3>

                </div>

                {/* FECHA + DIAS */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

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
                        onChange={(e)=>
                            setDiasAtrasados(
                                e.target.value
                            )
                        }
                    />

                </div>

            {/* EVIDENCIA FOTOGRÁFICA */}

            <div className="mt-6">

              <div className="flex items-center gap-3 mb-5">

                <div className="
                  w-12 h-12
                  rounded-2xl
                  bg-green-100
                  flex
                  items-center
                  justify-center
                ">

                  <span className="text-2xl">
                    📸
                  </span>

                </div>

                <h3 className="
                  text-xl
                  font-bold
                  text-green-700
                ">

                  Evidencia Fotográfica

                </h3>

              </div>

              <div className="
                grid
                grid-cols-2
                gap-4
              ">

                {/* DOCUMENTO */}

                <div>

                  <label className="
                    block
                    text-sm
                    font-semibold
                    text-slate-700
                    mb-3
                  ">

                  Foto Documento de Cobro

                  </label>

                  {!documentoPreview && (

                    <label className="
                      border-2
                      border-dashed
                      border-slate-300
                      rounded-2xl
                      bg-white
                      p-4
                      flex
                      flex-col
                      items-center
                      justify-center
                      text-center
                      cursor-pointer
                      hover:border-green-500
                      transition-all
                      min-h-[140px]
                    ">

                      <div className="text-4xl mb-2">
                        📄
                      </div>

                      <p className="
                        font-semibold
                        text-slate-700
                        text-sm
                      ">

                        Subir archivo

                      </p>

                      <p className="
                        text-xs
                        text-slate-400
                        mt-1
                      ">

                        JPG, PNG, PDF

                      </p>

                      <input
                        type="file"
                        className="hidden"
                        onChange={(e)=>{

                          const file =
                            e.target.files[0];

                          setFormData(prev=>({

                            ...prev,

                            documento:file

                          }));

                          handleFilePreview(
                            file,
                            "documento"
                          );

                        }}
                      />

                    </label>

                  )}

                  {documentoPreview && (

                    <div className="mt-2">

                      <img
                        src={documentoPreview}
                        alt="Documento"
                        className="
                          w-full
                          h-[180px]
                          object-cover
                          rounded-2xl
                          border
                        "
                      />

                      <button
                        type="button"
                        className="
                          text-green-600
                          text-sm
                          mt-2
                          font-medium
                        "
                        onClick={()=>{

                          setDocumentoPreview(null);

                          setFormData(prev=>({

                            ...prev,

                            documento:null

                          }));

                        }}
                      >

                        Cambiar archivo

                      </button>

                    </div>

                  )}

                </div>

                {/* PERSONAS */}

                <div>

                  <label className="
                    block
                    text-sm
                    font-semibold
                    text-slate-700
                    mb-3
                  ">

                    Foto Personas Encontradas

                  </label>

                  {!personasPreview && (

                    <label className="
                      border-2
                      border-dashed
                      border-slate-300
                      rounded-2xl
                      bg-white
                      p-4
                      flex
                      flex-col
                      items-center
                      justify-center
                      text-center
                      cursor-pointer
                      hover:border-green-500
                      transition-all
                      min-h-[140px]
                    ">

                      <div className="text-4xl mb-2">
                        👤
                      </div>

                      <p className="
                        font-semibold
                        text-slate-700
                        text-sm
                      ">

                        Subir archivo

                      </p>

                      <p className="
                        text-xs
                        text-slate-400
                        mt-1
                      ">

                        JPG, PNG,PDF

                      </p>

                      <input
                        type="file"
                        className="hidden"
                        onChange={(e)=>{

                          const file =
                            e.target.files[0];

                          setFormData(prev=>({

                            ...prev,

                            personas:file

                          }));

                          handleFilePreview(
                            file,
                            "personas"
                          );

                        }}
                      />

                    </label>

                  )}

                  {personasPreview && (

                    <div className="mt-2">

                      <img
                        src={personasPreview}
                        alt="Personas"
                        className="
                          w-full
                          h-[180px]
                          object-cover
                          rounded-2xl
                          border
                        "
                      />

                      <button
                        type="button"
                        className="
                          text-green-600
                          text-sm
                          mt-2
                          font-medium
                        "
                        onClick={()=>{

                          setPersonasPreview(null);

                          setFormData(prev=>({

                            ...prev,

                            personas:null

                          }));

                        }}
                      >

                        Cambiar archivo

                      </button>

                    </div>

                  )}

                </div>

              </div>

            </div>

            </Card>

            )}
            {/* SECCION 3 */}

            {seccion === 3 && (

              <Card className="my-6 border border-blue-100 bg-blue-50/30 rounded-3xl p-5">

                <h3 className="text-xl font-bold text-blue-700 mb-5">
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
                  className="w-full p-4 border border-slate-200 rounded-2xl mt-4 min-h-[140px]"
                  name="respuestaSolucion"
                  placeholder="Respuesta / solución o seguimiento"
                  value={section3Data.respuestaSolucion}
                  onChange={handleSection3Change}
                />

              </Card>

            )}

            {/* OBSERVACIONES */}

            <Card className="my-6 border border-yellow-100 bg-yellow-50/30 rounded-3xl p-5">

              <div className="flex items-center gap-3 mb-5">

                <div className="w-12 h-12 rounded-2xl bg-yellow-100 flex items-center justify-center">
                  <span className="text-2xl">📝</span>
                </div>

                <h3 className="text-xl font-bold text-yellow-700">
                  Observaciones
                </h3>

              </div>

              <textarea
                className="w-full p-4 border border-slate-200 rounded-2xl mt-2 min-h-[140px] outline-none"
                placeholder="Ingrese observaciones generales del cobro..."
                value={observacionesGenerales}
                onChange={(e) =>
                  setObservacionesGenerales(e.target.value)
                }
                required
              />

            </Card>

            {/* GPS */}

            <div className="mt-6 rounded-3xl border border-blue-100 bg-blue-50/40 p-6 shadow-sm">

              <h3 className="text-xl font-bold text-blue-800 mb-4">
                Ubicación GPS
              </h3>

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

                <div className="text-sm mt-4 text-slate-700">

                  <p>
                    <strong>Lat:</strong>{" "}
                    {location.latitude.toFixed(6)}
                  </p>

                  <p>
                    <strong>Lng:</strong>{" "}
                    {location.longitude.toFixed(6)}
                  </p>

                  <p>
                    <strong>Precisión:</strong>{" "}
                    {location.accuracy.toFixed(0)} m
                  </p>

                </div>

              )}

              {gpsError && (

                <p className="text-red-500 mt-3 text-sm">
                  {gpsError}
                </p>

              )}

            </div>

            {/* BOTONES */}

            <div className="flex flex-col md:flex-row gap-4 mt-8">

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
          {showSuccess && (

            <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 ">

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
                  bg-green-100
                  mx-auto
                  flex
                  items-center
                  justify-center
                  mb-5
                ">

                  <span className="text-4xl">
                    ✅
                  </span>

                </div>

                <h3 className="
                  text-2xl
                  font-bold
                  text-slate-800
                ">
                  Cobro registrado
                </h3>

                <p className="
                  text-slate-500
                  mt-3
                ">
                  El cobro se guardó correctamente.
                </p>

                <p className="
                  text-green-600
                  font-semibold
                  mt-5
                ">
                  Redirigiendo al historial...
                </p>

              </div>

            </div>

          )}

        </Card>

      </div>

    </div>

  );

};