import mongoose from "mongoose";

const solicitudContactoSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: false}, 
  nombre: { type: String, required: true },
  email: { type: String, required: true },
  asunto: { type: String, required: true },
  mensaje: { type: String, required: true },
  fecha: { type: Date, default: Date.now },
  respuesta: { type: String, default: "" },
  estado: { type: String, default: "pendiente" }
});

const SolicitudContacto = mongoose.model("SolicitudContacto", solicitudContactoSchema);

export default SolicitudContacto;
