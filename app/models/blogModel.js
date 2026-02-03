import mongoose from "mongoose";

const comentarioSchema = new mongoose.Schema({
  autor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  contenido: { type: String, required: true },
  fecha: { type: Date, default: Date.now }
});

const blogSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  contenido: { type: String, required: true },
  imagen: { type: String },
  fecha: { type: Date, default: Date.now },
  autor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },

  comentarios: [comentarioSchema]
});

export default mongoose.model("Blog", blogSchema);
