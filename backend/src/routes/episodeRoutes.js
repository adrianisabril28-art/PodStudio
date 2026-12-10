
const express = require("express");
const router = express.Router();

const episodeController = require("../controllers/episodeController");
const authMiddleware = require("../middlewares/authMiddleware");

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// GET: consultar episodios de un podcast
router.get(
  "/podcast/:podcastId",
  episodeController.getAll
);

// GET: consultar un episodio específico
router.get(
  "/podcast/:podcastId/:id",
  episodeController.getById
);

// POST: crear un episodio
router.post(
  "/podcast/:podcastId",
  episodeController.create
);

// PUT: actualizar un episodio
router.put(
  "/podcast/:podcastId/:id",
  episodeController.update
);

// DELETE: eliminar un episodio
router.delete(
  "/podcast/:podcastId/:id",
  episodeController.delete
);

module.exports = router;
