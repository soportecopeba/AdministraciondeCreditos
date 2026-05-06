const express = require("express");
const cors = require("cors");
const path = require("path");

const apiRoutes = require("./routes");


const app = express();
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", apiRoutes);
app.use("/api/v1/ubicaciones", require("./routes/v1/ubicaciones.routes"));

module.exports = app;