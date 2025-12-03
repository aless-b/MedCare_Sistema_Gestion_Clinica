import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    nombre_completo: { type: String, required: true },
    especialidad: { type: String, required: true },
    cedula: { type: String, required: true },
    telefono: { type: String, required: true },
    email: { type: String, required: true },
    consultorio: { type: String },
    horario_dias: { type: String, required: true },
    horario_inicio: { type: String, required: true },
    horario_fin: { type: String, required: true },
  },
  { timestamps: true }
);

const Doctor = mongoose.model("Doctor", doctorSchema);
export default Doctor;
