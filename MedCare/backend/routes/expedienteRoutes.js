import express from "express";
import { obtenerExpediente, agregarConsulta, actualizarAntecedentes } from "../controllers/expedienteController.js";
import checkAuth from "../middleware/checkAuth.js"; // Proteger la ruta

const router = express.Router();

// Todas las rutas usan el ID del PACIENTE, no del expediente
router.get("/:idPaciente", checkAuth, obtenerExpediente);
router.post("/:idPaciente/consulta", checkAuth, agregarConsulta);
router.put("/:idPaciente/antecedentes", checkAuth, actualizarAntecedentes);

export default router;