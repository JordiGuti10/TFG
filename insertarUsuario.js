import mongoose from "mongoose";
import dotenv from "dotenv";
import Usuario from "./app/models/usuarioModel.js";

dotenv.config();

mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log("Conexión con MongoDB exitosa");

    const admin = new Usuario({
      nombre: "Administrador",
      email: "admin@admin.com",
      password: "admin1234",   // s'encripta automàticament
      rol: "admin"
    });

    await admin.save();

    console.log("Usuario administrador creado con éxito");
    console.log("Email: admin@admin.com");
    console.log("Password: admin1234");

    mongoose.connection.close();
  })
  .catch((err) => console.error("Error al insertar admin", err));

