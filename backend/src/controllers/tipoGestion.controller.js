const { pool } = require('../config/db');

exports.getTipoGestion = async (req, res) => {
  try {
    const db = await pool;
    const result = await db.request().query(`
      SELECT id, codigo, descripcion, seccion
      FROM tipo_gestion
      WHERE activo = 1
      ORDER BY codigo
    `);

    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener tipos de gestión' });
  }
};