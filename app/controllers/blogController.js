import Blog from "../models/blogModel.js";

const blogController = {
  
  //Llistar posts del blog
  listar: async (req, res) => {
    const posts = await Blog.find().sort({ fecha: -1 });
    res.render("blog/lista", {
      css: "/css/blog.css",
      posts,
      usuario: req.usuario
    });
  },

  //mostrar un post complet amb els seus comentaris
  detalle: async (req, res) => {
    const slug = req.params.slug;

    const post = await Blog.findOne({ slug })
      .populate("autor")      //funció populate per obtenir el valor de l'autor i els comentaris del post
      .populate("comentarios.autor");

    if (!post) return res.status(404).send("Post no encontrado");

    res.render("blog/detalle", {
      css: "/css/blog.css",
      post,
      usuario: req.usuario
    });
  },

  //formulari per crear el nou post
  crearForm: (req, res) => {
    res.render("blog/crear", {
      css: "/css/blog.css",
      usuario: req.usuario
    });
  },

  //Guardar el nou post
  crear: async (req, res) => {
    try {
      const { titulo, contenido, slug } = req.body;   //obté les dades de cada atribut

      await Blog.create({
        titulo,
        contenido,
        slug,
        autor: req.usuario._id
      });

      res.redirect("/blog");
    } catch (err) {
      console.error(err);
      res.send("Error creando el post");
    }
  },

  //Afegir un comentari a un post
  comentar: async (req, res) => {
    try {
      if (!req.usuario) return res.redirect("/login");

      const { contenido } = req.body;
      const { slug } = req.params;

      const post = await Blog.findOne({ slug });
      if (!post) return res.status(404).send("Post no encontrado");

      post.comentarios.push({
        autor: req.usuario._id,
        contenido
      });

      await post.save();
      res.redirect(`/blog/${slug}`);
    } catch (err) {
      console.error(err);
      res.send("Error al comentar");
    }
  }

};

export default blogController;
