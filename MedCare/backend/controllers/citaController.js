import Cita from "../models/Cita.js";
import Cobro from "../models/Cobro.js"; 

// 1. CREAR CITA
export const crearCita = async (req, res) => {
  try {
    const nuevaCita = new Cita(req.body);
    await nuevaCita.save();
    res.status(201).json({ message: "Cita registrada correctamente", cita: nuevaCita });
  } catch (error) {
    res.status(500).json({ message: "Error al crear la cita", error });
  }
};

// 2. OBTENER TODAS
export const obtenerCitas = async (req, res) => {
  try {
    const citas = await Cita.find()
      .populate("paciente", "nombre_completo")
      .populate("doctor", "nombre_completo consultorio"); 
    res.json(citas);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener las citas", error });
  }
};

// 3. OBTENER UNA CITA
export const obtenerCita = async (req, res) => {
  try {
    const cita = await Cita.findById(req.params.id);
    if (!cita) return res.status(404).json({ message: "Cita no encontrada" });
    res.json(cita);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener la cita", error });
  }
};

// 4. ACTUALIZAR CITA (Con generación automática de COBRO)
export const actualizarCita = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body; 

    // A. Obtenemos la cita ANTES de actualizarla
    const citaOriginal = await Cita.findById(id);
    if (!citaOriginal) return res.status(404).json({ message: "Cita no encontrada" });

    // B. Actualizamos la cita
    const citaActualizada = await Cita.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    );

    // C. AUTOMATIZACIÓN: Si pasa a "completada" -> Generar Cobro
    if (estado === "completada" && citaOriginal.estado !== "completada") {
        const nuevoCobro = new Cobro({
            paciente: citaActualizada.paciente,
            cita_relacionada: citaActualizada._id,
            concepto_servicio: "Consulta Médica General",
            monto: 500.00,
            estado: "Pendiente"
        });
        await nuevoCobro.save();
        console.log(`💰 Cobro generado automáticamente para la cita ${id}`);
    }

    res.json(citaActualizada);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al actualizar la cita", error });
  }
};

// 5. ELIMINAR CITA
export const eliminarCita = async (req, res) => {
  try {
    const citaEliminada = await Cita.findByIdAndDelete(req.params.id);
    if (!citaEliminada) return res.status(404).json({ message: "Cita no encontrada" });
    res.json({ message: "Cita eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar la cita", error });
  }
};

// 6. VERIFICAR DISPONIBILIDAD
export const verificarDisponibilidad = async (req, res) => {
  try {
    const { doctor, fecha, hora } = req.body;

    const citaExistente = await Cita.findOne({
      doctor: doctor,
      fecha: fecha,
      hora: hora,
      estado: { $ne: "cancelada" } 
    });

    if (citaExistente) {
      return res.status(200).json({ disponible: false, message: "Horario ocupado" });
    }

    res.status(200).json({ disponible: true, message: "Horario disponible" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al verificar disponibilidad", error });
  }
};

// 7. OBTENER CITAS PARA CALENDARIO (Con filtro opcional por doctor)
export const obtenerCitasCalendario = async (req, res) => {
  try {
    const { doctorId } = req.query; // Captura ?doctorId=...
    
    let filtro = {};
    
    // Si viene un ID de doctor, filtramos. Si no, traemos todo.
    if (doctorId && doctorId !== "") {
        filtro.doctor = doctorId;
    }

    const citas = await Cita.find(filtro)
      .populate("paciente", "nombre_completo")
      .populate("doctor", "nombre_completo");
      
    res.json(citas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al obtener citas para calendario", error });
  }
};



