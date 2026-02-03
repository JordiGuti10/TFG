import express from "express";      
import mongoose from "mongoose";    
import dotenv from "dotenv";        
import path from "path";            //rutes del sistema
import { fileURLToPath } from "url"; 
import session from "express-session";      
import MongoStore from "connect-mongo";     

import homeController from "./app/controllers/homeController.js"; 
import serviciosController from "./app/controllers/serviciosController.js";     
import autenticacionControlador from "./app/controllers/autenticacionController.js";
import adminController from "./app/controllers/adminController.js";
import solicitudesController from "./app/controllers/solicitudServicioController.js"
import blogController from "./app/controllers/blogController.js";
import casoExitoController from "./app/controllers/casoExitoController.js";

import Usuario from "./app/models/usuarioModel.js";


dotenv.config();    //per carregar variables d'entorn

const app = express();   //inicialitzem la aplicació de express

const __filename = fileURLToPath(import.meta.url); // Ruta del fitxer actual
const __dirname = path.dirname(__filename); // Ruta de la carpeta actual

//connexió amb la base de dades
mongoose
    .connect(process.env.MONGODB_URI)    //Utilitza la URI de l'arxiu .env  (on hi ha el nom de la BD)
    .then(() => console.log("Conexió exitosa a MongoDB"))
    .catch((err) => console.error("Error en la connexió a MongoDB", err));


//CONFIGURACIÓ EXPRESS
// S'estableix EJS com motor de plantilles (HTML dinàmic)
app.set("views", path.join(__dirname, "app", "views")); 
app.set("view engine", "ejs"); // Motor de vistes

// S'estableix que Express serveixi per els arxius estàtics (CSS, imatges, etc.)
app.use(express.static(path.join(__dirname, "public")));

// Processament dels formularis (llegir dades del cos del POST)
app.use(express.urlencoded({ extended: true }));

// Permet rebre JSON des del frontEnd (fetch POST)
app.use(express.json());


//CONFIGURACIÓ DE LES SESSIONS
app.use(
  session({
    secret: process.env.SESSION_SECRET || "claussecreta", // Clau per firmar la cookie
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,   // Guardar sesions en MongoDB
      ttl: 60 * 60 * 24 * 7                 // Temps sessió: 7 dies
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7,      // Duració cookie: 7 dies també
      httpOnly: true                        // No accessible desde JS del navegador
    }
  })
);


//MIDDLEWARES

//CÀRREGA D'USUARI
//S'executa en cada petició
//req.session -> objecte de sessió creat quan l'usuari fa login
//req.session.idUsuario -> ID de MongoDB de quan l'usuari s'autentica.
app.use(async (req, res, next) => {
  if (req.session.idUsuario) {
    try {
      const usuario = await Usuario.findById(req.session.idUsuario);
      req.usuario = usuario;  //Afegeix l'usuari a objecte request per ferlo disponible
      res.locals.usuario = usuario;   //Afegeix l'usuari a les variables locals de resposta - visible a totes les vistes (<%= usuario %>)
      res.locals.accesibilidad = usuario.preferenciasAccesibilidad || {};  //Afegeix les preferències
    } catch (err) {
      console.error("Error cargando usuario:", err);
      req.usuario = null;
      res.locals.usuario = null;
      res.locals.accesibilidad = {};
    }
  } else {  //Si no està loguejat
    req.usuario = null;
    res.locals.usuario = null;
    res.locals.accesibilidad = {};
  }

  next();  
});

//MIDDLEWARE DE ACCESSIBILITAT PER L'IDIOMA PER AL LECTOR DE TEXT
app.use((req, res, next) => {
  res.locals.htmlLang = "es";   
  res.locals.dir = "ltr";      
  next();
});

// MIDDLEWARE LOGIN REQUERIT
//Protegeix rutes que només poden veure usuaris loguejats
function soloUsuarios(req, res, next) {
  if (!req.usuario) {
    return res.redirect("/login");
  }
  next();
}

// MIDDLEWARE ADMIN
//Protegeix rutes que només poden veure usuaris administradors
function soloAdmin(req, res, next) {
  if (!req.usuario || req.usuario.rol !== "admin") {
    return res.status(403).send("No tienes permisos para acceder a esta sección.");
  }
  next();
}


// DEFINICIÓ RUTES

app.get("/", homeController.home);
app.get("/servicios", serviciosController.listar);
app.get("/servicios/:id", serviciosController.detalle);

