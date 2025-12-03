import Emergencia from "../models/Emergencia.js";
import Paciente from "../models/Paciente.js";
import Expediente from "../models/Expediente.js";

// 1. INGRESO DE PACIENTE EXISTENTE
export const ingresoExistente = async (req, res) => {
    try {
        const { idPaciente, idDoctor, motivo, signos } = req.body;

        const nuevaEmergencia = new Emergencia({
            paciente: idPaciente,
            doctor: idDoctor,
            motivo_ingreso: motivo,
            signos_vitales: signos,
            estado: "Ingresado"
        });

        await nuevaEmergencia.save();

        // Opcional: Agregar nota al Expediente general indicando ingreso a urgencias
        await agregarNotaExpediente(idPaciente, idDoctor, motivo);

        res.status(201).json({ mensaje: "Ingreso de emergencia registrado", emergencia: nuevaEmergencia });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al registrar ingreso", error });
    }
};

// 2. INGRESO DE PACIENTE NUEVO (Registro Rápido)
export const ingresoNuevo = async (req, res) => {
    try {
        const { nombre, fecha_nacimiento, genero, idDoctor, motivo, signos } = req.body;

        // A. Crear Paciente (Registro rápido)
        const nuevoPaciente = new Paciente({
            nombre_completo: nombre,
            fecha_nacimiento: fecha_nacimiento,
            genero: genero,
            // Datos opcionales vacíos por la prisa de la emergencia
            email: "", telefono: "", direccion: "", tipo_sangre: "", alergias: "", padecimiento: ""
        });
        const pacienteGuardado = await nuevoPaciente.save();

        // B. Crear Expediente Automático
        const nuevoExpediente = new Expediente({
            paciente: pacienteGuardado._id,
            antecedentes: { alergias: "Desconocido (Ingreso Urgencias)" },
            observaciones_generales: "Expediente generado desde Urgencias."
        });
        await nuevoExpediente.save();

        // C. Crear Emergencia
        const nuevaEmergencia = new Emergencia({
            paciente: pacienteGuardado._id,
            doctor: idDoctor,
            motivo_ingreso: motivo,
            signos_vitales: signos,
            estado: "Ingresado"
        });
        await nuevaEmergencia.save();

        // D. Vincular al historial
        await agregarNotaExpediente(pacienteGuardado._id, idDoctor, motivo);

        res.status(201).json({ 
            mensaje: "Paciente nuevo y emergencia registrados", 
            paciente: pacienteGuardado, 
            emergencia: nuevaEmergencia 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al registrar paciente nuevo en urgencias", error });
    }
};

// Función auxiliar para dejar rastro en el expediente principal
async function agregarNotaExpediente(idPaciente, idDoctor, motivo) {
    try {
        const expediente = await Expediente.findOne({ paciente: idPaciente });
        if(expediente) {
            expediente.historial_clinico.unshift({
                fecha: new Date(),
                tipo: "Urgencia",
                motivo_consulta: motivo,
                descripcion: "Ingreso al módulo de emergencias.",
                doctor: "Guardia (ID: " + idDoctor + ")"
            });
            await expediente.save();
        }
    } catch (e) {
        console.log("No se pudo actualizar el expediente principal: ", e);
    }
}