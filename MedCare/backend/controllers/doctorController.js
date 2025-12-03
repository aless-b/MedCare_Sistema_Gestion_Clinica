import Doctor from "../models/Doctor.js";

export const registrarDoctor = async (req, res) => {
  try {
    const nuevoDoctor = new Doctor(req.body);
    const doctorGuardado = await nuevoDoctor.save();
    res.status(201).json({
      mensaje: "Doctor registrado correctamente",
      doctor: doctorGuardado,
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al registrar el doctor",
      error: error.message,
    });
  }
};

export const obtenerDoctores = async (req, res) => {
  try {
    const doctores = await Doctor.find();
    res.json(doctores);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al obtener la lista de doctores",
      error: error.message,
    });
  }
};

// OBTENER UNO (Para editar)
export const obtenerDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ mensaje: "Doctor no encontrado" });
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener doctor", error });
  }
};

// ACTUALIZAR
export const actualizarDoctor = async (req, res) => {
  try {
    const doctorActualizado = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doctorActualizado) return res.status(404).json({ mensaje: "Doctor no encontrado" });
    res.json(doctorActualizado);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al actualizar", error });
  }
};

// ELIMINAR
export const eliminarDoctor = async (req, res) => {
  try {
    const doctorEliminado = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctorEliminado) return res.status(404).json({ mensaje: "Doctor no encontrado" });
    res.json({ mensaje: "Doctor eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al eliminar", error });
  }
};