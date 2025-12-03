import mongoose from "mongoose";

const emergenciaSchema = new mongoose.Schema(
  {
    paciente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paciente",
      required: true
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },
    fecha_ingreso: {
      type: Date,
      default: Date.now
    },
    motivo_ingreso: {
      type: String,
      required: true
    },
    signos_vitales: {
      presion: { type: String },
      temperatura: { type: String },
      pulso: { type: String },
      oxigenacion: { type: String }
    },
    estado: {
      type: String,
      enum: ["Ingresado", "En Observación", "Tratamiento", "Alta", "Traslado"],
      default: "Ingresado"
    },
    // Bitácora de evolución (notas rápidas durante la emergencia)
    evolucion: [
      {
        fecha: { type: Date, default: Date.now },
        nota: String,
        doctor: String
      }
    ]
  },
  { timestamps: true }
);

const Emergencia = mongoose.model("Emergencia", emergenciaSchema);
export default Emergencia;