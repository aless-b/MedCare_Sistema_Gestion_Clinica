import mongoose from "mongoose";

const connectDB = async () => {
  try {
    // 📍 URL de conexión local (ajústala si usas otro puerto o nombre de BD)
    const uri = "mongodb://127.0.0.1:27017/medcare_db";

    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("✅ Conectado a MongoDB (Compass / Local)");
  } catch (error) {
    console.error("❌ Error al conectar con MongoDB:", error.message);
    process.exit(1);
  }
};

export default connectDB;
