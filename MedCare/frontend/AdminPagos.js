document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'http://localhost:3000/api/cobros';
    const tbody = document.getElementById('tabla-cobros-body');

    // 1. VERIFICAR SESIÓN
    const token = localStorage.getItem('token');
    if (!token) {
        alert("Debes iniciar sesión para ver esta página.");
        window.location.href = 'login.html';
        return;
    }

    // 2. REFERENCIAS AL MODAL Y UI
    const modalPago = document.getElementById('modal-pago');
    const modalMontoDisplay = document.getElementById('modal-monto-display');
    const btnCancelar = document.getElementById('btn-cancelar-pago');
    const btnConfirmar = document.getElementById('btn-confirmar-pago');

    // Variables temporales
    let cobroIdActual = null;
    // VARIABLE GLOBAL PARA ALMACENAR LOS DATOS ACTUALES
    let datosParaReporte = [];

    // --- LÓGICA DEL MODAL ---
    window.abrirModalCobro = (id, monto) => {
        cobroIdActual = id;
        if (!modalPago) return;
        if (modalMontoDisplay) modalMontoDisplay.textContent = `$${monto}.00`;
        modalPago.classList.remove('hidden');
        modalPago.style.display = 'flex'; 
    };

    window.cancelarCobro = async (id) => {
        if (!confirm("¿Estás seguro de que deseas CANCELAR este cobro?")) return;

        try {
            const res = await fetch(`${API_URL}/${id}/cancelar`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                }
            });

            if (res.ok) {
                alert("🚫 Cobro cancelado correctamente.");
                recargarTablaActual();
            } else {
                const data = await res.json();
                alert(`Error: ${data.mensaje || 'No se pudo cancelar'}`);
            }
        } catch (error) {
            console.error(error);
            alert("Error de conexión al intentar cancelar.");
        }
    };

    const cerrarModal = () => {
        if (modalPago) {
            modalPago.style.display = 'none';
            modalPago.classList.add('hidden');
        }
        cobroIdActual = null;
        if (btnConfirmar) {
            btnConfirmar.disabled = false;
            btnConfirmar.textContent = "Confirmar";
        }
    };

    if (btnCancelar) btnCancelar.addEventListener('click', cerrarModal);
    if (modalPago) {
        window.addEventListener('click', (e) => {
            if (e.target === modalPago) cerrarModal();
        });
    }

    // 3. CONFIRMAR PAGO
    if (btnConfirmar) {
        btnConfirmar.addEventListener('click', async () => {
            if (!cobroIdActual) return;

            btnConfirmar.disabled = true;
            btnConfirmar.textContent = "Procesando...";

            const selectMetodo = document.getElementById('modal-metodo');
            const metodoSeleccionado = selectMetodo ? selectMetodo.value : 'Efectivo';

            try {
                const res = await fetch(`${API_URL}/${cobroIdActual}/pagar`, {
                    method: 'PUT',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` 
                    },
                    body: JSON.stringify({ metodo_pago: metodoSeleccionado })
                });

                if (res.ok) {
                    alert("✅ Pago registrado correctamente.");
                    cerrarModal();
                    recargarTablaActual();
                } else {
                    const data = await res.json();
                    alert(`Error: ${data.mensaje || 'No se pudo registrar el pago'}`);
                    btnConfirmar.disabled = false;
                    btnConfirmar.textContent = "Confirmar";
                }
            } catch (error) {
                console.error(error);
                alert("Error de conexión al servidor.");
                btnConfirmar.disabled = false;
                btnConfirmar.textContent = "Confirmar";
            }
        });
    }

    // --- LÓGICA DE CARGA Y FILTROS ---

    const recargarTablaActual = () => {
        const tabActiva = document.querySelector('.tab-btn.active');
        let filtro = 'Pendiente';
        if (tabActiva) {
            if (tabActiva.textContent.includes('Pagado')) filtro = 'Pagado';
            else if (tabActiva.textContent.includes('Cancelado')) filtro = 'Cancelado';
        }
        cargarCobros(filtro);
    };

    window.aplicarFiltroFechas = () => {
        console.log("Aplicando filtro de fechas..."); // Debug
        recargarTablaActual();
    };

    window.limpiarFiltroFechas = () => {
        const i1 = document.getElementById('fecha-inicio');
        const i2 = document.getElementById('fecha-fin');
        if(i1) i1.value = '';
        if(i2) i2.value = '';
        recargarTablaActual();
    };

    // FUNCIÓN PRINCIPAL DE CARGA
    window.cargarCobros = async (estadoFiltro = 'Pendiente') => {
        try {
            // 1. FEEDBACK VISUAL INMEDIATO (Para que sepas que el botón funcionó)
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 2rem; color: var(--clinic-primary);">
                        <div style="display:inline-block; animation: spin 1s linear infinite;">⏳</div> 
                        Buscando registros...
                    </td>
                </tr>`;

            // 2. LEER VALORES DEL DOM AL MOMENTO (Más seguro)
            const inputInicio = document.getElementById('fecha-inicio');
            const inputFin = document.getElementById('fecha-fin');
            const fInicio = inputInicio ? inputInicio.value : '';
            const fFin = inputFin ? inputFin.value : '';

            // 3. CONSTRUIR URL CON TIMESTAMP (Evita caché del navegador)
            const timestamp = Date.now(); 
            
            let paramsTabla = `?estado=${estadoFiltro}&_t=${timestamp}`;
            if (fInicio) paramsTabla += `&fechaInicio=${fInicio}`;
            if (fFin) paramsTabla += `&fechaFin=${fFin}`;

            let paramsTotal = `?estado=Pagado&_t=${timestamp}`;
            if (fInicio) paramsTotal += `&fechaInicio=${fInicio}`;
            if (fFin) paramsTotal += `&fechaFin=${fFin}`;

            console.log("Consultando:", paramsTabla); // Debug en consola

            // 4. PETICIONES PARALELAS
            const [resTabla, resTotal] = await Promise.all([
                fetch(`${API_URL}${paramsTabla}`, {
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${API_URL}${paramsTotal}`, {
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (resTabla.status === 401 || resTotal.status === 401) {
                alert("Sesión expirada"); window.location.href = 'login.html'; return;
            }

            const cobrosTabla = await resTabla.json();
            const cobrosPagados = await resTotal.json();

            calcularYMostrarTotal(cobrosPagados);

            tbody.innerHTML = '';

            if (cobrosTabla.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: #64748b;">No se encontraron registros.</td></tr>`;
                return;
            }

            // 5. RENDERIZAR TABLA
            cobrosTabla.forEach(cobro => {
                const tr = document.createElement('tr');
                
                let fechaTexto = 'Sin fecha';
                const rawDate = cobro.fecha_servicio; 
                if (rawDate) {
                    const fechaObj = new Date(rawDate);
                    fechaTexto = new Date(fechaObj.getUTCFullYear(), fechaObj.getUTCMonth(), fechaObj.getUTCDate())
                        .toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });
                }

                const pacienteNombre = cobro.paciente ? cobro.paciente.nombre_completo : '<span style="color:red; font-style:italic;">Paciente eliminado</span>';

                let botones = '';
                
                if (cobro.estado === 'Pendiente') {
                    const montoSeguro = cobro.monto || 0;
                    botones = `
                        <div style="display: flex; gap: 0.5rem;">
                            <button type="button" 
                                    onclick="abrirModalCobro('${cobro._id}', ${montoSeguro})" 
                                    class="button button-small" 
                                    style="background-color:#10B981; color:white; border:none; padding: 5px 12px; border-radius: 6px; cursor: pointer; font-weight: 600;">
                                Cobrar
                            </button>
                            <button type="button" 
                                    onclick="cancelarCobro('${cobro._id}')" 
                                    class="action-icon delete" 
                                    title="Cancelar Cobro"
                                    style="border: 1px solid #fee2e2; background: #fff1f2; border-radius: 6px; padding: 4px 8px; cursor: pointer; color: #ef4444; display: flex; align-items: center; justify-content: center;">
                                🚫
                            </button>
                        </div>
                    `;
                } else if (cobro.estado === 'Cancelado') {
                    botones = `<span style="color:#ef4444; font-weight:bold; font-size:0.85rem;">Cancelado</span>`;
                } else {
                    botones = `<span style="color:#059669; font-weight:bold;">${cobro.metodo_pago || 'Pagado'}</span>`;
                }

                let badgeColor = '#FEF3C7';
                let badgeText = '#D97706';
                if (cobro.estado === 'Pagado') { badgeColor = '#D1FAE5'; badgeText = '#047857'; }
                else if (cobro.estado === 'Cancelado') { badgeColor = '#FEE2E2'; badgeText = '#991B1B'; }

                tr.innerHTML = `
                    <td>${pacienteNombre}</td>
                    <td>${cobro.concepto_servicio}</td>
                    <td>${fechaTexto}</td>
                    <td style="font-weight:bold;">$${cobro.monto}.00</td>
                    <td>
                        <span style="padding:4px 8px; border-radius:10px; background:${badgeColor}; color:${badgeText}; font-size:0.85rem; font-weight:600;">
                            ${cobro.estado}
                        </span>
                    </td>
                    <td class="action-buttons">${botones}</td>
                `;
                tbody.appendChild(tr);
            });

        } catch (error) {
            console.error(error);
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:red;">Error de conexión. Intente de nuevo.</td></tr>`;
        }
    };

    function calcularYMostrarTotal(listaPagados) {
        const total = listaPagados.reduce((acumulado, cobro) => {
            return acumulado + (parseFloat(cobro.monto) || 0);
        }, 0);

        const totalEl = document.getElementById('total-monto');
        if (totalEl) {
            totalEl.textContent = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(total);
        }
    }

    // --- FUNCIÓN NUEVA: DESCARGAR EXCEL ---
    window.descargarExcel = () => {
        if (datosParaReporte.length === 0) {
            alert("No hay datos en la tabla para descargar.");
            return;
        }

        // 1. Formatear los datos para que se vean bonitos en Excel
        const datosFormateados = datosParaReporte.map(cobro => {
            // Manejo seguro de fechas
            let fechaFmt = 'Sin fecha';
            if (cobro.fecha_servicio) {
                const f = new Date(cobro.fecha_servicio);
                fechaFmt = f.toLocaleDateString('es-MX'); // Solo fecha
            }

            return {
                "Paciente": cobro.paciente ? cobro.paciente.nombre_completo : 'Eliminado',
                "Servicio": cobro.concepto_servicio,
                "Fecha": fechaFmt,
                "Monto": cobro.monto,
                "Estado": cobro.estado,
                "Método Pago": cobro.metodo_pago || 'N/A'
            };
        });

        // 2. Crear hoja de cálculo
        const worksheet = XLSX.utils.json_to_sheet(datosFormateados);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte Cobros");

        // 3. Generar nombre de archivo con fecha
        const fechaHoy = new Date().toISOString().split('T')[0];
        XLSX.writeFile(workbook, `Reporte_Ingresos_${fechaHoy}.xlsx`);
    };

    // Inicializar
    cargarCobros('Pendiente');
});