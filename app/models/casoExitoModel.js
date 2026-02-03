import mongoose from "mongoose";

const casoExitoSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  slug: { type: String, required: true, unique: true },     //URL que s'enten
  descripcionCorta: { type: String, required: true },
  descripcionLarga: { type: String, required: true },
  imagenDestacada: { type: String, default: "/img/caso-placeholder.jpg" },
  videoYoutube: { type: String },
  fecha: { type: Date, default: Date.now }
});

export default mongoose.model("CasoExito", casoExitoSchema);
