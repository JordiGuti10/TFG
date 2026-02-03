import mongoose from "mongoose";

const servicioSchema = new mongoose.Schema({
  idNumerico: { type: Number, required: true, unique: true },
  nombre: { type: String, required: true },
  descripcion: { type: String, default: "" },
  descripcion2: { type: String, default: "" },
  precio: { type: Number, required: true },
  fechaCreacion: { type: Date, default: Date.now }
});

const Servicio = mongoose.model("Servicio", servicioSchema);

export default Servicio;
