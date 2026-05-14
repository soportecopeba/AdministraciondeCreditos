const pool = require("../config/db");
const registrarAuditoria = require("../utils/auditoria");
// =========================
// CREAR UBICACION
// =========================
exports.createUbicacion = async (req, res) => {

  console.log("BODY:", req.body);
  console.log("FILE:", req.file);

  try {

    const {
      codigo_credito,
      tipo_ubicacion,
      numero_referencia,
      observaciones
    } = req.body;

    let ubicacion = null;

    try {

      ubicacion = req.body.ubicacion
        ? JSON.parse(req.body.ubicacion)
        : null;

    } catch (error) {

      console.error("Error parseando ubicación:", error);

    }

    const fotoPath = req.file? `/uploads/${req.file.filename}`: null;

    await pool.query(`
      INSERT INTO ubicaciones_referencia (
        codigo_credito,
        usuario_id,
        tipo_ubicacion,
        numero_referencia,
        latitud,
        longitud,
        precision_valor,
        foto_url,
        observaciones,
        fecha_registro
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `, [
      codigo_credito,
      req.user.id,
      tipo_ubicacion,
      numero_referencia || 1,
      ubicacion?.latitud || null,
      ubicacion?.longitud || null,
      ubicacion?.precision || null,
      fotoPath,
      observaciones || null
    ]);
     
   await registrarAuditoria(

      req.user.id,

      "REGISTRO_UBICACION",

      `Registro ubicación crédito ${codigo_credito}`,

      req.ip

    );

    res.json({
      message: "Ubicación guardada correctamente"
    });

  } catch (error) {

    console.error("ERROR UBICACION:", error);

    res.status(500).json({
      message: "Error guardando ubicación"
    });

  }

};




// =========================
// OBTENER UBICACIONES
// =========================
exports.getUbicaciones = async (req, res) => {

  try {

    const [rows] = await pool.query(`
      SELECT
        u.id,
        u.codigo_credito,
        u.tipo_ubicacion,
        u.latitud,
        u.longitud,
        u.precision_valor,
        u.foto_url,
        u.fecha_registro,
        u.numero_referencia,
        u.observaciones,
        us.username
      FROM ubicaciones_referencia u
      LEFT JOIN usuarios us
        ON u.usuario_id = us.id
      ORDER BY u.fecha_registro DESC
    `);

    res.json(rows);

  } catch (error) {

    console.error("ERROR OBTENIENDO UBICACIONES:", error);

    res.status(500).json({
      message: "Error obteniendo ubicaciones"
    });

  }

};