import CasoExito from "../models/casoExitoModel.js";
import slugify from "slugify";

const casoExitoController = {
  //Mostrar els casos d'èxit
  listar: async (req, res) => {
    const casos = await CasoExito.find().sort({ fecha: -1 });

    res.render("casos-exito", {
      modo: "lista",
      casos,
      css: "/css/casos-exito.css"
    });
  },

  //Mostrar el detall d'un cas d'èxit
  ver: async (req, res) => {
    const caso = await CasoExito.findOne({ slug: req.params.slug });
    if (!caso) return res.status(404).send("Caso no encontrado");

    res.render("casos-exito", {
      modo: "detalle",
      caso,
      css: "/css/casos-exito.css"
    });
  },


  // Llistar els casos en el Panell admin
  adminListar: async (req, res) => {
    const casos = await CasoExito.find().sort({ fecha: -1 });

    res.render("admin", {
      css: "/css/admin.css",
      vista: "casos-exito",
      casos
    });
  },

  // Formulari crear un cas d'èxit
  formCrear: (req, res) => {
    res.render("admin", {
      css: "/css/admin.css",
      vista: "crear-caso-exito"
    });
  },

  // Crear un cas d'èxit
  crear: async (req, res) => {
    const slug = slugify(req.body.titulo, { lower: true });   //crea un URL entendible tot en minúscules

    await CasoExito.create({    //crea el document a la BBDD
      ...req.body,
      slug
    });

    res.redirect("/admin/casos-exito");
  },

  // Formulari editar un cas d'èxit
  formEditar: async (req, res) => {
    const caso = await CasoExito.findById(req.params.id);
    if (!caso) return res.redirect("/admin/casos-exito");

    res.render("admin", {
      css: "/css/admin.css",
      vista: "editar-caso-exito",
      caso
    });
  },

  // Editar cas d'èxit
  editar: async (req, res) => {
    const slug = slugify(req.body.titulo, { lower: true });

    await CasoExito.findByIdAndUpdate(req.params.id, {
      ...req.body,    //spread operators perquè així es sobreescriuen els canvis.
      slug
    });

    res.redirect("/admin/casos-exito");
  },

  // Eliminar
  eliminar: async (req, res) => {
    await CasoExito.findByIdAndDelete(req.params.id);
    res.redirect("/admin/casos-exito");
  }
};

export default casoExitoController;
