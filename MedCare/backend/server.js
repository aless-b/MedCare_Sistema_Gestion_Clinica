import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import connectDB from "./config/db.js";
import path from "path";
import { fileURLToPath } from "url";
// Importar rutas
import pacienteRoutes from "./routes/pacienteRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import citaRoutes from "./routes/citaRoutes.js";
import expedienteRoutes from "./routes/expedienteRoutes.js";
import emergenciaRoutes from "./routes/emergenciaRoutes.js";
import cobroRoutes from "./routes/cobroRoutes.js"; // <--- 1. IMPORTAR
import authRoutes from "./routes/authRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
connectDB();

app.use(cors());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));
// SERVIR ARCHIVOS ESTÁTICOS
app.use(express.static(path.join(__dirname, "../frontend"), { index: false })); 

// RUTA PRINCIPAL
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "login.html"));
});

// Usar rutas
app.use("/api", authRoutes); 
app.use("/api/pacientes", pacienteRoutes);
app.use("/api/doctores", doctorRoutes);
app.use("/api/citas", citaRoutes);
app.use("/api/expedientes", expedienteRoutes);
app.use("/api/emergencias", emergenciaRoutes);
app.use("/api/cobros", cobroRoutes); // <--- 2. USAR

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`));