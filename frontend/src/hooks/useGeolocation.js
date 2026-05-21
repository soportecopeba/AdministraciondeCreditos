import { useState } from "react";

export const useGeolocation = () => {

  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getCurrentLocation = () => {

    return new Promise((resolve, reject) => {

      if (!navigator.geolocation) {

        const msg = "GPS no soportado";

        setError(msg);

        reject(new Error(msg));

        return;

      }

      setLoading(true);
      setError(null);

      let bestLocation = null;
      let attempts = 0;
      const MAX_ATTEMPTS = 10;

      const watchId = navigator.geolocation.watchPosition(

        (position) => {

          attempts++;

          const locationData = {

            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date().toISOString()

          };

          console.log(
            `Intento ${attempts} → Precisión: ${locationData.accuracy}m`
          );

          // guardar la mejor ubicación
          if (
            !bestLocation ||
            locationData.accuracy < bestLocation.accuracy
          ) {

            bestLocation = locationData;

            setLocation(bestLocation);

          }

          // precisión excelente
          if (locationData.accuracy <= 15) {

            navigator.geolocation.clearWatch(watchId);

            setLoading(false);

            resolve(locationData);

            return;

          }

          // demasiados intentos
          if (attempts >= MAX_ATTEMPTS) {

            navigator.geolocation.clearWatch(watchId);

            setLoading(false);

            resolve(bestLocation);

          }

        },

        (err) => {

          navigator.geolocation.clearWatch(watchId);

          setError("Error obteniendo GPS");

          setLoading(false);

          reject(err);

        },

        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 20000
        }

      );

      // seguridad máxima
      setTimeout(() => {

        navigator.geolocation.clearWatch(watchId);

        if (bestLocation) {

          setLocation(bestLocation);

          setLoading(false);

          resolve(bestLocation);

        } else {

          setError("No se pudo obtener ubicación");

          setLoading(false);

          reject();

        }

      }, 25000);

    });

  };

  const clearLocation = () => {

    setLocation(null);
    setError(null);

  };

  return {

    location,
    loading,
    error,
    getCurrentLocation,
    clearLocation

  };

};