const express =
require("express");

const router =
express.Router();

const documentosController =
require("../../controllers/documentos.controller");
const pdfController =
require("../../controllers/pdf.controller");

router.post(
  "/generar",
  documentosController.generarDocumento
);

router.get(
  "/buscar-asociado/:codigo",
  documentosController.buscarAsociado
);


router.get(
  "/historial",
  pdfController.obtenerDocumentos
);

module.exports = router;