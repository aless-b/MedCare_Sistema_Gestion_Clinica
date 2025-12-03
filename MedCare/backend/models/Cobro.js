import mongoose from "mongoose";

const cobroSchema = new mongoose.Schema(
  {
    paciente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paciente",
      required: true
    },
    cita_relacionada: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cita",
      required: true
    },
    concepto_servicio: {
      type: String, // Ej: "Consulta General"
      required: true
    },
    monto: {
      type: Number,
      required: true
    },
    fecha_servicio: {
      type: Date,
      default: Date.now
    },
    estado: {
      type: String,
      enum: ["Pendiente", "Pagado", "Cancelado"],
      default: "Pendiente"
    },
    metodo_pago: {
      type: String,
      enum: ["Efectivo", "Tarjeta", null],
      default: null
    },
    fecha_pago: {
      type: Date
    }
  },
  { timestamps: true }
);

const Cobro = mongoose.model("Cobro", cobroSchema);
export default Cobro;