import Paciente from "../models/Paciente.js";
import Expediente from "../models/Expediente.js"; // <--- IMPORTANTE: Importamos el nuevo modelo

// 1. REGISTRAR PACIENTE + GENERAR EXPEDIENTE AUTOMÁTICAMENTE
export const registrarPaciente = async (req, res) => {
  try {
    // Paso A: Crear y guardar el paciente
    const nuevoPaciente = new Paciente(req.body);
    const pacienteGuardado = await nuevoPaciente.save();

    // Paso B: Crear el expediente vinculado automáticamente
    const nuevoExpediente = new Expediente({
      paciente: pacienteGuardado._id,
      antecedentes: {
        // Copiamos alergias iniciales si las puso en el registro
        alergias_actualizadas: req.body.alergias || "Ninguna registrada",
        patologicos: req.body.padecimiento || "Ninguno registrado"
      },
      observaciones_generales: "Expediente generado automáticamente al registrar al paciente."
    });

    await nuevoExpediente.save();

    // Respondemos con éxito
    res.status(201).json({ 
      mensaje: "Paciente y Expediente registrados correctamente",
      paciente: pacienteGuardado,
      expediente: nuevoExpediente
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al registrar el paciente o generar expediente", error });
  }
};

// 2. OBTENER TODOS (GET)
export const obtenerPacientes = async (req, res) => {
  try {
    const pacientes = await Paciente.find();
    res.json(pacientes);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener pacientes", error });
  }
};

// 3. OBTENER UNO POR ID (GET /:id)
export const obtenerPaciente = async (req, res) => {
  try {
    const paciente = await Paciente.findById(req.params.id);
    if (!paciente) return res.status(404).json({ mensaje: "Paciente no encontrado" });
    res.json(paciente);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener el paciente", error });
  }
};

// 4. ACTUALIZAR (PUT /:id)
export const actualizarPaciente = async (req, res) => {
  try {
    const pacienteActualizado = await Paciente.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!pacienteActualizado) return res.status(404).json({ mensaje: "Paciente no encontrado" });
    res.json(pacienteActualizado);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al actualizar", error });
  }
};

// 5. ELIMINAR (DELETE /:id)
export const eliminarPaciente = async (req, res) => {
  try {
    // Nota: Si eliminas al paciente, idealmente deberías eliminar también su expediente
    // Para simplificar ahora, solo borramos al paciente.
    const pacienteEliminado = await Paciente.findByIdAndDelete(req.params.id);
    
    // Opcional: Borrar expediente huérfano
    if(pacienteEliminado) {
        await Expediente.findOneAndDelete({ paciente: req.params.id });
    }

    if (!pacienteEliminado) return res.status(404).json({ mensaje: "Paciente no encontrado" });
    res.json({ mensaje: "Paciente y su expediente eliminados correctamente" });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al eliminar", error });
  }
};