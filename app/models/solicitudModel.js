import mongoose from "mongoose";

const solicitudSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  servicio: { type: mongoose.Schema.Types.ObjectId, ref: "Servicio", required: true },
  descripcion: { type: String, required: true },
  fecha: { type: Date, default: Date.now },
  estado: { type: String, enum: ["pendiente", "en proceso", "completado"], default: "pendiente" },
  respuesta: { type: String, default: "" }
});

const SolicitudServicio = mongoose.model("SolicitudServicio", solicitudSchema);
export default SolicitudServicio;
