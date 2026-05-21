const express = require("express");
const router = express.Router();
const multer = require("multer");

const { verifyToken } = require("../../middlewares/auth.middleware");
const ubicacionesController = require("../../controllers/ubicaciones.controller");


const upload = multer({ dest: "uploads/" });

// ✅ SOLO UNA RUTA, BIEN DEFINIDA
router.post("/", verifyToken, upload.fields([{ name: "foto1", maxCount: 1 },{ name: "foto2", maxCount: 1 }]),ubicacionesController.createUbicacion);
router.get("/",verifyToken, ubicacionesController.getUbicaciones);

module.exports = router;