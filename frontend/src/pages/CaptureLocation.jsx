import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { useGeolocation } from "../hooks/useGeolocation";
import {
  LOCATION_TYPES,
  MAX_GPS_ACCURACY
} from "../utils/constants";

import { useAuth } from "../hooks/useAuth";
import { apiClient } from "../services/api";

const GARANTIA_OPTIONS = [
  {
    label: "Derechos posesorios",
    value: "derechos_posesorios"
  },
  {
    label: "Registrado",
    value: "registrado"
  }
];

export const CaptureLocation = () => {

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
    type: "",
    nombrePersona:"",

    tipoGarantia: "",

    numeroGarantia: "",

    finca: "",
    folio: "",
    libro: "",

    referenciasUbicacion: "",

    photo1: null,
    photo2: null
  });

  const [photoPreview1, setPhotoPreview1] = useState(null);
  const [photoPreview2, setPhotoPreview2] = useState(null);

  const [errors, setErrors] = useState({});

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showSuccess, setShowSuccess] = useState(false);

  const getPersonaLabel = () => {

  switch(formData.type){

    case "deudor":
      return "Nombre del Deudor";

    case "codeudor":
      return "Nombre del Codeudor";

    case "fiador":
      return "Nombre del Fiador";

    case "garantia":
      return "Nombre del Dueño de la Garantía";

    default:
      return "Nombre";

  }

};

  /* ===============================
     Manejo de inputs
  =============================== */