// Registre
app.get("/registro", autenticacionControlador.mostrarRegistro);
app.post("/registro", autenticacionControlador.registrarUsuario);
// Login
app.get("/login", autenticacionControlador.mostrarLogin);
app.post("/login", autenticacionControlador.iniciarSesion);
// Logout
app.get("/logout", autenticacionControlador.cerrarSesion);
app.get("/perfil", autenticacionControlador.mostrarPerfil);
app.get("/perfil/solicitudes", autenticacionControlador.verSolicitudesPerfil);

// Solicituts de contacto
app.get("/admin/contactanos", adminController.listarSolicitudesContacto);
app.get("/admin/contactanos/responder/:id", adminController.formularioResponderContacto);
app.post("/admin/contactanos/responder/:id", adminController.responderSolicitudContacto);
app.post("/admin/contactanos/eliminar/:id", adminController.eliminarSolicitudContacto);
app.get("/perfil/solicitudes-contacto", autenticacionControlador.verSolicitudesContactoPerfil);
app.get("/contactanos", homeController.mostrarContacto);
app.post("/contactanos", homeController.enviarContacto);

//guardar preferencies de l'usuari
app.post("/guardar-preferencias", autenticacionControlador.guardarPreferencias);

// Perfil usuario 
app.post("/perfil/actualizar-datos", soloUsuarios, autenticacionControlador.actualizarDatos);
app.post("/perfil/cambiar-password", soloUsuarios, autenticacionControlador.cambiarPassword);

// Perfil administrador
app.get("/admin", soloAdmin, adminController.panel);
app.get("/admin/mi-cuenta", soloAdmin, adminController.miCuenta);

// Usuaris
app.get("/admin/usuarios", soloAdmin, adminController.listarUsuarios);

// Serveis
app.get("/admin/servicios", soloAdmin, adminController.listarServicios);
app.get("/admin/servicios/crear", soloAdmin, adminController.formularioCrear);
app.post("/admin/servicios/crear", soloAdmin, adminController.crearServicio);
app.get("/admin/servicios/editar/:id", soloAdmin, adminController.formularioEditar);
app.post("/admin/servicios/editar/:id", soloAdmin, adminController.editarServicio);
app.post("/admin/servicios/eliminar/:id", soloAdmin, adminController.eliminarServicio);

//SOL·LICITAR SERVEIS
app.post("/servicios/:id/solicitar", soloUsuarios, solicitudesController.crear);
app.get("/admin/solicitudes", soloAdmin, adminController.listarSolicitudes);

//Respostes a les sol·licituds
app.get("/admin/solicitudes/responder/:id", adminController.formularioResponder);
app.post("/admin/solicitudes/responder/:id", adminController.responderSolicitud);

// Blog
app.get("/blog", blogController.listar);
app.get("/blog/:slug", blogController.detalle);
app.get("/admin/blog/crear", soloAdmin, blogController.crearForm);
app.post("/admin/blog/crear", soloAdmin, blogController.crear);
app.post("/blog/:slug/comentar", blogController.comentar);

// Blog - Admin
app.get("/admin/blog", adminController.listarBlog);
app.get("/admin/blog/crear", adminController.formCrearBlog);
app.post("/admin/blog/crear", adminController.crearBlog);
app.get("/admin/blog/editar/:id", adminController.formEditarBlog);
app.post("/admin/blog/editar/:id", adminController.editarBlog);
app.post("/admin/blog/eliminar/:id", adminController.eliminarBlog);
app.get("/admin/blog/comentarios/:id", adminController.listarComentariosBlog);
app.post("/admin/blog/comentarios/eliminar/:postId/:comentarioId", adminController.eliminarComentarioBlog);

//Casos d'èxit
app.get("/casos-exito", casoExitoController.listar);
app.get("/casos-exito/:slug", casoExitoController.ver);
app.get("/admin/casos-exito", soloAdmin, casoExitoController.adminListar);
app.get("/admin/casos-exito/crear", soloAdmin, casoExitoController.formCrear);
app.post("/admin/casos-exito/crear", soloAdmin, casoExitoController.crear);
app.get("/admin/casos-exito/editar/:id", soloAdmin, casoExitoController.formEditar);
app.post("/admin/casos-exito/editar/:id", soloAdmin, casoExitoController.editar);
app.post("/admin/casos-exito/eliminar/:id", soloAdmin, casoExitoController.eliminar);


// Arrancar el servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(` Servidor en http://localhost:${PORT}`)

);