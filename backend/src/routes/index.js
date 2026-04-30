const express = require('express');
const router = express.Router();

// Versiones
const v1Routes = require('./v1');

router.use('/v1', v1Routes);

module.exports = router;