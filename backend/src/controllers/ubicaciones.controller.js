const { pool, sql } = require("../config/db");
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

    const fotoPath = req.file?.filename || null;

    const db = await pool;

    await db.request()
      .input("codigo_credito", sql.VarChar, codigo_credito)
      .input("usuario_id", sql.Int, req.user.id)
      .input("tipo_ubicacion", sql.VarChar, tipo_ubicacion)
      .input("numero_referencia", sql.Int, numero_referencia || 1)
      .input("latitud", sql.Decimal(10,7), ubicacion?.latitud || null)
      .input("longitud", sql.Decimal(10,7), ubicacion?.longitud || null)
      .input("precision", sql.Float, ubicacion?.precision || null)
      .input("foto_url", sql.VarChar, fotoPath)
      .input(
        "observaciones",
        sql.VarChar,
        observaciones !== undefined ? observaciones : null
      )
      .query(`
        INSERT INTO ubicaciones_referencia (
          codigo_credito,
          usuario_id,
          tipo_ubicacion,
          numero_referencia,
          latitud,
          longitud,
          precision,
          foto_url,
          observaciones,
          fecha_registro
        )
        VALUES (
          @codigo_credito,
          @usuario_id,
          @tipo_ubicacion,
          @numero_referencia,
          @latitud,
          @longitud,
          @precision,
          @foto_url,
          @observaciones,
          GETDATE()
        )
      `);

    res.json({ message: "Ubicación guardada correctamente" });

  } catch (error) {
    console.error("ERROR UBICACION:", error);
    res.status(500).json({ message: "Error guardando ubicación" });
  }

};
