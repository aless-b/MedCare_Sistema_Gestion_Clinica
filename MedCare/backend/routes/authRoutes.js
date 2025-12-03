import express from "express";
import { login, registrarPrueba, cambiarPassword, contarUsuarios, obtenerUsuarios } from "../controllers/authController.js";
import checkAuth from "../middleware/checkAuth.js"; // <--- Importar el middleware de seguridad

const router = express.Router();

router.post("/login", login);
router.post("/register", registrarPrueba);
router.put("/change-password", checkAuth, cambiarPassword);
router.get("/count", checkAuth, contarUsuarios);
router.get("/usuarios", checkAuth, obtenerUsuarios);

export default router;