import express from "express";
import { 
    crearCita, 
    obtenerCitas, 
    obtenerCita, 
    actualizarCita, 
    eliminarCita,
    verificarDisponibilidad,
    obtenerCitasCalendario // <--- IMPORTADO
} from "../controllers/citaController.js";
import checkAuth from "../middleware/checkAuth.js"; // Proteger la ruta

const router = express.Router();

// Rutas base
router.post("/", checkAuth, crearCita);
router.get("/", checkAuth, obtenerCitas);

// Rutas especiales (Deben ir ANTES de /:id)
router.post("/disponibilidad", checkAuth, verificarDisponibilidad);
router.get("/calendario", checkAuth, obtenerCitasCalendario); // <--- NUEVA RUTA PARA EL CALENDARIO

// Rutas por ID
router.get("/:id", checkAuth, obtenerCita);
router.put("/:id", checkAuth, actualizarCita);
router.delete("/:id", checkAuth, eliminarCita);

export default router;