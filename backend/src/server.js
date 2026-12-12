require("dotenv").config();

const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const openapiDocument = require("../docs/openapi.json");
const authMiddleware = require("./middlewares/authMiddleware");
const podcastRoutes = require("./routes/podcastRoutes");
const episodeRoutes = require("./routes/episodeRoutes");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
  })
);
app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapiDocument));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API de PodStudio funcionando correctamente"
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "OK",
    message: "El servidor está activo"
  });
});

app.get("/api/private", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Acceso autorizado a la ruta privada",
    userId: req.user.id,
    role: req.userRole,
    profile: req.profile
  });
});

app.use("/api/podcasts", authMiddleware, podcastRoutes);
app.use("/api/episodes", authMiddleware, episodeRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Ruta no encontrada" });
});

app.use((err, req, res, next) => {
  console.error("Error del servidor:", err);
  res.status(500).json({ success: false, message: "Error interno del servidor" });
});

app.listen(PORT, () => {
  console.log(`Servidor PodStudio ejecutándose en http://localhost:${PORT}`);
});