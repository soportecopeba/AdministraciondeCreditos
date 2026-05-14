const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const registrarAuditoria = require("../utils/auditoria");

exports.login = async (req, res) => {

  const body = req.body || {};

  const username = body.username;
  const password = body.password;

  if (!username || !password) {
    return res.status(400).json({
      message: "Usuario y contraseña son obligatorios"
    });
  }

  try {

    const [rows] = await pool.query(`
      SELECT
        u.id,
        u.username,
        u.nombre_completo,
        u.password_hash AS password_hash,
        r.nombre AS rol
      FROM usuarios u
      LEFT JOIN usuario_roles ur
        ON u.id = ur.usuario_id
      LEFT JOIN roles r
        ON ur.rol_id = r.id
      WHERE u.username = ?
    `, [username]);

    if (rows.length === 0) {
      return res.status(401).json({
        message: "Usuario no encontrado"
      });
    }

    const user = rows[0];

    const passwordValida = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordValida) {
      return res.status(401).json({
        message: "Contraseña incorrecta"
      });
    }

    const token = jwt.sign(

      {
        id: user.id,
        username: user.username,
        rol: user.rol
      },
      process.env.JWT_SECRET,
      { expiresIn: "30m" }
    );

     await registrarAuditoria(

          user.id,

          "LOGIN",

          `Inicio sesión usuario ${user.username}`,

          req.ip

     );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        nombre_completo: user.nombre_completo,
        rol: user.rol
      }
    });

  } catch (error) {

    console.error("ERROR LOGIN:", error);

    res.status(500).json({
      message: "Error en login"
    });

  }

};