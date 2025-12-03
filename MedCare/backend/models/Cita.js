import mongoose from "mongoose";

const citaSchema = new mongoose.Schema(
  {
    // 1. Acepta el ID del paciente y lo vincula al modelo 'Paciente'
    paciente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paciente",
      required: true,
    },
    // 2. Acepta el ID del doctor y lo vincula al modelo 'Doctor'
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    fecha: {
      type: Date,
      required: true,
    },
    hora: {
      type: String,
      required: true,
    },
    motivo: {
      type: String,
      required: true,
    },
    // 3. Añade los campos que tu formulario SÍ envía
    consultorio: {
      type: String,
    },
    estado: {
      type: String,
      required: true,
      default: "agendada",
    },
    notas: {
      type: String,
    },
  },
  { timestamps: true } // Mantiene los campos createdAt y updatedAt
);

const Cita = mongoose.model("Cita", citaSchema);
export default Cita;