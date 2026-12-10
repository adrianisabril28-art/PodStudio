
const episodeService = {
  // Obtener todos los episodios de un podcast
  async getAll(supabase, podcastId) {
    return await supabase
      .from("episodes")
      .select("*")
      .eq("podcast_id", podcastId)
      .order("episode_number", { ascending: true });
  },

  // Obtener un episodio por ID
  async getById(supabase, episodeId, podcastId) {
    return await supabase
      .from("episodes")
      .select("*")
      .eq("id", episodeId)
      .eq("podcast_id", podcastId)
      .maybeSingle();
  },

  // Crear un episodio
  async create(supabase, episodeData) {
    return await supabase
      .from("episodes")
      .insert(episodeData)
      .select()
      .single();
  },

  // Actualizar un episodio
  async update(supabase, episodeId, podcastId, episodeData) {
    return await supabase
      .from("episodes")
      .update(episodeData)
      .eq("id", episodeId)
      .eq("podcast_id", podcastId)
      .select()
      .maybeSingle();
  },

  // Eliminar un episodio
  async delete(supabase, episodeId, podcastId) {
    return await supabase
      .from("episodes")
      .delete()
      .eq("id", episodeId)
      .eq("podcast_id", podcastId)
      .select()
      .maybeSingle();
  }
};

module.exports = episodeService;
