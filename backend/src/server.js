

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

// Importar documentación OpenAPI
const openapiDocument = require("../docs/openapi.json");

// Importar middleware y rutas
const authMiddleware = require("./middlewares/authMiddleware");
const podcastRoutes = require("./routes/podcastRoutes");
const episodeRoutes = require("./routes/episodeRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares generales
app.use(cors());
app.use(express.json());

// Documentación Swagger
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openapiDocument)
);

// Ruta principal
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API de PodStudio funcionando correctamente"
  });
});

// Ruta de comprobación
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "OK",
    message: "El servidor está activo"
  });
});

// Ruta privada de prueba
app.get("/api/private", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Acceso autorizado a la ruta privada",
    userId: req.user.id,
    role: req.userRole,
    profile: req.profile
  });
});

// Rutas de podcasts
app.use("/api/podcasts", podcastRoutes);

// Rutas de episodios
app.use("/api/episodes", episodeRoutes);

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Ruta no encontrada"
  });
});

// Manejo de errores generales
app.use((err, req, res, next) => {
  console.error("Error del servidor:", err);

  res.status(500).json({
    success: false,
    message: "Error interno del servidor"
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(
    `Servidor PodStudio ejecutándose en http://localhost:${PORT}`
  );
});
