import Usuario from "../models/usuarioModel.js";
import Solicitud from "../models/solicitudModel.js"; 
import SolicitudContacto from "../models/solicitudContactoModel.js";

// Mostrar pàgina de registre
const mostrarRegistro = (req, res) => {
  res.render("registro", {
    css: "/css/autenticacion.css",
    error: null
  });
};

// Registrar usuari
const registrarUsuario = async (req, res) => {
  try {
    const { nombre, email, password, password2 } = req.body;

    if (!nombre || !email || !password)   //si falten camps
      return res.render("registro", {
        error: "Faltan datos",
        css: "/css/autenticacion.css"
      });

    if (password !== password2)   //si no coincideixen les contrasenyes
      return res.render("registro", {
        error: "Las contraseñas no coinciden",
        css: "/css/autenticacion.css"
      });

    const existe = await Usuario.findOne({ email });    //si ja està registrat
    if (existe)
      return res.render("registro", {
        error: "El email ya está registrado",
        css: "/css/autenticacion.css"
      });

    const nuevoUsuario = new Usuario({ nombre, email, password });
    //la contrasenya s'encripta automàticament gràcies al Model
    await nuevoUsuario.save();

    // Guardar sessió
    req.session.idUsuario = nuevoUsuario._id;

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.render("registro", {
      error: "Error interno",
      css: "/css/autenticacion.css"
    });
  }
};

// Mostrar login (nomes crida la vista)
const mostrarLogin = (req, res) => {
  res.render("iniciarSesion", {
    css: "/css/autenticacion.css",
    error: null
  });
};

// login
const iniciarSesion = async (req, res) => {
  try {
    const { email, password } = req.body;

    const usuario = await Usuario.findOne({ email });
    if (!usuario)
      return res.render("iniciarSesion", {
        error: "Datos incorrectos",
        css: "/css/autenticacion.css"
      });

    const coincide = await usuario.compararPassword(password);    //funció declarada al model
    if (!coincide)
      return res.render("iniciarSesion", {
        error: "Datos incorrectos",
        css: "/css/autenticacion.css"
      });

    // Guarda la sessió
    req.session.idUsuario = usuario._id;

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.render("iniciarSesion", {
      error: "Error interno",
      css: "/css/autenticacion.css"
    });
  }
};

// logout
const cerrarSesion = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");   //borra la cookie que identifica l'usuari
    res.redirect("/");
  });
};

// Guardar preferencias de accesibilidad
const guardarPreferencias = async (req, res) => {
  try {
    if (!req.usuario) return res.json({ ok: false });   //comprova que l'usuari hagi iniciat sessió

    const prefs = req.body;     //prèn prefs del req.boy

    req.usuario.preferenciasAccesibilidad = {   //les actualitza dintre de l'usuari
      ...req.usuario.preferenciasAccesibilidad,
      ...prefs
    };  //spread operators - crea un objecte nou combinant el que ja hi havia a preferències + les noves

    await req.usuario.save();   //guarda els canvis a la BBDD.

    // Actualitza la sessió perquè així el header (que conté el modal) tingui les noves dades
    req.session.idUsuario = req.usuario._id;

    res.json({ ok: true });   //retorna json al front
  } catch (err) {
    console.error(err);
    res.json({ ok: false });
  }
};


const mostrarPerfil = async (req, res) => {   //segons tipus d'usuari
  if (!req.usuario) return res.redirect("/login");

  // Panell admin
  if (req.usuario.rol === "admin") {
    return res.render("admin", {    //renderitza la vista admin
      css: "/css/admin.css",
      vista: "panel",
      usuario: req.usuario
    });
  }

  // Menú perfil usuari normal
  const solicitudes = await Solicitud.find({ usuario: req.usuario._id })
    .populate("servicio")
    .sort({ fecha: -1 });

  res.render("perfil", {
    css: "/css/autenticacion.css",
    usuario: req.usuario,
    vista: "cuenta",
    solicitudes
  });
};


//Modificar dades
const actualizarDatos = async (req, res) => {
  try {
    if (!req.usuario) return res.redirect("/login");

    const { nombre, email } = req.body;

    if (!nombre || !email) {
      return res.render("perfil", {
        css: "/css/autenticacion.css",
        error: "Todos los campos son obligatorios"
      });
    }

    req.usuario.nombre = nombre;  //els nous valors introduits
    req.usuario.email = email;

    await req.usuario.save();

    res.redirect("/perfil");
  } catch (err) {
    console.error(err);
    res.redirect("/perfil");
  }
};

//Modificar la contrasenya
const cambiarPassword = async (req, res) => {
  try {
    if (!req.usuario) return res.redirect("/login");    //si no esta registrat redirigeix

    const { actual, nueva, nueva2 } = req.body;

    if (!actual || !nueva || !nueva2)
      return res.redirect("/perfil");

    if (nueva !== nueva2)
      return res.redirect("/perfil");

    const coincide = await req.usuario.compararPassword(actual);
    if (!coincide)
      return res.redirect("/perfil");

    req.usuario.password = nueva;
    await req.usuario.save();

    res.redirect("/perfil");
  } catch (err) {
    console.error(err);
    res.redirect("/perfil");
  }

};


// Vure les solicituds de serveis de l'usuari des del seru perfil
const verSolicitudesPerfil = async (req, res) => {
  if (!req.usuario) return res.redirect("/login");

  const solicitudes = await Solicitud.find({ usuario: req.usuario._id })
    .populate("servicio")
    .sort({ fecha: -1 });

  res.render("perfil", {
    css: "/css/autenticacion.css",
    usuario: req.usuario,
    vista: "solicitudes", 
    solicitudes
  });
};


// Guardar una nueva solicitud de contacto
const enviarSolicitudContacto = async (req, res) => {
  if (!req.usuario) return res.redirect("/login");

  try {
    const { asunto, mensaje } = req.body;   //extreu dades del formulari

    if (!asunto || !mensaje) {
      return res.render("contacto", {
        error: "Todos los campos son obligatorios",
        css: "/css/contacto.css"
      });
    }

    const nuevaSolicitud = new SolicitudContacto({
      usuario: req.usuario._id,
      nombre: req.usuario.nombre,
      email: req.usuario.email,
      asunto,
      mensaje
    });

    await nuevaSolicitud.save();
    res.redirect("/perfil/solicitudes-contacto");

  } catch (err) {
    console.error(err);
    res.render("contacto", {
      error: "Error al enviar la solicitud",
      css: "/css/contacto.css"
    });
  }
};

// Veure les sol·licituds de contacte des del perfil del usuari
const verSolicitudesContactoPerfil = async (req, res) => {
  if (!req.usuario) return res.redirect("/login");

  const solicitudesContacto = await SolicitudContacto.find({ usuario: req.usuario._id })
    .sort({ fecha: -1 });

  res.render("perfil", {
    css: "/css/autenticacion.css",
    usuario: req.usuario,
    vista: "solicitudesContacto",
    solicitudesContacto
  });
};


export default {
  mostrarRegistro,
  registrarUsuario,
  mostrarLogin,
  iniciarSesion,
  cerrarSesion,
  guardarPreferencias,
  mostrarPerfil,
  verSolicitudesPerfil,
  actualizarDatos,
  cambiarPassword,
  verSolicitudesContactoPerfil,
  enviarSolicitudContacto
};

