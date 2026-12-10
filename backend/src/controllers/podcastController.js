
const podcastService = require("../services/podcastService");

const podcastController = {
  // Obtener todos los podcasts
  async getAll(req, res) {
    try {
      const { data, error } = await podcastService.getAll(
        req.supabase,
        req.user.id
      );

      if (error) throw error;

      return res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      console.error("Error al consultar podcasts:", error.message);

      return res.status(500).json({
        success: false,
        message: "Error al obtener los podcasts"
      });
    }
  },

  // Obtener un podcast por ID
  async getById(req, res) {
    try {
      const { data, error } = await podcastService.getById(
        req.supabase,
        req.params.id,
        req.user.id
      );

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: "Podcast no encontrado"
        });
      }

      return res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      console.error("Error al consultar el podcast:", error.message);

      return res.status(500).json({
        success: false,
        message: "Error al obtener el podcast"
      });
    }
  },

  // Crear un podcast
  async create(req, res) {
    try {
      const { name, topic, presenter, description } = req.body;

      if (!name || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "El nombre del podcast es obligatorio"
        });
      }

      const { data, error } = await podcastService.create(
        req.supabase,
        { name: name.trim(), topic, presenter, description },
        req.user.id
      );

      if (error) throw error;

      return res.status(201).json({
        success: true,
        message: "Podcast creado correctamente",
        data
      });
    } catch (error) {
      console.error("Error al crear podcast:", error.message);

      return res.status(500).json({
        success: false,
        message: "Error al crear el podcast"
      });
    }
  },

  // Actualizar un podcast
  async update(req, res) {
    try {
      const { name, topic, presenter, description } = req.body;

      if (name !== undefined && !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "El nombre no puede estar vacío"
        });
      }

      const updates = {};

      if (name !== undefined) updates.name = name.trim();
      if (topic !== undefined) updates.topic = topic;
      if (presenter !== undefined) updates.presenter = presenter;
      if (description !== undefined) updates.description = description;

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          success: false,
          message: "Debes enviar al menos un campo para actualizar"
        });
      }

      const { data, error } = await podcastService.update(
        req.supabase,
        req.params.id,
        updates,
        req.user.id
      );

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: "Podcast no encontrado"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Podcast actualizado correctamente",
        data
      });
    } catch (error) {
      console.error("Error al actualizar podcast:", error.message);

      return res.status(500).json({
        success: false,
        message: "Error al actualizar el podcast"
      });
    }
  },

  // Eliminar un podcast
  async delete(req, res) {
    try {
      const { data, error } = await podcastService.delete(
        req.supabase,
        req.params.id,
        req.user.id
      );

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: "Podcast no encontrado"
        });
      }

      return res.status(200).json({
        success: true,
        message: "Podcast eliminado correctamente"
      });
    } catch (error) {
      console.error("Error al eliminar podcast:", error.message);

      return res.status(500).json({
        success: false,
        message: "Error al eliminar el podcast"
      });
    }
  }
};

module.exports = podcastController;
