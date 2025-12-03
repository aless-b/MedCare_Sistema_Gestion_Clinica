import express from "express";
import { obtenerCobros, procesarPago, cancelarCobro, obtenerIngresosMensuales } from "../controllers/cobroController.js";
import checkAuth from "../middleware/checkAuth.js"; // Proteger la ruta

const router = express.Router();

router.get("/", checkAuth, obtenerCobros);         // GET /api/cobros
router.put("/:id/pagar", checkAuth, procesarPago); // PUT /api/cobros/:id/pagar
router.put("/:id/cancelar", checkAuth, cancelarCobro);
router.get('/resumen-mensual', checkAuth, obtenerIngresosMensuales)

export default router;