const handleChange = (e) => {

  const { name,value } = e.target;

  if(name==="type"){

    if(value!=="garantia"){

      setFormData(prev=>({

        ...prev,

        type:value,

        tipoGarantia:"",

        finca:"",

        folio:"",

        libro:""

      }));

      return;

    }

  }

  setFormData(prev=>({

    ...prev,

    [name]:value

  }));


  if(errors[name]){

    setErrors(prev=>({

      ...prev,

      [name]:""

    }));

  }

};

  /* ===============================
     Manejo de foto
  =============================== */

  const handleFileChange = (
    e,
    photoKey,
    previewKey
  ) => {

    const file = e.target.files[0];

    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      [photoKey]: file
    }));

    const reader = new FileReader();

    reader.onloadend = () => {

      if (previewKey === "preview1") {
        setPhotoPreview1(reader.result);
      }

      if (previewKey === "preview2") {
        setPhotoPreview2(reader.result);
      }

    };

    reader.readAsDataURL(file);

  };

  /* ===============================
     Capturar GPS
  =============================== */

  const handleGetLocation = async () => {

    try {

      await getCurrentLocation();

    } catch (error) {

      console.error(
        "Error obteniendo ubicación:",
        error
      );

    }

  };

  /* ===============================
     Validaciones
  =============================== */

  const validateForm = () => {

    const newErrors = {};

    if (!formData.creditCode) {

        newErrors.creditCode =
          "El código del crédito es requerido";

      }

      const creditRegex =
      /^\d{9}-\d{1,2}-\d{1}$/;

      if (
        formData.creditCode &&
        !creditRegex.test(
          formData.creditCode
        )
      ) {

        newErrors.creditCode =
          "Formato válido: 100003353-99-2 o 100003353-5-1";

      }

    if (!formData.type) {

      newErrors.type =
        "Seleccione el tipo de ubicación";

    }

    if (!formData.nombrePersona.trim()) {

        newErrors.nombrePersona =
          "Debe ingresar el nombre.";

      }

    if (!formData.photo1) {

      newErrors.photo1 =
        "Debe subir una foto de referencia";

    }

    if (!formData.photo2) {

      newErrors.photo2 =
        "Debe subir una foto de referencia";

    }

    if (!location) {

      newErrors.location =
        "Debe capturar la ubicación GPS";

    }

    if (
      !formData.referenciasUbicacion.trim()
    ) {

      newErrors.referenciasUbicacion =
        "Las referencias son obligatorias";

    }

    if (
      location &&
      location.accuracy > MAX_GPS_ACCURACY
    ) {

      newErrors.location =
        `Precisión GPS baja (${location.accuracy.toFixed(0)}m). Intente nuevamente.`;

    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;

  };

  /* ===============================
     Guardar registro
  =============================== */

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {

      const formDataToSend = new FormData();

      formDataToSend.append(
        "codigo_credito",
        formData.creditCode
      );

      formDataToSend.append(
        "tipo_ubicacion",
        formData.type
      );
      
      formDataToSend.append(
        "nombre_persona",
        formData.nombrePersona
      );

      formDataToSend.append(
        "tipo_garantia",
        formData.tipoGarantia || ""
      );

      formDataToSend.append(
        "numero_garantia",
        formData.numeroGarantia || ""
      );

      formDataToSend.append(
        "finca",
        formData.finca || ""
      );

      formDataToSend.append(
        "folio",
        formData.folio || ""
      );

      formDataToSend.append(
        "libro",
        formData.libro || ""
      );

      formDataToSend.append(
        "observaciones",
        formData.referenciasUbicacion || ""
      );

      formDataToSend.append(
        "ubicacion",
        JSON.stringify({
          latitud: location.latitude,
          longitud: location.longitude,
          precision: location.accuracy
        })
      );

      formDataToSend.append(
        "foto1",
        formData.photo1
      );

      formDataToSend.append(
        "foto2",
        formData.photo2
      );


      for (
        let pair of formDataToSend.entries()
      ) {

        console.log(pair[0], pair[1]);

      }

      const response =
        await apiClient.post(
          "/v1/ubicaciones",
          formDataToSend
        );

      console.log(
        "Registro guardado:",
        response
      );

      setShowSuccess(true);

      setTimeout(() => {

        navigate("/history");

      }, 2000);

    } catch (error) {

      console.error(
        "Error guardando ubicación:",
        error
      );

      setErrors({

        api:
          error.response?.data?.message ||

          "No fue posible guardar la ubicación."

      });

    }

    setIsSubmitting(false);

  };

  return (

    <div className="min-h-screen bg-slate-100">

      <Navbar title="Capturar Ubicación" />

      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8">

        <Card className="bg-white rounded-3xl shadow-2xl border border-slate-100 p-4 md:p-8">

          {/* HEADER */}

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">

            <div>

              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800">
                Registro de Ubicación
              </h2>

              <p className="text-slate-500 mt-2">
                Capture la ubicación de deudores,
                fiadores o garantías
              </p>

            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">

              <p className="text-sm text-slate-600">

                <span className="font-bold text-slate-800">
                  Registrado por:
                </span>{" "}

                {user?.username || "Usuario"}

              </p>

            </div>

          </div>

          <form onSubmit={handleSubmit}>

            {/* GRID PRINCIPAL */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

              {/* INFORMACION GENERAL */}

              <Card className="border border-blue-100 bg-blue-50/30 rounded-3xl p-4 md:p-5">

                <div className="flex items-center gap-3 mb-5">

                  <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
                    <span className="text-2xl">
                      📘
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-blue-800">
                    Información General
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
                    label="Tipo de Ubicación"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    options={LOCATION_TYPES}
                    error={errors.type}
                    placeholder="Seleccione el tipo"
                    required
                  />

                  <Input
                    label={`${getPersonaLabel()} *`}
                    name="nombrePersona"
                    value={formData.nombrePersona}
                    onChange={handleChange}
                    placeholder={`Ingrese ${getPersonaLabel().toLowerCase()}`}
                    error={errors.nombrePersona}
                    required
                  />
                                    
                   {formData.type === "garantia" && (

                    <Select
                      label="Tipo de Garantía"
                      name="tipoGarantia"
                      value={formData.tipoGarantia}
                      onChange={handleChange}
                      options={GARANTIA_OPTIONS}
                      placeholder="Seleccione tipo"
                      error={errors.tipoGarantia}
                    />

                  )}

                  <Input
                    label="No. Garantía"
                    name="numeroGarantia"
                    value={formData.numeroGarantia}
                    onChange={handleChange}
                    placeholder="Ingrese número"
                    error={errors.numeroGarantia}
                  />

                </div>

              </Card>

             {/* DATOS REGISTRALES */}

              {formData.tipoGarantia === "registrado" && (

                <Card className="border border-green-100 bg-green-50/30 rounded-3xl p-4 md:p-5">

                  <div className="flex items-center gap-3 mb-5">

                    <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center">
                      <span className="text-2xl">
                        📄
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-green-700">
                      Datos Registrales
                    </h3>

                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

                    <Input
                      label="Finca"
                      name="finca"
                      value={formData.finca}
                      onChange={handleChange}
                      placeholder="No."
                      error={errors.finca}
                    />

                    <Input
                      label="Folio"
                      name="folio"
                      value={formData.folio}
                      onChange={handleChange}
                      placeholder="No."
                      error={errors.folio}
                    />

                    <Input
                      label="Libro"
                      name="libro"
                      value={formData.libro}
                      onChange={handleChange}
                      placeholder="No."
                      error={errors.libro}
                    />

                  </div>

                </Card>

              )}

              {/* EVIDENCIA */}

              <Card className="border border-yellow-100 bg-yellow-50/30 rounded-3xl p-4 md:p-5">

                <div className="flex items-center gap-3 mb-5">

                  <div className="w-12 h-12 rounded-2xl bg-yellow-100 flex items-center justify-center">
                    <span className="text-2xl">
                      📸
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-yellow-700">
                    Evidencia Fotográfica
                  </h3>

                </div>

                <div className="grid grid-cols-2 gap-4">

                  {/* FOTO 1 */}

                  <div>

                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Foto de Referencia 1 *
                    </label>

                    {!photoPreview1 && (

                      <label className="border-2 border-dashed border-slate-300 rounded-2xl bg-white p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-500 transition-all min-h-[140px]">

                        <div className="text-4xl mb-2">
                          ☁️
                        </div>

                        <p className="font-semibold text-slate-700 text-sm">
                          Subir archivo
                        </p>

                        <p className="text-xs text-slate-400 mt-1">
                          JPG, PNG
                        </p>

                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileChange(
                              e,
                              "photo1",
                              "preview1"
                            )
                          }
                        />

                      </label>

                    )}

                    {photoPreview1 && (

                      <div className="mt-2">

                        <img
                          src={photoPreview1}
                          alt="Preview 1"
                          className="w-full h-[180px] object-cover rounded-2xl border"
                        />

                        <button
                          type="button"
                          className="text-blue-600 text-sm mt-2 font-medium"
                          onClick={() => {
                            setPhotoPreview1(null);
                          }}
                        >
                          Cambiar archivo
                        </button>

                      </div>

                    )}

                    {errors.photo1 && (

                      <p className="text-red-500 text-sm mt-2">
                        {errors.photo1}
                      </p>

                    )}

                  </div>

                  {/* FOTO 2 */}

                  <div>

                    <label className="block text-sm font-semibold text-slate-700 mb-3">
                      Foto de Referencia 2 *
                    </label>

                    {!photoPreview2 && (

                      <label className="border-2 border-dashed border-slate-300 rounded-2xl bg-white p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-500 transition-all min-h-[140px]">

                        <div className="text-4xl mb-2">
                          ☁️
                        </div>

                        <p className="font-semibold text-slate-700 text-sm">
                          Subir archivo
                        </p>

                        <p className="text-xs text-slate-400 mt-1">
                          JPG, PNG
                        </p>

                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileChange(
                              e,
                              "photo2",
                              "preview2"
                            )
                          }
                        />

                      </label>

                    )}

                    {photoPreview2 && (

                      <div className="mt-2">

                        <img
                          src={photoPreview2}
                          alt="Preview 2"
                          className="w-full h-[180px] object-cover rounded-2xl border"
                        />

                        <button
                          type="button"
                          className="text-blue-600 text-sm mt-2 font-medium"
                          onClick={() => {
                            setPhotoPreview2(null);
                          }}
                        >
                          Cambiar archivo
                        </button>

                      </div>

                    )}

                    {errors.photo2 && (

                      <p className="text-red-500 text-sm mt-2">
                        {errors.photo2}
                      </p>

                    )}

                  </div>

                </div>

              </Card>

              {/* REFERENCIAS */}

              <Card className="border border-purple-100 bg-purple-50/30 rounded-3xl p-4 md:p-5">

                <div className="flex items-center gap-3 mb-5">

                  <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center">
                    <span className="text-2xl">
                      📍
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-purple-700">
                    Referencias de Ubicación
                  </h3>

                </div>

                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Referencia detallada del lugar *
                </label>

                <textarea
                  name="referenciasUbicacion"
                  value={formData.referenciasUbicacion}
                  onChange={handleChange}
                  placeholder="Ingrese referencias detalladas de la ubicación..."
                  className="w-full border border-slate-200 rounded-2xl px-4 py-4 min-h-[180px] outline-none"
                />

                {errors.referenciasUbicacion && (

                  <p className="text-red-500 text-sm mt-2">
                    {errors.referenciasUbicacion}
                  </p>

                )}

              </Card>

            </div>

            {/* GPS */}

            <Card className="mt-6 border border-blue-100 bg-blue-50/30 rounded-3xl p-4 md:p-5">

              <div className="flex items-center gap-3 mb-5">

                <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
                  <span className="text-2xl">
                    📡
                  </span>
                </div>

                <h3 className="text-xl font-bold text-blue-700">
                  Ubicación GPS
                </h3>

              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* INFO */}

                <div className="bg-white rounded-2xl border border-slate-200 p-4">

                  <div className="space-y-4 text-sm">

                    <div>
                      <p className="text-slate-400">
                        Latitud
                      </p>

                      <p className="font-bold text-slate-700">
                        {location
                          ? location.latitude
                          : "--"}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-400">
                        Longitud
                      </p>

                      <p className="font-bold text-slate-700">
                        {location
                          ? location.longitude
                          : "--"}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-400">
                        Precisión
                      </p>

                      <p className="font-bold text-slate-700">
                        {location
                          ? `${location.accuracy.toFixed(0)} m`
                          : "--"}
                      </p>
                    </div>

                  </div>

                </div>

                
                {/* BOTON GPS */}

                <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between">

                  <div>

                    <h4 className="font-bold text-slate-700 mb-2">
                      Capturar ubicación
                    </h4>

                    <p className="text-sm text-slate-500 mb-5">
                      Presione el botón para capturar
                      las coordenadas actuales.
                    </p>

                  </div>

                  <div>

                    <Button
                      type="button"
                      onClick={handleGetLocation}
                      disabled={gpsLoading}
                      variant="secondary"
                      fullWidth
                    >

                      {gpsLoading
                        ? "Buscando GPS..."
                        : location
                        ? "Capturar nuevamente"
                        : "Capturar Ubicación"}

                    </Button>

                    {gpsError && (

                      <p className="text-red-500 text-sm mt-3">
                        {gpsError}
                      </p>

                    )}

                    {errors.location && (

                      <p className="text-red-500 text-sm mt-3">
                        {errors.location}
                      </p>

                    )}

                    {location && (

                      <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-3">

                        <p className="text-green-700 text-sm font-semibold">
                          GPS disponible
                        </p>

                        <p className="text-xs text-green-600 mt-1">
                          Precisión alta
                        </p>

                      </div>

                    )}

                  </div>

                </div>

              </div>

            </Card>

            {/* ERROR API */}

            {errors.api && (

              <div className="mt-4 text-red-500 text-sm">
                {errors.api}
              </div>

            )}

            {/* BOTONES */}

            <div className="flex flex-col md:flex-row gap-4 mt-8">

              <Button
                type="button"
                onClick={() =>
                  navigate("/dashboard")
                }
                variant="outline"
                fullWidth
              >
                Cancelar
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
                fullWidth
              >
                {isSubmitting
                  ? "Guardando..."
                  : "Guardar Ubicación"}
              </Button>

            </div>

          </form>

            {showSuccess && (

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
                    bg-green-100
                    mx-auto
                    flex
                    items-center
                    justify-center
                    mb-5
                  ">

                    <span className="text-4xl">
                      📍
                    </span>

                  </div>

                  <h3 className="
                    text-2xl
                    font-bold
                    text-slate-800
                  ">

                    Ubicación registrada

                  </h3>

                  <p className="
                    text-slate-500
                    mt-3
                  ">

                    La ubicación fue guardada correctamente.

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