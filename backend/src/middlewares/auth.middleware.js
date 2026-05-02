const jwt = require("jsonwebtoken");

exports.verifyToken = (req, res, next) => {

  const authHeader = req.headers['authorization'];

  // 🔴 No viene header
  if (!authHeader) {
    return res.status(401).json({
      message: "Token requerido"
    });
  }

  // 🔥 separar "Bearer TOKEN"
  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Token inválido"
    });
  }

  try {

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    next();

  } catch (error) {

    console.error("ERROR TOKEN:", error.message);

    return res.status(401).json({
      message: "Token inválido o expirado"
    });

  }
};