import { useState } from 'react';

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

    const watchId = navigator.geolocation.watchPosition(

      (position) => {

        attempts++;

        const locationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date().toISOString()
        };

        if (!bestLocation || locationData.accuracy < bestLocation.accuracy) {
          bestLocation = locationData;
        }

        // si ya es buena precisión
        if (locationData.accuracy <= 10000) {

          navigator.geolocation.clearWatch(watchId);

          setLocation(locationData);
        setLoading(false);

         resolve(locationData);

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
        timeout: 15000
      }

    );

    // ⏱️ Seguridad: detener después de 15s o 5 intentos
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

    }, 10000);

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
    clearLocation,
  };
};
