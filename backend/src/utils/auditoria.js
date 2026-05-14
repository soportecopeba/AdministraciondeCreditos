const pool = require("../config/db");

const registrarAuditoria = async (

  usuario_id,
  accion,
  descripcion,
  ip

) => {

  try {

    await pool.query(

      `
      INSERT INTO auditoria
      (usuario_id, accion, descripcion, ip)
      VALUES (?, ?, ?, ?)
      `,

      [
        usuario_id,
        accion,
        descripcion,
        ip
      ]

    );

  } catch (error) {

    console.error(
      "Error auditoría:",
      error
    );

  }

};

module.exports = registrarAuditoria;