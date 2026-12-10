
const podcastService = {
  async getAll(supabase, userId) {
    return await supabase
      .from("podcasts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
  },

  async getById(supabase, id, userId) {
    return await supabase
      .from("podcasts")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();
  },

  async create(supabase, podcastData, userId) {
    return await supabase
      .from("podcasts")
      .insert({
        ...podcastData,
        user_id: userId
      })
      .select()
      .single();
  },

  async update(supabase, id, podcastData, userId) {
    return await supabase
      .from("podcasts")
      .update(podcastData)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .maybeSingle();
  },

  async delete(supabase, id, userId) {
    return await supabase
      .from("podcasts")
      .delete()
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .maybeSingle();
  }
};

module.exports = podcastService;
