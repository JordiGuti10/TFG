import Servicio from "../models/serviciosModel.js";

const serviciosController = {
  //Mostrar tots els serveis
  listar: async (req, res) => {
    try {
      const servicios = await Servicio.find().sort({ idNumerico: 1 });
      if (!servicios) {
        return res.status(404).send("Servicios no encontrado");
      }
      res.render("servicios", { 
        css: "/css/servicios.css",
        servicios 
      });
    } catch (error) {
      console.error("Error cargando servicios:", error);
      res.status(500).send("Error interno del servidor");
    }
  },

  //mostrar detall de cada servei
  detalle: async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const servicio = await Servicio.findOne({ idNumerico: id });

      if (!servicio) {
        return res.status(404).send("Servicio no encontrado");
      }
      res.render("detalleServicio", { 
        css: "/css/servicios.css", 
        servicio, 
        usuario: req.usuario 
      });
    } catch (error) {
      console.error("Error cargando servicio:", error);
      res.status(500).send("Error interno del servidor");
    }
  },
};

export default serviciosController;

