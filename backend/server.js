require('dotenv').config();
const app = require('./src/app');// Importa la configuración de variables de entorno desde el archivo .env, permitiendo que la aplicación acceda a configuraciones sensibles como claves de API, URLs de bases de datos y otros parámetros de configuración sin hardcodearlos en el código fuente, lo que mejora la seguridad y la flexibilidad de la aplicación.

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});