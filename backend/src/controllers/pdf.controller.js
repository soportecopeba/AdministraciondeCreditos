const db =require("../config/db");
const registrarAuditoria = require("../utils/auditoria");

const {
    generarPdfAutorizacion
} =
require("../utils/generadorPdf");

exports.generarDocumento =
    async (
        req,
        res
    ) => {


    try {

        const {
        codigo_asociado,
        fecha,
        nombre_manual,
        dpi_manual,
        extendido_manual
        } = req.body;

        /*
        ==========================
        VALIDAR DATOS
        ==========================
        */

        if (!codigo_asociado) {

            return res.status(400)
            .json({

                success:false,

                message:
                "Código de asociado requerido"

            });

        }

        /*
        ==========================
        BUSCAR ASOCIADO
        ==========================
        */

        let asociado;

        const [rows] =
        await db.query(
        `
        SELECT
        id,
        codigo_asociado,
        nombre_completo,
        numero_documento,
        extendido_en
        FROM asociados
        WHERE codigo_asociado = ?
        `,
        [codigo_asociado]
        );

        if(rows.length > 0){

        asociado = rows[0];

        }else{

        const {

            nombre_manual,
            dpi_manual,
            extendido_manual

        } = req.body;

        asociado = {

            id:null,

            codigo_asociado,

            nombre_completo:
            nombre_manual,

            numero_documento:
            dpi_manual,

            extendido_en:
            extendido_manual

        };

        }


        /*
        ==========================
        GENERAR PDF
        ==========================
        */

        const rutaPdf =
        await generarPdfAutorizacion({

            codigo_asociado:
                asociado.codigo_asociado,

            nombre_completo:
                asociado.nombre_completo,

            numero_documento:
                asociado.numero_documento,

            extendido_en:
                asociado.extendido_en,

            fecha,


        });

        /*
        ==========================
        GUARDAR EN BD
        ==========================
        */
        const lugarFecha = fecha;
        const [resultado] =
        await db.query(
        `
        INSERT INTO documentos_pdf
        (
            tipo_documento,
            asociado_id,
            lugar_fecha,
            ruta_pdf,
            usuario_id,
            fecha_registro
        )
        VALUES
        (
            ?,
            ?,
            ?,
            ?,
            ?,
            NOW()
        )
        `,
        [

            "CARTA DE CONSENTIMIENTO",

             asociado.id || null,

            fecha,

            rutaPdf,

            req.user.id

        ]
        );

         /*
        ==========================
       AUDITORÍA
        ==========================
        */

            await registrarAuditoria(
            req.user.id,
            "GENERAR_DOCUMENTO",
            `Generó autorización para asociado ${codigo_asociado}`,
            req.ip
            );

        /*
        ==========================
        RESPUESTA
        ==========================
        */

        return res.json({

            success:true,

            documento_id:
                resultado.insertId,

            ruta_pdf:
                rutaPdf

        });

    }

    catch(error){

        console.error(error);

        return res.status(500)
        .json({

            success:false,

            message:
            "Error generando PDF"

        });

    }

};

exports.obtenerDocumentos =
      async (
          req,
          res
      ) => {

      try {

            const [rows] = await db.query(`
            SELECT
                d.id,
                d.tipo_documento,
                d.ruta_pdf,
                d.fecha_registro,
                u.username

            FROM documentos_pdf d

            LEFT JOIN usuarios u
            ON d.usuario_id = u.id

            ORDER BY d.id DESC
            `);

          res.json({

              success:true,

              data:rows

          });

      }

      catch(error){

          console.error(error);

          res.status(500)
          .json({

              success:false,

              message:
              "Error obteniendo documentos"

          });

      }

};