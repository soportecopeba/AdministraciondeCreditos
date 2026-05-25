const pool = require("../config/db");
const registrarAuditoria = require("../utils/auditoria");
// =========================
// CREAR UBICACION
// =========================
exports.createUbicacion = async (req, res) => {

  try {

      const {
        
        codigo_credito,
        
        tipo_ubicacion,
        nombre_persona,

        tipo_garantia,
        numero_garantia,

        finca,
        folio,
        libro,

        observaciones

      } = req.body;

            const creditRegex =/^\d{9}-\d{1,2}-\d{1}$/;

              if (
                !creditRegex.test(
                  codigo_credito
                )
              ) {

                return res.status(400).json({
                  message:
                    "Formato inválido de crédito. Ej: 100003353-99-9"
                });

              }

              if (!nombre_persona?.trim()) {

                  return res.status(400).json({
                    message:
                      "El nombre es obligatorio"
                  });

                }
      

    let ubicacion = null;

    try {

      ubicacion = req.body.ubicacion
        ? JSON.parse(req.body.ubicacion)
        : null;

    } catch (error) {

      console.error("Error parseando ubicación:", error);

    }

    const foto1Path = req.files?.foto1?.[0]?.filename? `/uploads/${req.files.foto1[0].filename}`: null;

    const foto2Path = req.files?.foto2?.[0]?.filename? `/uploads/${req.files.foto2[0].filename}`: null;
    await pool.query(`
      INSERT INTO ubicaciones_referencia (

        codigo_credito,
        usuario_id,
        tipo_ubicacion,
        nombre_persona,

        tipo_garantia,
        numero_garantia,

        finca,
        folio,
        libro,

        latitud,
        longitud,
        precision_valor,

        foto_url,
        foto_url_2,

        observaciones,

        fecha_registro

      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `, [

      codigo_credito,
      req.user.id,
      tipo_ubicacion,
      nombre_persona,
      tipo_garantia || null,
      numero_garantia || null,

      finca || null,
      folio || null,
      libro || null,

      ubicacion?.latitud || null,
      ubicacion?.longitud || null,
      ubicacion?.precision || null,

      foto1Path,
      foto2Path,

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