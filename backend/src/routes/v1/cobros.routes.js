const express = require("express");
const router = express.Router();
const multer = require("multer");

const cobrosController = require("../../controllers/cobros.controller");
const { verifyToken } = require("../../middlewares/auth.middleware");

const upload = multer({
  dest: "uploads/"
});

console.log("CONTROLLER:", cobrosController);

/* CREAR COBRO */
router.post(
  "/",
  verifyToken,
  upload.fields([
    { name: "documento", maxCount: 1 },
    { name: "personas", maxCount: 1 }
  ]),
  cobrosController.createCobro
);

/* LISTAR COBROS */
router.get(
  "/",
  verifyToken,
  cobrosController.getCobros
);

/* MAPA COBROS */
router.get(
  "/mapa",
  verifyToken,
  cobrosController.getMapaCobros
);

module.exports = router;