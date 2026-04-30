const express = require('express');
const router = express.Router();
const usuariosRoutes = require('./usuarios.routes');



const cobrosRoutes = require('./cobros.routes');// Agrega la importación de las rutas de cobros, permitiendo que los endpoints relacionados con la gestión de cobros estén disponibles en la API para manejar las operaciones de cobro de manera centralizada y organizada.
const tipoGestionRoutes = require('./tipoGestion.routes');
const authRoutes = require('./auth.routes');

router.use('/auth', authRoutes);// Agrega las rutas de autenticación al router principal, permitiendo que los endpoints relacionados con el login y la gestión de tokens estén disponibles en la API para manejar la autenticación de usuarios de manera centralizada y organizada.
router.use('/cobros', cobrosRoutes);// Agrega las rutas de cobros al router principal, permitiendo que los endpoints relacionados con la gestión de cobros estén disponibles en la API para manejar las operaciones de cobro de manera centralizada y organizada.
router.use('/tipo-gestion', tipoGestionRoutes);// Agrega las rutas de tipo de gestión al router principal, permitiendo que los endpoints relacionados con la gestión de tipos de gestión estén disponibles en la API para manejar las operaciones relacionadas con los tipos de gestión de manera centralizada y organizada.
router.use('/usuarios', usuariosRoutes);// Agrega las rutas de usuarios al router principal, permitiendo que los endpoints relacionados con la gestión de usuarios estén disponibles en la API para manejar las operaciones de usuario de manera centralizada y organizada.

module.exports = router;