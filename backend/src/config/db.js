const sql = require('mssql');
require('dotenv').config();

const config = {// Configuración de conexión a SQL Server utilizando variables de entorno para mayor seguridad y flexibilidad, permitiendo que los detalles de la conexión (como usuario, contraseña, servidor, base de datos y puerto) se gestionen de manera segura sin hardcodearlos en el código fuente.
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  port: parseInt(process.env.DB_PORT),
  options: {
    encrypt: false,// Configura la opción de cifrado para la conexión a SQL Server, estableciéndola en false para entornos de desarrollo o cuando el servidor no requiere cifrado, lo que puede mejorar el rendimiento al evitar la sobrecarga del cifrado en conexiones locales o seguras.
    trustServerCertificate: true
  }
};

const pool = new sql.ConnectionPool(config)// Establece una conexión a la base de datos utilizando un pool de conexiones para mejorar el rendimiento y la eficiencia en la gestión de conexiones a SQL Server, permitiendo que la aplicación maneje múltiples solicitudes de manera concurrente sin tener que abrir y cerrar conexiones repetidamente.  
  .connect()
  .then(pool => {
    console.log('✅ Conectado a SQL Server');
    return pool;
  })
  .catch(err => console.error('❌ Error conexión:', err));

module.exports = {// Exporta tanto el objeto sql para ejecutar consultas como el pool de conexiones para ser utilizado en otras partes de la aplicación, facilitando la reutilización de la conexión a la base de datos y la ejecución de consultas SQL de manera eficiente y segura en toda la aplicación.
  sql,
  pool
};