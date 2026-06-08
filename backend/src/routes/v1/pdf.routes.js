const router =
require("express").Router();

const pdfController =
require("../../controllers/pdf.controller");
const { verifyToken } = require("../../middlewares/auth.middleware");

/*
=========================
GENERAR PDF
=========================
*/

router.post(
    "/generar",
    verifyToken,
    pdfController.generarDocumento
);

/*
=========================
LISTAR DOCUMENTOS
=========================
*/

router.get(
    "/listar",
    verifyToken,
    pdfController.obtenerDocumentos
);

module.exports =
router;