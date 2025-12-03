import Expediente from "../models/Expediente.js";

// 1. OBTENER EXPEDIENTE
export const obtenerExpediente = async (req, res) => {
    try {
        const { idPaciente } = req.params;
        const expediente = await Expediente.findOne({ paciente: idPaciente }).populate("paciente");
        
        if (!expediente) {
            return res.status(404).json({ mensaje: "Expediente no encontrado." });
        }
        res.json(expediente);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al obtener expediente", error });
    }
};

// 2. AGREGAR CONSULTA / NOTA (CORREGIDO)
export const agregarConsulta = async (req, res) => {
    try {
        const { idPaciente } = req.params;
        
        // 1. Desestructuramos también el campo "doctor" que viene del frontend
        const { 
            motivo_consulta, interrogatorio, signos_vitales, 
            hallazgos_fisicos, diagnostico, estudios_solicitados, 
            tratamiento, nota_medica, doctor 
        } = req.body;

        const expediente = await Expediente.findOne({ paciente: idPaciente });
        if (!expediente) return res.status(404).json({ mensaje: "Expediente no encontrado" });

        const nuevaConsulta = {
            fecha: new Date(),
            motivo_consulta,
            interrogatorio,
            signos_vitales, 
            hallazgos_fisicos,
            diagnostico,
            estudios_solicitados,
            tratamiento,
            nota_medica,
            // 2. Usamos el valor recibido. Si no llega nada, ponemos un default.
            doctor: doctor || "Doctor no especificado" 
        };

        expediente.historial_clinico.unshift(nuevaConsulta);
        
        await expediente.save();
        res.json({ mensaje: "Nota registrada correctamente", expediente });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al registrar la nota", error });
    }
};

// 3. ACTUALIZAR ANTECEDENTES
export const actualizarAntecedentes = async (req, res) => {
    try {
        const { idPaciente } = req.params;
        const expediente = await Expediente.findOneAndUpdate(
            { paciente: idPaciente },
            { $set: { antecedentes: req.body } },
            { new: true }
        );
        res.json(expediente);
    } catch (error) {
        res.status(500).json({ mensaje: "Error al actualizar antecedentes", error });
    }
};