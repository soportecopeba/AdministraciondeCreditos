const express = require('express');
const router = express.Router();

const { verifyToken } = require('../../middlewares/auth.middleware');
const { checkRole } = require('../../middlewares/role.middleware');
const { getUsuarios, createUsuario } = require('../../controllers/usuarios.controller');

router.get(
  '/',
  verifyToken,
  checkRole('ADMIN'),
  getUsuarios
);

router.post(
  '/',
  verifyToken,
  checkRole('ADMIN'),
  createUsuario
);

module.exports = router;