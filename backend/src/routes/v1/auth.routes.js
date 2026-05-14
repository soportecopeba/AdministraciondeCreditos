const express = require("express");
const router = express.Router();

const authController = require("../../controllers/auth.controller");
const loginLimiter = require("../../middlewares/loginLimiter");

//router.post("/login", authController.login);
router.post("/login",loginLimiter,authController.login);
module.exports = router;