import Usuario from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = "medcare_secreto_super_seguro_123"; 

// --- LOGIN CON DEBUGGING ---
export const login = async (req, res) => {
    console.log("\n🔵 [LOGIN] 1. Petición recibida en el controlador");
    
    try {
        const { correo, password } = req.body;
        console.log(`🔵 [LOGIN] 2. Intentando loguear a: ${correo}`);

        // 1. Buscar usuario
        console.log("🔵 [LOGIN] 3. Buscando usuario en MongoDB...");
        const user = await Usuario.findOne({ correo });
        
        if (!user) {
            console.log("🔴 [LOGIN] Error: Usuario no encontrado en la BD");
            return res.status(404).json({ mensaje: "Correo no registrado" });
        }
        console.log("🟢 [LOGIN] 4. Usuario encontrado:", user.nombre_usuario);

        // 2. Verificar activo
        if (!user.activo) {
            console.log("🔴 [LOGIN] Error: El usuario está inactivo");
            return res.status(401).json({ mensaje: "Usuario inactivo" });
        }

        // 3. Comparar contraseña
        console.log("🔵 [LOGIN] 5. Verificando contraseña...");
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            console.log("🔴 [LOGIN] Error: Contraseña incorrecta");
            return res.status(400).json({ mensaje: "Contraseña incorrecta" });
        }
        console.log("🟢 [LOGIN] 6. Contraseña válida");

        // 4. Token
        console.log("🔵 [LOGIN] 7. Generando Token JWT...");
        const payload = {
            id: user._id,
            rol: user.rol,
            nombre: user.nombre_usuario,
            correo: user.correo
        };
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });

        console.log("🟢 [LOGIN] 8. ¡Éxito! Enviando respuesta al cliente.\n");
        res.json({
            mensaje: "Autenticación exitosa",
            token,
            rol: user.rol,
            usuario: user.nombre_usuario,
            usuario_id: user._id
        });

    } catch (error) {
        console.error("🔴 [LOGIN] EXCEPCIÓN / ERROR DEL SERVIDOR:", error);
        res.status(500).json({ mensaje: "Error en el servidor", error: error.message });
    }
};

// --- REGISTRO DE PRUEBA ---
export const registrarPrueba = async (req, res) => {
    try {
        const { nombre_usuario, correo, password, rol } = req.body;

        const existe = await Usuario.findOne({ correo });
        if (existe) return res.status(400).json({ mensaje: "El correo ya existe" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new Usuario({
            nombre_usuario,
            correo,
            password: hashedPassword,
            rol
        });

        await newUser.save();
        res.status(201).json({ mensaje: "Usuario creado", usuario: newUser });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- CAMBIAR CONTRASEÑA ---
export const cambiarPassword = async (req, res) => {
    const { passwordActual, passwordNuevo } = req.body;
    // req.usuario viene del middleware checkAuth
    const { id } = req.usuario; 

    try {
        const user = await Usuario.findById(id);
        if (!user) return res.status(404).json({ mensaje: "Usuario no encontrado" });

        const isMatch = await bcrypt.compare(passwordActual, user.password);
        if (!isMatch) return res.status(400).json({ mensaje: "La contraseña actual es incorrecta" });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(passwordNuevo, salt);

        await user.save();
        res.json({ mensaje: "Contraseña actualizada correctamente" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al actualizar contraseña" });
    }
};

// --- CONTAR USUARIOS ---
export const contarUsuarios = async (req, res) => {
    try {
        // Cuenta todos los documentos en la colección 'usuarios'
        const total = await Usuario.countDocuments();
        res.json({ total });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al contar usuarios" });
    }
};

// --- OBTENER TODOS LOS USUARIOS ---
export const obtenerUsuarios = async (req, res) => {
    try {
        // Seleccionamos solo los campos que queremos mostrar (excluyendo contraseña)
        const usuarios = await Usuario.find().select('-password');
        res.json(usuarios);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al obtener usuarios" });
    }
};