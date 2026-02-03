import SolicitudServicio from "../models/solicitudModel.js";

const solicitudesController = {
  //crear una sol·licitud de servei
  crear: async (req, res) => {
    try {
      if (!req.usuario) return res.redirect("/login");    //si l'usuari no està loguejat l'envia a login

      const { descripcion } = req.body;

      await SolicitudServicio.create({
        usuario: req.usuario._id,
        servicio: req.params.id,
        descripcion
      });

      res.redirect("/perfil/solicitudes?exito=true");
    } catch (err) {
      console.error(err);
      res.send("Error enviando solicitud");
    }
  },

  //listar sol·licituds de servei al panell admin
  listarAdmin: async (req, res) => {
    const solicitudes = await SolicitudServicio
      .find()
      .populate("usuario", "nombre email")
      .populate("servicio", "nombre");

    res.render("admin", {
      css: "/css/admin.css",
      vista: "solicitudes",
      solicitudes
    });
  }

};

export default solicitudesController;
