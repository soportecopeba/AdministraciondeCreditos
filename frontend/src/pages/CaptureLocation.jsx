import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { useGeolocation } from "../hooks/useGeolocation";
import { LOCATION_TYPES, MAX_GPS_ACCURACY } from "../utils/constants";
import { useAuth } from "../hooks/useAuth";
import { apiClient } from "../services/api";


const GARANTIA_OPTIONS = [
  { label: "Garantía 1", value: 1 },
  { label: "Garantía 2", value: 2 },
  { label: "Garantía 3", value: 3 },
  { label: "Garantía 4", value: 4 },
  { label: "Personalizada", value: "custom" }
];

export const CaptureLocation = () => {

  const navigate = useNavigate();
  const { user } = useAuth();

  const { location, loading: gpsLoading, error: gpsError, getCurrentLocation } = useGeolocation();

 const [formData, setFormData] = useState({
  creditCode: "",
  type: "",
  numeroReferencia: "",
  numeroReferenciaCustom: "",
  observaciones: "",
  photo: null
});

  const [photoPreview, setPhotoPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  /* ===============================
     Manejo de inputs
  =============================== */

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: ""
      }));
    }

  };

  /* ===============================
     Manejo de foto
  =============================== */

  const handleFileChange = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      photo: file
    }));

    const reader = new FileReader();

    reader.onloadend = () => {
      setPhotoPreview(reader.result);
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

      console.error("Error obteniendo ubicación:", error);

    }

  };

  /* ===============================
     Validaciones
  =============================== */

  const validateForm = () => {

    const newErrors = {};

    if (!formData.creditCode) {
      newErrors.creditCode = "El código del crédito es requerido";
    }

    if (!formData.type) {
      newErrors.type = "Seleccione el tipo de ubicación";
    }

    if (!formData.photo) {
      newErrors.photo = "Debe subir una foto de referencia";
    }

    if (!location) {
      newErrors.location = "Debe capturar la ubicación GPS";
    }

    if (location && location.accuracy > MAX_GPS_ACCURACY) {
      newErrors.location = `Precisión GPS baja (${location.accuracy.toFixed(0)}m). Intente nuevamente.`;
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

    const numeroFinal =
      formData.numeroReferencia === "custom"
        ? formData.numeroReferenciaCustom
        : formData.numeroReferencia;

    const formDataToSend = new FormData();

    formDataToSend.append("codigo_credito", formData.creditCode);
    formDataToSend.append("tipo_ubicacion", formData.type);
    formDataToSend.append("numero_referencia", numeroFinal || 1);
    formDataToSend.append("observaciones", formData.observaciones || "");

    formDataToSend.append(
      "ubicacion",
      JSON.stringify({
        latitud: location.latitude,
        longitud: location.longitude,
        precision: location.accuracy
      })
    );

    formDataToSend.append("foto", formData.photo);

    console.log("=== FORM DATA UBICACION ===");
    for (let pair of formDataToSend.entries()) {
      console.log(pair[0], pair[1]);
    }

    const response = await apiClient.post(
      "/v1/ubicaciones",
      formDataToSend
    );

    console.log("Registro guardado:", response);

    setShowSuccess(true);

    setTimeout(() => {
      navigate("/history");
    }, 2000);

  } catch (error) {

    console.error("Error guardando ubicación:", error);

    setErrors({
      api: "No fue posible guardar la ubicación."
    });

  }

  setIsSubmitting(false);
};

  return (

    <div className="min-h-screen bg-gray-50">

      <Navbar title="Capturar Ubicación" />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <Card>

          <div className="mb-6">

            <h2 className="text-2xl font-bold text-gray-900">
              Registro de Ubicación
            </h2>

            <p className="text-gray-600 mt-2">
              Capture la ubicación de deudores, fiadores o garantías
            </p>

          </div>

          <div className="mb-6 p-3 bg-gray-100 border border-gray-300 rounded-lg">

            <p className="text-sm text-gray-700">
              <span className="font-semibold">Registrado por:</span>{" "}
              {user?.username || "Usuario"}
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            <Input
              label="Código del Crédito"
              name="creditCode"
              value={formData.creditCode}
              onChange={handleChange}
              placeholder="1000003353-99-1"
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

              {/* Tipo de Garantía */}
            {formData.type === "garantia" && (
              <Select
                label="Tipo de Garantía"
                name="numeroReferencia"
                value={formData.numeroReferencia}
                onChange={handleChange}
                options={GARANTIA_OPTIONS}
                placeholder="Seleccione la garantía"
              />
            )}

            {formData.numeroReferencia === "custom" && (
              <Input
                label="Número de Garantía"
                name="numeroReferenciaCustom"
                value={formData.numeroReferenciaCustom}
                onChange={handleChange}
                placeholder="Ej: 5"
              />
            )}

            {/* FOTO */}

            <div className="mb-6">

              <label className="block text-gray-700 font-medium mb-2">
                Foto de Referencia *
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3"
              />

              {errors.photo && (
                <p className="text-red-500 text-sm mt-1">{errors.photo}</p>
              )}

              {photoPreview && (

                <div className="mt-3">

                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-full max-w-sm rounded-lg border"
                  />

                </div>

              )}

            </div>

              {/* Observaciones Generales */}
            <Input
              label="Observaciones Generales (Opcional)"
              name="observaciones"
              value={formData.observaciones}
              onChange={handleChange}
              placeholder="Ingrese comentarios adicionales..."
            />

            {/* GPS */}

            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">

              <h3 className="font-semibold mb-2">
                Capturar Ubicación GPS
              </h3>

              <Button
                type="button"
                onClick={handleGetLocation}
                disabled={gpsLoading}
                variant="secondary"
                fullWidth
              >

                {gpsLoading
                  ? "Buscando señal GPS..."
                  : location
                  ? "Volver a capturar"
                  : "Capturar Ubicación"}

              </Button>

              {gpsError && (
                <p className="text-red-600 mt-2 text-sm">
                  {gpsError}
                </p>
              )}

              {location && (

                <div className="mt-3 text-sm">

                  <p>
                    <strong>Lat:</strong> {location.latitude}
                  </p>

                  <p>
                    <strong>Lng:</strong> {location.longitude}
                  </p>

                  <p>
                    <strong>Precisión:</strong> {location.accuracy.toFixed(0)} m
                  </p>

                </div>

              )}

              {errors.location && (
                <p className="text-red-500 text-sm mt-2">
                  {errors.location}
                </p>
              )}

            </div>

            {errors.api && (
              <div className="mb-4 text-red-600 text-sm">
                {errors.api}
              </div>
            )}

            <div className="flex space-x-4">

              <Button
                type="button"
                onClick={() => navigate("/dashboard")}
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
                {isSubmitting ? "Guardando..." : "Guardar Ubicación"}
              </Button>

            </div>

          </form>

          {showSuccess && (

            <div className="mt-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">

              Ubicación registrada correctamente.

            </div>

          )}

        </Card>

      </div>

    </div>

  );

};