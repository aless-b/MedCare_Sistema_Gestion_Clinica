import express from "express";
import { ingresoExistente, ingresoNuevo } from "../controllers/emergenciaController.js";
import checkAuth from "../middleware/checkAuth.js"; // Proteger la ruta

const router = express.Router();

router.post("/existente", checkAuth, ingresoExistente);
router.post("/nuevo", checkAuth, ingresoNuevo);

export default router;