const db = require("../config/db");

const registrarAuditoria = require("../utils/auditoria");

exports.buscarAsociado = async (
  req,
  res
) => {

  try {

    const { codigo } = req.params;
    
    await registrarAuditoria(
      1,
      "BUSCAR_ASOCIADO",
      `Búsqueda asociado ${codigo}`,
      req.ip
    );

    const [rows] =
        await db.query(

        `
        SELECT
        codigo_asociado,
        nombre_completo,
        numero_documento,
        extendido_en
        FROM asociados
        WHERE codigo_asociado = ?
        `,
        [codigo]

        );
    if (rows.length === 0) {

      return res.status(404).json({

        success:false,

        message:
          "Asociado no encontrado"

      });

    }

    res.json({

      success:true,

      data: rows[0]

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success:false,

      message:
        "Error buscando asociado"

    });

  }

};

exports.generarDocumento = async (
  req,
  res
) => {

  try {

    res.json({

      success:true,

      message:
        "Documento generado correctamente"

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success:false,

      message:
        "Error generando documento"

    });

  }

  

};

exports.obtenerDocumentos = async (req, res) => {

  try {

    const [rows] = await db.query(`
      SELECT
        id,
        tipo_documento,
        asociado_id,
        asociado_manual_id,
        ruta_pdf,
        fecha_registro
      FROM documentos_pdf
      ORDER BY id DESC
    `);

    return res.json({
      success: true,
      data: rows
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Error obteniendo historial"
    });

  }

};



