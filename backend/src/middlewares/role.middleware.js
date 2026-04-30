const { pool, sql } = require('../config/db');// Agrega la conexión a la base de datos utilizando el pool y sql para ejecutar consultas, permitiendo que el middleware de roles pueda acceder a la información de los roles de los usuarios almacenados en la base de datos para realizar la verificación de permisos de manera eficiente y segura.

exports.checkRole = (...rolesPermitidos) => {// Agrega un middleware de verificación de roles que toma una lista de roles permitidos como argumentos, permitiendo que solo los usuarios con los roles especificados puedan acceder a ciertos endpoints de la API, mejorando la seguridad y el control de acceso en la aplicación.
  return async (req, res, next) => {
    try {

      const userId = req.user.id;

      const db = await pool;

      const result = await db.request()// Agrega una consulta para obtener el rol del usuario a partir de su ID, utilizando el método input para evitar inyecciones SQL y mejorar la seguridad de la aplicación al manejar las entradas del usuario de manera segura :D
        .input('usuario_id', sql.Int, userId)// Agrega una entrada de parámetro para el ID del usuario en la consulta SQL, utilizando el método input para evitar inyecciones SQL y mejorar la seguridad de la aplicación al manejar las entradas del usuario de manera segura :D
        .query(`
          SELECT r.nombre
          FROM usuario_roles ur
          INNER JOIN roles r ON ur.rol_id = r.id
          WHERE ur.usuario_id = @usuario_id
        `);

      if (result.recordset.length === 0) {
        return res.status(403).json({ message: 'Usuario sin rol asignado' });// Agrega un mensaje de error más específico para facilitar la depuración en caso de que el usuario no tenga un rol asignado en la base de datos, mejorando la experiencia del usuario al proporcionar información clara sobre el motivo del error.
      }

      const rolUsuario = result.recordset[0].nombre;

      if (!rolesPermitidos.includes(rolUsuario)) {
        return res.status(403).json({ message: 'No autorizado' });
      }

      next();

    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Error verificando rol' });// Agrega un mensaje de error más específico para facilitar la depuración en caso de que ocurra un error durante el proceso de verificación de roles, mejorando la experiencia del usuario al proporcionar información clara sobre el motivo del error.
    }
  };
};