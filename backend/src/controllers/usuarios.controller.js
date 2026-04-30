const { pool, sql } = require('../config/db');
const bcrypt = require('bcryptjs');

exports.getUsuarios = async (req, res) => {
  try {
    const db = await pool;
// Realiza una consulta SQL para obtener la lista de usuarios junto con su rol, utilizando LEFT JOIN para incluir usuarios sin rol asignado, y ordenando los resultados por ID de usuario en orden descendente para mostrar los usuarios más recientes primero.
    const result = await db.request().query(`
      SELECT 
        u.id,
        u.username,
        u.nombre_completo,
        u.activo,
        u.created_at,
        r.nombre AS rol
      FROM usuarios u
      LEFT JOIN usuario_roles ur ON u.id = ur.usuario_id
      LEFT JOIN roles r ON ur.rol_id = r.id
      ORDER BY u.id DESC
    `);

    res.json(result.recordset);

  } catch (error) {//
    console.error(error);// Imprime el error en la consola para facilitar la depuración en caso de que ocurra un problema al obtener los usuarios desde la base de datos.
    res.status(500).json({ message: 'Error al obtener usuarios' });
  }
};

exports.createUsuario = async (req, res) => {
  const { username, nombre_completo, password, rol_id } = req.body;

  try {
    const db = await pool;

    const hash = await bcrypt.hash(password, 10);

    const userResult = await db.request()
      .input('username', sql.VarChar, username)
      .input('nombre_completo', sql.VarChar, nombre_completo)
      .input('password_hash', sql.VarChar, hash)
      .query(`
        INSERT INTO usuarios (username, nombre_completo, password_hash, activo, created_at)
        OUTPUT INSERTED.id
        VALUES (@username, @nombre_completo, @password_hash, 1, GETDATE())
      `);

    const usuario_id = userResult.recordset[0].id;

    await db.request()
      .input('usuario_id', sql.Int, usuario_id)
      .input('rol_id', sql.Int, rol_id)
      .query(`
        INSERT INTO usuario_roles (usuario_id, rol_id)
        VALUES (@usuario_id, @rol_id)
      `);

    res.status(201).json({ message: 'Usuario creado correctamente' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al crear usuario' });
  }
};