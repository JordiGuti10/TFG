import Usuario from "../models/usuarioModel.js";
import Servicio from "../models/serviciosModel.js";
import Solicitud from "../models/solicitudModel.js"; 
import Blog from "../models/blogModel.js";
import SolicitudContacto from "../models/solicitudContactoModel.js";


const adminController = {  

  // Panell principal
  panel: (req, res) => {
    res.render("admin", {
      css: "/css/admin.css",
      vista: "panel"
    });
  },

  //Mi cuenta
  miCuenta: (req, res) => {
    res.render("admin", {
        css: "/css/admin.css",
        vista: "mi-cuenta",
        usuario: req.usuario  
    });
  },


  // Llista usuaris
  listarUsuarios: async (req, res) => {
    const usuarios = await Usuario.find().sort({ nombre: 1 });    //consulta a la BBDD

    res.render("admin", {
      css: "/css/admin.css",
      vista: "usuarios",
      usuarios   
    });
  },

  // Llista servicios
  listarServicios: async (req, res) => {
    const servicios = await Servicio.find().sort({ idNumerico: 1 });

    res.render("admin", {
      css: "/css/admin.css",
      vista: "servicios",
      servicios
    });
  },

  // Formulari de Crear servicio
  formularioCrear: (req, res) => {
    res.render("admin", {
      css: "/css/admin.css",
      vista: "crear-servicio"
    });
  },

  // Crear servicio
  crearServicio: async (req, res) => {
    try {
      //Rep dades del formulari
      const { idNumerico, nombre, descripcion, descripcion2, precio } = req.body;   //extreu del req cada valor

      await Servicio.create({   //crea un nou document a l BBDD
        idNumerico,
        nombre,
        descripcion,
        descripcion2,
        precio
      });

      res.redirect("/admin/servicios");  
    } catch (err) {
      console.error(err);
      res.send("Error creando el servicio");
    }
  },

  // Formulari Editar servicio
  formularioEditar: async (req, res) => {
    //Busca el servei pel seu ID
    const servicio = await Servicio.findById(req.params.id);

    res.render("admin", {
      css: "/css/admin.css",
      vista: "editar-servicio",
      servicio
    });
  },

  // Guardar canvis del servicio
  editarServicio: async (req, res) => {
    const { nombre, descripcion, descripcion2, precio } = req.body;   //extreu els camps enviats des del formulari post

    try {
      await Servicio.findByIdAndUpdate(req.params.id, {   //Mongoose actualitza el document per ID
        nombre,
        descripcion,
        descripcion2,
        precio
      });

      res.redirect("/admin/servicios");
    } catch (err) {
      console.error(err);
      res.send("Error editando servicio");
    }
  },

  // Eliminar servicio
  eliminarServicio: async (req, res) => {
    try {
      //Busca el servicio per ID
      await Servicio.findByIdAndDelete(req.params.id);
      res.redirect("/admin/servicios");
    } catch (err) {
      console.error(err);
      res.send("Error eliminando servicio");
    }
  },

  // Llistar solicituts servicios
  listarSolicitudes: async (req, res) => {
    try {
      const solicitudes = await Solicitud.find()
        .populate("usuario")    //populate() - Mongoose - converteix l'ID en un objecte complet amb totes les seves dades
        .populate("servicio")   //les sol·licituds només guarden les IDs de usuari i servei
        .sort({ fecha: -1 });

      res.render("admin", {
        css: "/css/admin.css",
        vista: "solicitudes",
        solicitudes
      });

    } catch (err) {
      console.error(err);
      res.send("Error cargando solicitudes");
    }
  },

  // Formulari respondre solicitud servicio
  formularioResponder: async (req, res) => {
    try {
        const solicitud = await Solicitud.findById(req.params.id)
        .populate("usuario")    //funció de mongoose que substitueix l'objectID per documents complets
        .populate("servicio");

        if (!solicitud) return res.send("Solicitud no encontrada");

        res.render("admin", {
        css: "/css/admin.css",
        vista: "responder-solicitud",
        solicitud
        });

    } catch (err) {
        console.error(err);
        res.send("Error cargando solicitud");
    }
  },

  // Enviar la resposta de la solicitud de servicio
  responderSolicitud: async (req, res) => {
    try {
        const { respuesta } = req.body; 

        await Solicitud.findByIdAndUpdate(req.params.id, {
        respuesta,
        estado: "en proceso"    //l'estat es mostra en proceso quan s'envia
        });

        res.redirect("/admin/solicitudes");

    } catch (err) {
        console.error(err);
        res.send("Error guardando la respuesta");
    }
  },


  // BLOG
  listarBlog: async (req, res) => {
    const posts = await Blog.find().sort({ fecha: -1 });

    res.render("admin", {
      css: "/css/admin.css",
      vista: "blog",
      posts
    });
  },

  //formulario Crear post
  formCrearBlog: (req, res) => {
    res.render("admin", {
      css: "/css/admin.css",
      vista: "crear-blog"
    });
  },

  //Crear un post al blog
  crearBlog: async (req, res) => {
    try {
      const { titulo, slug, contenido, imagen } = req.body;

      await Blog.create({
        titulo,
        slug,   //url a partir d'un títol
        contenido,
        imagen,
        autor: req.usuario._id
      });

      res.redirect("/admin/blog");
    } catch (err) {
      console.error(err);
      res.send("Error creando el post del blog");
    }
  },

  //formulari editar comentari al blog
  formEditarBlog: async (req, res) => {
    const post = await Blog.findById(req.params.id);

    res.render("admin", {
      css: "/css/admin.css",
      vista: "editar-blog",
      post
    });
  },

  //editar comentari del blog
  editarBlog: async (req, res) => {
    try {
      const { titulo, slug, contenido, imagen } = req.body;

      await Blog.findByIdAndUpdate(req.params.id, {
        titulo,
        slug,
        contenido,
        imagen
      });

      res.redirect("/admin/blog");
    } catch (err) {
      console.error(err);
      res.send("Error editando post del blog");
    }
  },

  //eliminar un post del blog
  eliminarBlog: async (req, res) => {
    try {
      await Blog.findByIdAndDelete(req.params.id);
      res.redirect("/admin/blog");
    } catch (err) {
      console.error(err);
      res.send("Error eliminando post del blog");
    }
  },

  //eliminar un comentari d'un post del blog
  eliminarComentarioBlog: async (req, res) => {
    try {
      const { postId, comentarioId } = req.params;

      await Blog.findByIdAndUpdate(postId, {
        $pull: { comentarios: { _id: comentarioId } }
      });

      res.redirect(`/admin/blog/comentarios/${postId}`);
    } catch (err) {
      console.error(err);
      res.send("Error eliminando comentario");
    }
  },

  //llistar els comentaris del blog
  listarComentariosBlog: async (req, res) => {
    const post = await Blog.findById(req.params.id)
      .populate("comentarios.autor");   

    if (!post) return res.send("Post no encontrado");

    res.render("admin", {
      css: "/css/admin.css",
      vista: "comentarios-blog",
      post
    });
  },

  // Listar solicitudes de contacto
  listarSolicitudesContacto: async (req, res) => {
    try {
      const solicitudes = await SolicitudContacto.find()
        .sort({ fecha: -1 });

      res.render("admin", {
        css: "/css/admin.css",
        vista: "contacto",
        solicitudes
      });

    } catch (err) {
      console.error(err);
      res.send("Error cargando solicitudes de contacto");
    }
  },


  // Formulari respondre solicitud de contacto
  formularioResponderContacto: async (req, res) => {
    try {
      const solicitud = await SolicitudContacto.findById(req.params.id);
      if (!solicitud) return res.send("Solicitud no encontrada");

      res.render("admin", {
        css: "/css/admin.css",
        vista: "responder-contacto",
        solicitud
      });

    } catch (err) {
      console.error(err);
      res.send("Error cargando solicitud");
    }
  },

  // Guardar resposta
  responderSolicitudContacto: async (req, res) => {
    try {
      const { respuesta } = req.body;

      await SolicitudContacto.findByIdAndUpdate(req.params.id, {
        respuesta,
        estado: "en proceso"
      });

      res.redirect("/admin/contactanos");

    } catch (err) {
      console.error(err);
      res.send("Error guardando la respuesta");
    }
  },

  // Eliminar solicitud de contacto
  eliminarSolicitudContacto: async (req, res) => {
    try {
      const { id } = req.params;

      await SolicitudContacto.findByIdAndDelete(id);

      return res.redirect("/admin/contactanos");
    } catch (err) {
      console.error("Error eliminando solicitud de contacto:", err);
      return res.redirect("/admin/contactanos");
    }
  }

};

export default adminController;
