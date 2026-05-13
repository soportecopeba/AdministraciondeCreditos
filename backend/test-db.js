const pool = require("./src/config/db");

async function test() {
  try {
    const connection = await pool.getConnection();

    console.log("✅ MYSQL CONECTADO");

    connection.release();
  } catch (error) {
    console.error("❌ ERROR MYSQL:", error);
  }
}

test();