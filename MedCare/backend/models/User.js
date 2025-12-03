import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    nombre_usuario: { type: String, required: true },
    correo: { 
        type: String, 
        required: true, 
        unique: true, 
        trim: true, 
        lowercase: true 
    },
    password: { type: String, required: true },
    rol: { 
        type: String, 
        required: true, 
        enum: ["admin", "doctor", "recepcionista"] 
    },
    activo: { type: Boolean, default: true },
    referencia_id: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" }
}, { 
    collection: "usuarios",
    timestamps: true 
});

export default mongoose.model("Usuario", UserSchema);