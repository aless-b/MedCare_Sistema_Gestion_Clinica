import mongoose from "mongoose";

const expedienteSchema = new mongoose.Schema(
  {
    paciente: { type: mongoose.Schema.Types.ObjectId, ref: "Paciente", required: true, unique: true },
    fecha_apertura: { type: Date, default: Date.now },
    
    // Sección 2: Antecedentes Personales (Datos estáticos del paciente)
    antecedentes: {
      alergias: { type: String, default: "Ninguna conocida" }, //
      enfermedades_cronicas: { type: String }, //
      cirugias: { type: String }, //
      hospitalizaciones: { type: String }, //
      medicamentos_actuales: { type: String }, //
      habitos: { type: String }, // Fuma, Alcohol, Actividad física
      antecedentes_familiares: { type: String } //
    },

    // Historial de Consultas (Notas Médicas)
    historial_clinico: [
      {
        fecha: { type: Date, default: Date.now },
        
        // Sección 3: Motivo de Consulta
        motivo_consulta: { type: String },
        
        // Sección 4: Interrogatorio por Aparatos y Sistemas
        interrogatorio: { type: String }, 
        
        // Sección 5: Exploración Física (Signos Vitales)
        signos_vitales: {
            tension_arterial: { type: String }, //
            pulso: { type: String }, //
            temperatura: { type: String }, //
            frecuencia_respiratoria: { type: String }, //
            peso: { type: String }, //
            talla: { type: String }, //
            imc: { type: String } //
        },
        hallazgos_fisicos: { type: String }, //

        // Sección 6 y 7: Diagnóstico y Estudios
        diagnostico: { type: String },
        estudios_solicitados: { type: String },

        // Sección 8: Tratamiento
        tratamiento: { type: String },
        
        // Sección 10: Nota Médica
        nota_medica: { type: String },
        
        doctor: { type: String } // Guardaremos el nombre del doctor que atendió
      }
    ]
  },
  { timestamps: true }
);

const Expediente = mongoose.model("Expediente", expedienteSchema);
export default Expediente;