
const episodeService = require("../services/episodeService");
const podcastService = require("../services/podcastService");

const episodeController = {
  // Verificar que los datos cumplan las reglas de publicación
  validateEpisode(data, isUpdate = false) {
    const errors = [];

    if (!isUpdate || data.title !== undefined) {
      if (data.title !== undefined && !data.title.trim()) {
        errors.push("El título no puede estar vacío");
      }
    }

    if (data.episode_number !== undefined) {
      if (!Number.isInteger(data.episode_number) || data.episode_number <= 0) {
        errors.push("El número del episodio debe ser un entero positivo");
      }
    }

    if (data.duration_minutes !== undefined) {
      if (!Number.isInteger(data.duration_minutes) || data.duration_minutes <= 0) {
        errors.push("La duración debe ser un número entero positivo");
      }
    }

    if (
      data.status !== undefined &&
      !["draft", "published"].includes(data.status)
    ) {
      errors.push("El estado debe ser draft o published");
    }

    if (
      data.publication_date !== undefined &&
      data.publication_date !== null &&
      !/^\d{4}-\d{2}-\d{2}$/.test(data.publication_date)
    ) {
      errors.push("La fecha debe tener el formato YYYY-MM-DD");
    }

    return errors;
  },

  // Obtener episodios de un podcast
  async getAll(req, res) {
    try {
      const podcast = await podcastService.getById(
        req.supabase,
        req.params.podcastId,
        req.user.id
      );

      if (podcast.error) throw podcast.error;

      if (!podcast.data) {
        return res.status(404).json({
          success: false,
          message: "Podcast no encontrado"
        });
      }

      const { data, error } = await episodeService.getAll(
        req.supabase,
        req.params.podcastId
      );

      if (error) throw error;

      return res.status(200).json({ success: true, data });
    } catch (error) {
      console.error("Error al obtener episodios:", error.message);
      return res.status(500).json({
        success: false,
        message: "Error al obtener los episodios"
      });
    }
  },

  // Obtener un episodio
  async getById(req, res) {
    try {
      const { data, error } = await episodeService.getById(
        req.supabase,
        req.params.id,
        req.params.podcastId
      );

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: "Episodio no encontrado"
        });
      }

      return res.status(200).json({ success: true, data });
    } catch (error) {
      console.error("Error al obtener episodio:", error.message);
      return res.status(500).json({
        success: false,
        message: "Error al obtener el episodio"
      });
    }
  },

  // Crear un episodio
  async create(req, res) {
    try {
      const podcast = await podcastService.getById(
        req.supabase,
        req.params.podcastId,
        req.user.id
      );

      if (podcast.error) throw podcast.error;

      if (!podcast.data) {
        return res.status(404).json({
          success: false,
          message: "Podcast no encontrado"
        });
      }

      const {
        title,
        episode_number,
        duration_minutes,
        publication_date,
        status = "draft"
      } = req.body;

      if (
        episode_number === undefined ||
        !Number.isInteger(episode_number) ||
        episode_number <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "El número del episodio debe ser un entero positivo"
        });
      }

      const episodeData = {
        title: title?.trim() || null,
        episode_number,
        duration_minutes: duration_minutes ?? null,
        publication_date: publication_date || null,
        status,
        podcast_id: req.params.podcastId
      };

      const errors = episodeController.validateEpisode(episodeData);

      if (errors.length) {
        return res.status(400).json({
          success: false,
          message: "Datos del episodio inválidos",
          errors
        });
      }

      if (
        status === "published" &&
        (!episodeData.title ||
          !episodeData.publication_date ||
          !episodeData.duration_minutes)
      ) {
        return res.status(400).json({
          success: false,
          message: "Para publicar se requiere título, fecha y duración positiva"
        });
      }

      const { data, error } = await episodeService.create(
        req.supabase,
        episodeData
      );

      if (error) {
        if (error.code === "23505") {
          return res.status(409).json({
            success: false,
            message: "Ya existe ese número de episodio en este podcast"
          });
        }
        throw error;
      }

      return res.status(201).json({
        success: true,
        message: "Episodio creado correctamente",
        data
      });
    } catch (error) {
      console.error("Error al crear episodio:", error.message);
      return res.status(500).json({
        success: false,
        message: "Error al crear el episodio"
      });
    }
  },

  // Actualizar un episodio
  async update(req, res) {
    try {
      const { title, episode_number, duration_minutes, publication_date, status } =
        req.body;

      const updates = {};

      if (title !== undefined) updates.title = title?.trim() || null;
      if (episode_number !== undefined) updates.episode_number = episode_number;
      if (duration_minutes !== undefined) updates.duration_minutes = duration_minutes;
      if (publication_date !== undefined) updates.publication_date = publication_date;
      if (status !== undefined) updates.status = status;

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          success: false,
          message: "Debes enviar al menos un campo para actualizar"
        });
      }

      const current = await episodeService.getById(
        req.supabase,
        req.params.id,
        req.params.podcastId
      );

      if (current.error) throw current.error;

      if (!current.data) {
        return res.status(404).json({
          success: false,
          message: "Episodio no encontrado"
        });
      }

      const finalData = { ...current.data, ...updates };
      const errors = episodeController.validateEpisode(updates, true);
      if (errors.length) {
        return res.status(400).json({
          success: false,
          message: "Datos del episodio inválidos",
          errors
        });
      }

      if (
        finalData.status === "published" &&
        (!finalData.title ||
          !finalData.publication_date ||
          !Number.isInteger(finalData.duration_minutes) ||
          finalData.duration_minutes <= 0)
      ) {
        return res.status(400).json({
          success: false,
          message: "Para publicar se requiere título, fecha y duración positiva"
        });
      }

      const { data, error } = await episodeService.update(
        req.supabase,
        req.params.id,
        req.params.podcastId,
        updates
      );

      if (error) {
        if (error.code === "23505") {
          return res.status(409).json({
            success: false,
            message: "Ya existe ese número de episodio en este podcast"
          });
        }
        throw error;
      }

      if (!data) {
        return res.status(404).json({
          success: false,
          message: "Episodio no encontrado"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Episodio actualizado correctamente",
        data
      });
    } catch (error) {
      console.error("Error al actualizar episodio:", error.message);
      return res.status(500).json({
        success: false,
        message: "Error al actualizar el episodio"
      });
    }
  },

  // Eliminar un episodio
  async delete(req, res) {
    try {
      const { data, error } = await episodeService.delete(
        req.supabase,
        req.params.id,
        req.params.podcastId
      );

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: "Episodio no encontrado"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Episodio eliminado correctamente"
      });
    } catch (error) {
      console.error("Error al eliminar episodio:", error.message);
      return res.status(500).json({
        success: false,
        message: "Error al eliminar el episodio"
      });
    }
  }
};

module.exports = episodeController;
