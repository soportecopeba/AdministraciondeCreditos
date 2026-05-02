const { pool, sql } = require('../config/db');

exports.createCobro = async (req, res) => {

  console.log("BODY:", req.body);
  console.log("FILES:", req.files);

  // ✅ parse seguro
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
  const tipo_gestion_id = body.tipo_gestion_id;
  const observaciones_generales = body.observaciones_generales;
  const dias_atrasados = body.dias_atrasados;
  const fecha_limite_pago = body.fecha_limite_pago;
  const respuesta_solucion = body.respuesta_solucion;
  const observacion_cobro = body.observacion_cobro;

  const usuario_id = req.user.id;

  console.log("codigo_credito:", codigo_credito);
  console.log("BODY RAW:", req.body);
  console.log("HEADERS:", req.headers['content-type']);

  try {

    const db = await pool;

    /* ===============================
       BUSCAR O CREAR CREDITO
    =============================== */

    let creditoResult = await db.request()
      .input("codigo_credito", sql.VarChar, codigo_credito)
      .query(`
        SELECT id FROM creditos
        WHERE codigo_credito = @codigo_credito
      `);

    let credito_id;

    if (creditoResult.recordset.length === 0) {

      const insertCredito = await db.request()
        .input("codigo_credito", sql.VarChar, codigo_credito)
        .query(`
          INSERT INTO creditos (codigo_credito)
          OUTPUT INSERTED.id
          VALUES (@codigo_credito)
        `);

      credito_id = insertCredito.recordset[0].id;

    } else {
      credito_id = creditoResult.recordset[0].id;
    }

    /* ===============================
       OBTENER SECCION
    =============================== */

    const tipoResult = await db.request()
      .input("tipo_gestion_id", sql.Int, tipo_gestion_id)
      .query(`
        SELECT seccion
        FROM tipo_gestion
        WHERE id = @tipo_gestion_id
      `);

    const seccion = tipoResult.recordset[0]?.seccion;

    /* ===============================
       INSERTAR COBRO
    =============================== */

    const cobroResult = await db.request()
      .input("credito_id", sql.Int, credito_id)
      .input("usuario_id", sql.Int, usuario_id)
      .input("tipo_gestion_id", sql.Int, tipo_gestion_id)
      .input("seccion", sql.Int, seccion)
      .input("observaciones_generales", sql.VarChar, observaciones_generales)
      .query(`
        INSERT INTO cobros (
          credito_id,
          usuario_id,
          tipo_gestion_id,
          seccion,
          observaciones_generales,
          fecha_registro
        )
        OUTPUT INSERTED.id
        VALUES (
          @credito_id,
          @usuario_id,
          @tipo_gestion_id,
          @seccion,
          @observaciones_generales,
          GETDATE()
        )
      `);

    const cobro_id = cobroResult.recordset[0].id;

    /* ===============================
       UBICACION
    =============================== */

    if (ubicacion) {
      await db.request()
        .input("cobro_id", sql.Int, cobro_id)
        .input("latitud", sql.Decimal(10,7), ubicacion.latitud)
        .input("longitud", sql.Decimal(10,7), ubicacion.longitud)
        .input("precision_metros", sql.Float, ubicacion.precision)
        .query(`
          INSERT INTO ubicaciones (
            cobro_id,
            latitud,
            longitud,
            precision_metros,
            fecha
          )
          VALUES (
            @cobro_id,
            @latitud,
            @longitud,
            @precision_metros,
            GETDATE()
          )
        `);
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

      await db.request()
        .input("cobro_id", sql.Int, cobro_id)
        .input("dias_atrasados", sql.Int, parseInt(dias_atrasados))
        .query(`
          INSERT INTO evidencia_atraso (
            cobro_id,
            dias_atrasados
          )
          VALUES (
            @cobro_id,
            @dias_atrasados
          )
        `);
        
       const documentoPath = req.files?.documento?.[0]?.filename? `uploads/${req.files.documento[0].filename}`  : null;
      const personasPath = req.files?.personas?.[0]?.filename? `uploads/${req.files.personas[0].filename}`: null;
      // 📸 DOCUMENTO
      if (documentoPath) {
        await db.request()
          .input("cobro_id", sql.Int, cobro_id)
          .input("tipo", sql.VarChar, "documento")
          .input("archivo_url", sql.VarChar, documentoPath)
          .query(`
            INSERT INTO evidencias (cobro_id, tipo, archivo_url)
            VALUES (@cobro_id, @tipo, @archivo_url)
          `);
      }

      // 📸 PERSONAS
      if (personasPath) {
        await db.request()
          .input("cobro_id", sql.Int, cobro_id)
          .input("tipo", sql.VarChar, "personas")
          .input("archivo_url", sql.VarChar, personasPath)
          .query(`
            INSERT INTO evidencias (cobro_id, tipo, archivo_url)
            VALUES (@cobro_id, @tipo, @archivo_url)
          `);
      }
          }

    /* ===============================
       SECCION 3
    =============================== */

    if (seccion === 3) {

      await db.request()
        .input("cobro_id", sql.Int, cobro_id)
        .input("fecha_limite_pago", sql.Date, fecha_limite_pago || null)
        .input("respuesta_solucion", sql.VarChar, respuesta_solucion || null)
        .input("observacion_cobro", sql.VarChar, observacion_cobro || null)
        .query(`
          INSERT INTO seguimiento_cobro (
            cobro_id,
            fecha_limite_pago,
            respuesta_solucion,
            observacion_cobro
          )
          VALUES (
            @cobro_id,
            @fecha_limite_pago,
            @respuesta_solucion,
            @observacion_cobro
          )
        `);
    }

    res.status(201).json({
      message: "Cobro registrado correctamente",
      cobro_id
    });

  } catch (error) {

    console.error("ERROR CREANDO COBRO:", error);

    res.status(500).json({
      message: "Error al registrar cobro"
    });
  }
};

exports.getCobros = async (req, res) => {
  try {

    const db = await pool;

    const result = await db.request().query(`
      SELECT 
        c.id,
        cr.codigo_credito,
        tg.descripcion AS gestion,
        ISNULL(u.username, 'Sin usuario') AS username,
        c.fecha_registro,
        ISNULL(ub.latitud, 0) AS latitud,
        ISNULL(ub.longitud, 0) AS longitud
      FROM cobros c
      LEFT JOIN creditos cr ON cr.id = c.credito_id
      LEFT JOIN tipo_gestion tg ON tg.id = c.tipo_gestion_id
      LEFT JOIN usuarios u ON u.id = c.usuario_id
      LEFT JOIN ubicaciones ub ON ub.cobro_id = c.id
      ORDER BY c.fecha_registro DESC
    `);

    res.json(result.recordset);

  } catch (error) {
    console.error("ERROR GET COBROS:", error);
    res.status(500).json({ message: "Error obteniendo cobros" });
  }
};


exports.getMapaCobros = async (req, res) => {
  try {

    const db = await pool;

    const result = await db.request().query(`
      SELECT
        c.id,
        cr.codigo_credito,
        ub.latitud,
        ub.longitud
      FROM cobros c
      INNER JOIN creditos cr ON c.credito_id = cr.id
      INNER JOIN ubicaciones ub ON ub.cobro_id = c.id
    `);

    res.json(result.recordset);

  } catch (error) {
    console.error("ERROR MAPA:", error);
    res.status(500).json({ message: "Error obteniendo mapa de cobros" });
  }
};