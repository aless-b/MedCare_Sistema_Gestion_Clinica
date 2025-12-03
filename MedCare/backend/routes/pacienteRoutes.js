import express from "express";
import { 
    registrarPaciente, 
    obtenerPacientes, 
    obtenerPaciente, 
    actualizarPaciente, 
    eliminarPaciente 
} from "../controllers/pacienteController.js";
import checkAuth from "../middleware/checkAuth.js"; // Proteger la ruta

const router = express.Router();

// Rutas base: http://localhost:3000/api/pacientes
router.post("/", checkAuth, registrarPaciente);
router.get("/", checkAuth, obtenerPacientes);

// Rutas con ID: http://localhost:3000/api/pacientes/12345
router.get("/:id", checkAuth, obtenerPaciente);     // Para obtener datos al editar
router.put("/:id", checkAuth, actualizarPaciente);  // Para guardar la edición
router.delete("/:id", checkAuth, eliminarPaciente); // Para borrar

export default router;