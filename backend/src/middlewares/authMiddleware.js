
const { createClient } = require("@supabase/supabase-js");
const supabase = require("../config/supabase");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    console.log("¿Llegó autorización?", Boolean(authHeader));
    console.log(
      "¿Tiene formato Bearer?",
      authHeader?.startsWith("Bearer ")
    );

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token de autenticación requerido"
      });
    }

    const token = authHeader.split(" ")[1];

    const { data, error } = await supabase.auth.getUser(token);

    if (error) {
      console.error("Error validando token:", error.message);
    }

    if (error || !data.user) {
      return res.status(401).json({
        success: false,
        message: "Token inválido o sesión expirada"
      });
    }

    req.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      }
    );

    req.user = data.user;
    req.token = token;

    const { data: profile, error: profileError } = await req.supabase
      .from("profiles")
      .select("full_name, role")
      .eq("id", req.user.id)
      .single();

    if (profileError || !profile) {
      console.error("Error consultando perfil:", profileError?.message);

      return res.status(403).json({
        success: false,
        message: "No se encontró el perfil del usuario"
      });
    }

    req.userRole = profile.role;
    req.profile = profile;

    next();

  } catch (error) {
    console.error("Error en autenticación:", error.message);

    return res.status(401).json({
      success: false,
      message: "No fue posible validar la autenticación"
    });
  }
};

module.exports = authMiddleware;
