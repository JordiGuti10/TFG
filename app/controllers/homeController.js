import Blog from "../models/blogModel.js";
import SolicitudContacto from "../models/solicitudContactoModel.js";
import CasoExito from "../models/casoExitoModel.js";
import Servicio from "../models/serviciosModel.js";  

const homeController = {

  home: async (req, res) => {
    try {
      // Últims 3 posts del blog
      const posts = await Blog.find().sort({ fecha: -1 }).limit(3);

      // Últims 3 casos d'èxit
      const exitos = await CasoExito.find().sort({ fecha: -1, _id: -1 }).limit(3);

      // Primers 3 serveis (por ID)
      const servicios = await Servicio.find().sort({ idNumerico: 1 }).limit(3);  

      res.render("home", {
        usuario: req.usuario || null,
        css: "/css/home.css",
        blog: posts,
        exitos,
        servicios  
      });

    } catch (error) {
      console.error("Error cargando la home:", error);
      //render de la vista igualment però amb arrays buits
      res.render("home", {
        usuario: req.usuario || null,
        css: "/css/home.css",
        blog: [],
        exitos: [],
        servicios: []  
      });
    }
  },

  // Mostrar formulari de contacte
  mostrarContacto: (req, res) => {
    if (!req.usuario) {   //si no està loguejat
      return res.render("contactanos", {
        usuario: null,
        css: "/css/contacto.css",
        exito: null,
        error: null,
        requiereLogin: true
      });
    }

    res.render("contactanos", {
      usuario: req.usuario,
      css: "/css/contacto.css",
      exito: null,
      error: null,
      requiereLogin: false
    });
  },

  // Enviar sol·licitud de contacte
  enviarContacto: async (req, res) => {
    try {
      const { nombre, email, asunto, mensaje } = req.body;    //extreu cada propietat en una variable diferent  (const nombre = req.body.nombre)

      if (!nombre || !email || !mensaje) {    //si falta algun camp
        return res.render("contactanos", {
          usuario: req.usuario || null,
          css: "/css/contacto.css",
          error: "Todos los campos son obligatorios",
          exito: null
        });
      }

      await SolicitudContacto.create({    //crea nou document a la BBDD
        usuario: req.usuario ? req.usuario._id : null,    //condició ? si_cert : si_fals
        nombre,
        email,
        asunto,
        mensaje
      });

      res.render("contactanos", {
        usuario: req.usuario || null,
        css: "/css/contacto.css",
        exito: "Tu mensaje ha sido enviado correctamente",
        error: null
      });

    } catch (err) {
      console.error("Error enviando contacto:", err);
      res.render("contactanos", {
        usuario: req.usuario || null,
        css: "/css/contacto.css",
        error: "Hubo un error enviando tu mensaje, inténtalo de nuevo",
        exito: null
      });
    }
  }
};

export default homeController;