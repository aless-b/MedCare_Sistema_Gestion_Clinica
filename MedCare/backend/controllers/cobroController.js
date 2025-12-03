import Cobro from "../models/Cobro.js";

// OBTENER LISTA DE COBROS
export const obtenerCobros = async (req, res) => {
    try {
        const { estado, fechaInicio, fechaFin } = req.query;
        let filtro = {};
        
        // 1. Filtro por Estado
        if (estado) {
            filtro.estado = estado;
        }

        // 2. Filtro por Rango de Fechas
        if (fechaInicio || fechaFin) {
            // Usamos 'fecha_pago' si buscamos pagados, o 'fecha_servicio' para pendientes
            // Nota: Si usas 'createdAt' en tu modelo en vez de 'fecha_servicio', cámbialo aquí.
            const campoFecha = estado === 'Pagado' ? 'fecha_pago' : 'fecha_servicio';
            
            filtro[campoFecha] = {};

            if (fechaInicio) {
                // El inicio suele funcionar bien (00:00 UTC es la tarde del día anterior en local)
                filtro[campoFecha].$gte = new Date(fechaInicio);
            }
            
            if (fechaFin) {
                const fin = new Date(fechaFin);
                
                // === CORRECCIÓN DE ZONA HORARIA ===
                // MongoDB guarda en UTC. Un cobro hecho el día 2 a las 10pm en tu país,
                // para la base de datos es el día 3 a las 4am.
                // Si filtramos estrictamente hasta el día 2, ese cobro desaparece.
                // SOLUCIÓN: Sumamos 1 día extra al filtro "Hasta" para cubrir ese desfase.
                fin.setDate(fin.getDate() + 1);
                
                // Aseguramos el final absoluto de ese día extendido
                fin.setHours(23, 59, 59, 999);
                
                filtro[campoFecha].$lte = fin; 
            }
        }

        const cobros = await Cobro.find(filtro)
            .populate('paciente', 'nombre_completo') 
            .sort({ fecha_servicio: -1 }); // Más recientes primero

        res.json(cobros);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al obtener cobros" });
    }
};

// REGISTRAR PAGO
export const procesarPago = async (req, res) => {
    try {
        const { id } = req.params;
        const { metodo_pago } = req.body; 

        const cobroActualizado = await Cobro.findByIdAndUpdate(
            id,
            {
                estado: "Pagado",
                metodo_pago: metodo_pago,
                fecha_pago: new Date()
            },
            { new: true }
        );

        if (!cobroActualizado) return res.status(404).json({ message: "Cobro no encontrado" });

        res.json({ message: "Pago registrado exitosamente", cobro: cobroActualizado });

    } catch (error) {
        res.status(500).json({ message: "Error al procesar pago", error });
    }
};

// CANCELAR COBRO
export const cancelarCobro = async (req, res) => {
    try {
        const { id } = req.params;
        const cobro = await Cobro.findById(id);

        if (!cobro) return res.status(404).json({ mensaje: "Cobro no encontrado" });

        if (cobro.estado !== 'Pendiente') {
            return res.status(400).json({ mensaje: "Solo se pueden cancelar cuentas pendientes." });
        }

        cobro.estado = "Cancelado";
        await cobro.save();

        res.json({ mensaje: "Cobro cancelado correctamente", cobro });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: "Error al cancelar cobro" });
    }
};

// --- NUEVA FUNCIÓN: Obtener total de ingresos del mes actual ---
export const obtenerIngresosMensuales = async (req, res) => {
    try {
        const fechaActual = new Date();
        // Primer día del mes actual
        const inicioMes = new Date(fechaActual.getFullYear(), fechaActual.getMonth(), 1);
        // Último día del mes actual (se calcula yendo al día 0 del siguiente mes)
        const finMes = new Date(fechaActual.getFullYear(), fechaActual.getMonth() + 1, 0, 23, 59, 59);

        // Usamos aggregate de MongoDB para sumar rápido
        const resultado = await Cobro.aggregate([
            {
                $match: {
                    estado: 'Pagado',
                    fecha_pago: { $gte: inicioMes, $lte: finMes }
                }
            },
            {
                $group: {
                    _id: null,
                    totalIngresos: { $sum: "$monto" }
                }
            }
        ]);

        const total = resultado.length > 0 ? resultado[0].totalIngresos : 0;
        
        res.json({ total });
    } catch (error) {
        console.error("Error al calcular ingresos:", error);
        res.status(500).json({ mensaje: "Error al calcular ingresos" });
    }
};