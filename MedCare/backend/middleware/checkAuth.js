import jwt from "jsonwebtoken";
// import Usuario from "../models/User.js"; // Descomenta si necesitas verificar el usuario en BD

const checkAuth = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        try {
            // 1. Quitar la palabra "Bearer " para obtener solo el código
            token = req.headers.authorization.split(" ")[1];

            // 2. Verificar el token con tu palabra secreta
            const decoded = jwt.verify(token, "medcare_secreto_super_seguro_123");

            // 3. Guardar los datos del usuario en la petición
            req.usuario = decoded;

            return next(); // ¡Pase usted!

        } catch (error) {
            return res.status(404).json({ msg: "Hubo un error con el token" });
        }
    }

    if (!token) {
        const error = new Error("Token no válido o inexistente");
        return res.status(401).json({ msg: error.message });
    }

    next();
};

export default checkAuth;