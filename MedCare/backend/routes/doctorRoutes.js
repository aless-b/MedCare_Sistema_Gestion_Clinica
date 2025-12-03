import express from "express";
import { registrarDoctor, obtenerDoctores, obtenerDoctor, actualizarDoctor, eliminarDoctor} from "../controllers/doctorController.js";
import checkAuth from "../middleware/checkAuth.js"; // Proteger la ruta

const router = express.Router();

router.post("/", checkAuth, registrarDoctor);
router.get("/", checkAuth, obtenerDoctores);
router.get("/:id", checkAuth, obtenerDoctor);
router.put("/:id", checkAuth, actualizarDoctor);
router.delete("/:id", checkAuth, eliminarDoctor);

export default router;
