
const express = require("express");
const router = express.Router();

const podcastController = require("../controllers/podcastController");
const authMiddleware = require("../middlewares/authMiddleware");

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// GET: obtener todos los podcasts
router.get("/", podcastController.getAll);

// GET: obtener un podcast por ID
router.get("/:id", podcastController.getById);

// POST: crear un podcast
router.post("/", podcastController.create);

// PUT: actualizar un podcast
router.put("/:id", podcastController.update);

// DELETE: eliminar un podcast
router.delete("/:id", podcastController.delete);

module.exports = router;
