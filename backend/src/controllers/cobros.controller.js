const pool = require('../config/db');
const registrarAuditoria = require("../utils/auditoria");

exports.createCobro = async (req, res) => {

  let ubicacion = null;

  try {
    ubicacion = req.body.ubicacion
      ? JSON.parse(req.body.ubicacion)
      : null;
  } catch (error) {
    console.error("Error parseando ubicación:", error);
  }

  const body = req.body || {};

  const codigo_credito = body.codigo_credito;
  
  const creditRegex =
  /^\d{9}-\d{1,2}-\d{1}$/;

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


  const tipo_gestion_id = body.tipo_gestion_id;
  const observaciones_generales = body.observaciones_generales;
  const dias_atrasados = body.dias_atrasados;
  const fecha_limite_pago = body.fecha_limite_pago;
  const respuesta_solucion = body.respuesta_solucion;

  const usuario_id = req.user.id;

  /* ===============================
      VALIDACIONES
    ================================ */

    if (!observaciones_generales?.trim()) {

      return res.status(400).json({
        message: "Las observaciones generales son obligatorias"
      });
    }

  try {

    /* ===============================
       BUSCAR O CREAR CREDITO
    =============================== */

    const [creditoRows] = await pool.query(
      `SELECT id FROM creditos WHERE codigo_credito = ?`,
      [codigo_credito]
    );

    let credito_id;

    if (creditoRows.length === 0) {

      const [insertCredito] = await pool.query(
        `INSERT INTO creditos (codigo_credito) VALUES (?)`,
        [codigo_credito]
      );

      credito_id = insertCredito.insertId;

    } else {
      credito_id = creditoRows[0].id;
    }

    /* ===============================
       OBTENER SECCION
    =============================== */

    const [tipoRows] = await pool.query(
      `SELECT seccion FROM tipo_gestion WHERE id = ?`,
      [tipo_gestion_id]
    );

  if (!tipoRows.length) {

  return res.status(400).json({
    message:"Tipo de gestión inválido"
  });

}

const seccion = tipoRows[0].seccion;

if (!seccion) {

  return res.status(400).json({
    message:"La gestión seleccionada no tiene sección configurada"
  });

}

    /* ===============================
       INSERTAR COBRO
    =============================== */

    const [cobroResult] = await pool.query(
      `
      INSERT INTO cobros (
        credito_id,
        usuario_id,
        tipo_gestion_id,
        seccion,
        observaciones_generales,
        fecha_limite_pago,
        fecha_registro
      )
      VALUES (?, ?, ?, ?, ?, ?, NOW())
      `,
      [
        credito_id,
        usuario_id,
        tipo_gestion_id,
        seccion,
        observaciones_generales,
        fecha_limite_pago || null
      ]
    );

    const cobro_id = cobroResult.insertId;

    /* ===============================
       UBICACION
    =============================== */

    if (ubicacion) {

      await pool.query(
        `
        INSERT INTO ubicaciones (
          cobro_id,
          latitud,
          longitud,
          precision_metros,
          fecha
        )
        VALUES (?, ?, ?, ?, NOW())
        `,
        [
          cobro_id,
          ubicacion.latitud,
          ubicacion.longitud,
          ubicacion.precision
        ]
      );
    }

    /* ===============================
       SECCION 2
    =============================== */

    if (seccion === 2) {

      if (!dias_atrasados) {
        return res.status(400).json({
          message: "Debe ingresar los días atrasados"
        });
      }

      await pool.query(
        `
        INSERT INTO evidencia_atraso (
          cobro_id,
          dias_atrasados
        )
        VALUES (?, ?)
        `,
        [cobro_id, parseInt(dias_atrasados)]
      );

      const documentoPath = req.files?.documento?.[0]?.filename? `/uploads/${req.files.documento[0].filename}`: null;

      const personasPath = req.files?.personas?.[0]?.filename? `/uploads/${req.files.personas[0].filename}`: null;

      // DOCUMENTO
      if (documentoPath) {

        await pool.query(
          `
          INSERT INTO evidencias (
            cobro_id,
            tipo,
            archivo_url
          )
          VALUES (?, ?, ?)
          `,
          [cobro_id, 'documento', documentoPath]
        );
      }

      // PERSONAS
      if (personasPath) {

        await pool.query(
          `
          INSERT INTO evidencias (
            cobro_id,
            tipo,
            archivo_url
          )
          VALUES (?, ?, ?)
          `,
          [cobro_id, 'personas', personasPath]
        );
      }
    }

    /* ===============================
       SECCION 3
    =============================== */

    if (seccion === 3) {

      await pool.query(
        `
        INSERT INTO seguimiento_cobro (
          cobro_id,
          fecha_limite_pago,
          respuesta_solucion
        )
        VALUES (?, ?, ?)
        `,
        [
          cobro_id,
          fecha_limite_pago || null,
          respuesta_solucion || null
        ]
      );
    }

    await registrarAuditoria(

      usuario_id,

      "REGISTRO_COBRO",

      `Registro cobro crédito ${codigo_credito}`,

      req.ip

    );
    res.status(201).json({
      message: 'Cobro registrado correctamente',
      cobro_id
    });

  } catch (error) {

    console.error('ERROR CREANDO COBRO:', error);

    res.status(500).json({
      message: 'Error al registrar cobro'
    });
  }

};


exports.getCobros = async (req, res) => {
  try {

    const [rows] = await pool.query(`
      SELECT
          c.id,

          cr.codigo_credito,

          tg.descripcion AS gestion,

          c.observaciones_generales,

          c.fecha_limite_pago,

          COALESCE(u.username,'Sin usuario') AS username,

          c.fecha_registro,

          COALESCE(ub.latitud,0) AS latitud,

          COALESCE(ub.longitud,0) AS longitud,

          ev.archivo_url AS documento_url

      FROM cobros c

      LEFT JOIN creditos cr
      ON cr.id = c.credito_id

      LEFT JOIN tipo_gestion tg
      ON tg.id = c.tipo_gestion_id

      LEFT JOIN usuarios u
      ON u.id = c.usuario_id

      LEFT JOIN ubicaciones ub
      ON ub.cobro_id = c.id

      LEFT JOIN evidencias ev
      ON ev.cobro_id = c.id
      AND ev.tipo='documento'

      ORDER BY c.fecha_registro DESC
    `);

    res.json(rows);

  } catch (error) {

    console.error('ERROR GET COBROS:', error);

    res.status(500).json({
      message: 'Error obteniendo cobros'
    });
  }
};

exports.getMapaCobros = async (req, res) => {
  try {

    const [rows] = await pool.query(`
      SELECT
        c.id,
        cr.codigo_credito,
        ub.latitud,
        ub.longitud
      FROM cobros c
      INNER JOIN creditos cr ON c.credito_id = cr.id
      INNER JOIN ubicaciones ub ON ub.cobro_id = c.id
    `);

    res.json(rows);

  } catch (error) {

    console.error('ERROR MAPA:', error);

    res.status(500).json({
      message: 'Error obteniendo mapa de cobros'
    });
  }
};
