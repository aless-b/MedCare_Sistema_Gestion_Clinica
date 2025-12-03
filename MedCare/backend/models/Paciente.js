import mongoose from "mongoose";

const pacienteSchema = new mongoose.Schema(
  {
    nombre_completo: { type: String, required: true },
    fecha_nacimiento: { type: Date, required: true },
    edad: { type: Number },
    curp: { type: String },
    genero: { type: String },
    email: { type: String },
    telefono: { type: String },
    direccion: { type: String },
    tipo_sangre: { type: String },
    alergias: { type: String },
    padecimiento: { type: String },
  },
  { timestamps: true }
);

const Paciente = mongoose.model("Paciente", pacienteSchema);
export default Paciente;
