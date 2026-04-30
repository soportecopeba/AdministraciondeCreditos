const express = require("express");
const router = express.Router();
const multer = require("multer");

const cobrosController = require("../../controllers/cobros.controller");
const { verifyToken } = require("../../middlewares/auth.middleware");

const upload = multer({
  dest: "uploads/"
});

/* SECCION 3 - SIN ARCHIVOS */
router.post(
  "/",
  verifyToken,
  cobrosController.createCobro
);

/* SECCION 2 - CON ARCHIVOS */


router.get("/", verifyToken, cobrosController.getCobros);// Agrega el endpoint GET /v1/cobros para obtener el historial de cobros, utilizando el controlador getCobros y protegiendo la ruta con el middleware de verificación de token para asegurar que solo usuarios autenticados puedan acceder al historial de cobros.

/* MAPA COBROS */
router.get("/mapa", verifyToken, cobrosController.getMapaCobros);// Agrega el endpoint GET /v1/cobros/mapa para obtener los datos de ubicación de los cobros, utilizando el controlador getMapaCobros y protegiendo la ruta con el middleware de verificación de token para asegurar que solo usuarios autenticados puedan acceder a los datos de ubicación de los cobros.

module.exports = router;

