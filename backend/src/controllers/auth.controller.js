const { pool, sql } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');



exports.login = async (req, res) => {// Agrega un controlador de login que maneja la autenticación de usuarios, verificando las credenciales proporcionadas y generando un token JWT para su uso en futuras solicitudes a la API, implementando medidas de seguridad como el hashing de contraseñas y la verificación de tokens para proteger los endpoints de la aplicación

const body = req.body || {};
const username = body.username;
const password = body.password;

if (!username || !password) {
  return res.status(400).json({
    message: "Usuario y contraseña son obligatorios"
  });
}

  try {
    
    const db = await pool;

    const result = await db.request()
      .input('username', sql.VarChar, username)// Agrega una entrada de parámetro para el nombre de usuario en la consulta SQL, utilizando el método input para evitar inyecciones SQL y mejorar la seguridad de la aplicación al manejar las entradas del usuario de manera segura :D
      .query(`
        SELECT 
          u.id,
          u.username,
          u.password_hash,
          r.nombre AS rol
        FROM usuarios u
        LEFT JOIN usuario_roles ur ON u.id = ur.usuario_id
        LEFT JOIN roles r ON ur.rol_id = r.id
        WHERE u.username = @username
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ message: 'Usuario no encontrado' });// Agrega un mensaje de error más específico para facilitar la depuración en caso de que el usuario no se encuentre en la base de datos durante el proceso de login
    }

    const user = result.recordset[0];

    const passwordValida = await bcrypt.compare(password, user.password_hash);

    if (!passwordValida) {
      return res.status(401).json({ message: 'Contraseña incorrecta' });// Agrega un mensaje de error más específico para facilitar la depuración en caso de que la contraseña proporcionada sea incorrecta durante el proceso de login, mejorando la experiencia del usuario al proporcionar información clara sobre el motivo del error.
    }

    const token = jwt.sign(
  {
    id: user.id,
    username: user.username,
    rol: user.rol
  },
  process.env.JWT_SECRET,
  { expiresIn: "1h" }
);

res.json({
  token,
  user: {
    id: user.id,
    username: user.username,
    nombre_completo: user.nombre_completo,
    rol: user.rol
  }
});// Devuelve el token JWT al cliente después de un login exitoso, permitiendo que el cliente lo use para autenticarse en futuras solicitudes a la API

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error en login' }); // Agrega un mensaje de error más específico para facilitar la depuración en caso de que ocurra un error durante el proceso de login
  }
};