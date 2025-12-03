document.addEventListener('DOMContentLoaded', async () => {
    // 1. Verificar Sesión
    const token = localStorage.getItem('token');
    
    // OBTENER EL NOMBRE Y ROL DEL USUARIO ACTUAL ---
    const nombreUsuarioActual = localStorage.getItem('userName') || 'Usuario';
    const rolUsuario = localStorage.getItem('userRole');
    
    if (!token) {
        alert("Debes iniciar sesión para ver esta página.");
        window.location.href = 'login.html';
        return;
    }
    
    // --- LÓGICA DE PERMISOS: OCULTAR "NUEVA NOTA" PARA ADMIN ---
    if (rolUsuario === 'admin') {
        // 1. Ocultar el botón de la pestaña "Nueva Nota"
        // Buscamos el botón por su atributo onclick
        const tabNueva = document.querySelector("button[onclick*='nueva-consulta']");
        if (tabNueva) {
            tabNueva.style.display = 'none';
            tabNueva.classList.remove('active');
        }

        // 2. Ocultar el contenido del formulario (que viene activo por defecto en el HTML)
        const contentNueva = document.getElementById('nueva-consulta');
        if (contentNueva) contentNueva.classList.remove('active');

        // 3. Activar y mostrar por defecto el "Historial"
        const tabHistorial = document.querySelector("button[onclick*='historial']");
        const contentHistorial = document.getElementById('historial');
        
        if (tabHistorial) tabHistorial.classList.add('active');
        if (contentHistorial) contentHistorial.classList.add('active');
    }
    // ------------------------------------------------------------

    const urlParams = new URLSearchParams(window.location.search);
    const idPaciente = urlParams.get('idPaciente');
    const API_URL = 'http://localhost:3000/api/expedientes';

    if (!idPaciente) {
        alert("Error: No se ha especificado un paciente.");
        window.location.href = 'consulta_pacientes.html';
        return;
    }

    // Referencias DOM
    const headerPaciente = document.getElementById('header-paciente');
    const listaHistorial = document.getElementById('lista-historial');
    const formConsulta = document.getElementById('form-consulta');

    // --- LÓGICA IMC ---
    const inputPeso = document.getElementById('peso');
    const inputTalla = document.getElementById('talla');
    const inputIMC = document.getElementById('imc');

    function calcularIMC() {
        const peso = parseFloat(inputPeso.value);
        const talla = parseFloat(inputTalla.value);

        if (peso > 0 && talla > 0) {
            const imc = peso / (talla * talla);
            inputIMC.value = imc.toFixed(2); 
        } else {
            inputIMC.value = '';
        }
    }

    inputPeso.addEventListener('input', calcularIMC);
    inputTalla.addEventListener('input', calcularIMC);


    // --- 1. CARGAR EXPEDIENTE ---
    async function cargarExpediente() {
        try {
            const res = await fetch(`${API_URL}/${idPaciente}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (!res.ok) throw new Error("No se pudo cargar el expediente");
            
            const expediente = await res.json();
            const p = expediente.paciente;

            headerPaciente.innerHTML = `
                <h2 style="font-size: 1.5rem; color: var(--clinic-text); margin-bottom: 0.5rem;">${p.nombre_completo}</h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; font-size: 0.9rem; color: var(--clinic-text-light);">
                    <div><strong style="color:var(--clinic-primary);">Edad:</strong> ${p.edad || 'N/A'} años</div>
                    <div><strong style="color:var(--clinic-primary);">Sexo:</strong> ${p.genero || 'N/A'}</div>
                    <div><strong style="color:var(--clinic-primary);">Sangre:</strong> ${p.tipo_sangre || 'N/A'}</div>
                    <div><strong style="color:var(--clinic-primary);">Alergias:</strong> ${expediente.antecedentes?.alergias || 'Ninguna'}</div>
                </div>
            `;

            renderizarHistorial(expediente.historial_clinico);

        } catch (error) {
            console.error(error);
            headerPaciente.innerHTML = `<p style="color:red;">Error al conectar con el servidor.</p>`;
        }
    }

    // --- 2. RENDERIZAR HISTORIAL ---
    function renderizarHistorial(historial) {
        listaHistorial.innerHTML = '';

        // Ordenar historial: Más reciente primero
        // (Opcional: Si el backend no lo hace, lo hacemos aquí)
        const historialOrdenado = historial.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        if (!historialOrdenado || historialOrdenado.length === 0) {
            listaHistorial.innerHTML = `
                <div style="text-align: center; padding: 2rem;">
                    <p style="color: var(--clinic-text-light);">No hay consultas previas registradas.</p>
                </div>
            `;
            return;
        }

        historialOrdenado.forEach(consulta => {
            const fecha = new Date(consulta.fecha).toLocaleDateString('es-MX', { 
                day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
            });

            const s = consulta.signos_vitales || {};

            // --- CAMBIO AQUÍ: Usar el nombre guardado o un genérico ---
            const doctorNombre = consulta.doctor || 'Doctor(a)';

            const card = document.createElement('div');
            card.className = 'historial-card';
            card.innerHTML = `
                <div class="historial-header">
                    <span style="font-weight: 700; color: var(--clinic-text);">📅 ${fecha}</span>
                    <span style="color: var(--clinic-text-light); font-size: 0.9rem;">${doctorNombre}</span>
                </div>

                <div style="display: grid; grid-template-columns: 1fr; gap: 0.75rem;">
                    <div>
                        <strong style="color: var(--clinic-text);">Motivo:</strong> ${consulta.motivo_consulta}
                    </div>
                    <div>
                        <strong style="color: var(--clinic-text);">Diagnóstico:</strong> 
                        <span style="background-color: #DCFCE7; color: #166534; padding: 2px 8px; border-radius: 4px; font-weight: 600; font-size: 0.9rem;">
                            ${consulta.diagnostico || 'Pendiente'}
                        </span>
                    </div>
                    
                    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 0.5rem 0;">
                        <span class="vitals-badge">TA: ${s.tension_arterial || '--'}</span>
                        <span class="vitals-badge">FC: ${s.pulso || '--'}</span>
                        <span class="vitals-badge">Temp: ${s.temperatura || '--'}°C</span>
                        <span class="vitals-badge">Peso: ${s.peso || '--'} kg</span>
                        <span class="vitals-badge">IMC: ${s.imc || '--'}</span>
                    </div>

                    <div>
                        <strong style="color: var(--clinic-text);">Tratamiento:</strong>
                        <p style="background-color: #F8FAFC; padding: 0.75rem; border-radius: 0.5rem; margin-top: 0.25rem; font-size: 0.9rem; border: 1px solid #E2E8F0;">
                            ${consulta.tratamiento || 'Sin indicaciones'}
                        </p>
                    </div>

                    ${consulta.nota_medica ? `
                    <div>
                        <strong style="color: var(--clinic-text);">Nota:</strong>
                        <span style="color: var(--clinic-text-light);">${consulta.nota_medica}</span>
                    </div>` : ''}
                </div>
            `;
            listaHistorial.appendChild(card);
        });
    }

    // --- 3. GUARDAR CONSULTA ---
    formConsulta.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Recopilar datos
        const data = {
            // --- CAMBIO AQUÍ: ENVIAR EL NOMBRE DEL DOCTOR ---
            doctor: nombreUsuarioActual, 
            
            motivo_consulta: document.getElementById('motivo').value,
            interrogatorio: document.getElementById('interrogatorio').value,
            hallazgos_fisicos: document.getElementById('hallazgos').value,
            diagnostico: document.getElementById('diagnostico').value,
            estudios_solicitados: document.getElementById('estudios').value,
            tratamiento: document.getElementById('tratamiento').value,
            nota_medica: document.getElementById('nota').value,
            signos_vitales: {
                tension_arterial: document.getElementById('ta').value,
                pulso: document.getElementById('pulso').value,
                temperatura: document.getElementById('temp').value,
                frecuencia_respiratoria: document.getElementById('fr').value,
                peso: document.getElementById('peso').value,
                talla: document.getElementById('talla').value,
                imc: document.getElementById('imc').value
            }
        };

        try {
            const res = await fetch(`${API_URL}/${idPaciente}/consulta`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });
            
            if (res.ok) {
                alert("✅ Nota agregada correctamente.");
                formConsulta.reset();
                inputIMC.value = '';
                
                // Recargar datos para ver la nueva nota con el nombre correcto
                cargarExpediente();
                document.querySelector("button[onclick=\"switchTab('historial')\"]").click();
            } else {
                alert("Error al guardar la nota.");
            }
        } catch (error) {
            console.error(error);
            alert("Error de servidor.");
        }
    });

    cargarExpediente();
});