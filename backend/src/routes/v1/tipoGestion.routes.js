const express = require('express');
const router = express.Router();
const controller = require('../../controllers/tipoGestion.controller');

router.get('/', controller.getTipoGestion);

module.exports = router;