import mongoose from "mongoose";
import bcrypt from "bcrypt";

const preferenciasSchema = new mongoose.Schema({
  fontSize: { type: Number, default: 16 },
  altoContraste: { type: Boolean, default: false },
  espaciadoAumentado: { type: Boolean, default: false }, 
  temaColor: { type: String, enum: ["oscuro", "claro", ""], default: "" },
  perfil: { type: String, default: "" },
  
  modoDaltonismo: { type: Boolean, default: false },
  modoDislexia: { type: Boolean, default: false },
  modoBajaVision: { type: Boolean, default: false },
  modoConcentracion: { type: Boolean, default: false },
  modoSensibilidadLuz: { type: Boolean, default: false }
}, { _id: false });

const usuarioSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  rol: { type: String, enum: ["cliente", "admin"], default: "cliente" },
  preferenciasAccesibilidad: { type: preferenciasSchema, default: () => ({}) },
  creadoEn: { type: Date, default: Date.now }
});

// Encriptar la pwd abans de guardar
usuarioSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

usuarioSchema.methods.compararPassword = function (passwordPlano) {
  return bcrypt.compare(passwordPlano, this.password);
};

const Usuario = mongoose.model("Usuario", usuarioSchema);
export default Usuario;