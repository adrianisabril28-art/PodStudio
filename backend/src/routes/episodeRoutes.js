
const express = require("express");
const router = express.Router();

const episodeController = require("../controllers/episodeController");

router.get("/podcast/:podcastId", episodeController.getAll);

router.get("/podcast/:podcastId/:id", episodeController.getById);

router.post("/podcast/:podcastId", episodeController.create);

router.put("/podcast/:podcastId/:id", episodeController.update);

router.delete("/podcast/:podcastId/:id", episodeController.delete);

module.exports = router;
