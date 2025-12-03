document.addEventListener('DOMContentLoaded', async () => {
    // 1. VERIFICAR SESIÓN
    const token = localStorage.getItem('token');
    if (!token) {
        await Swal.fire({
            icon: 'warning',
            title: 'Acceso Denegado',
            text: 'Debes iniciar sesión para ver esta página.',
            confirmButtonColor: '#0284c7',
            allowOutsideClick: false,
            allowEscapeKey: false
        });
        window.location.href = 'login.html';
        return;
    }
    
    const API_URL = 'http://localhost:3000/api';
    const form = document.getElementById('emergenciaForm');
    const doctorSelect = document.getElementById('doctorSelect');
    const pacienteSelect = document.getElementById('pacienteSelect');
    
    // 1. Cargar Doctores y Pacientes al iniciar
    async function cargarListas() {
        try {
            // Doctores
            const resDoc = await fetch(`${API_URL}/doctores`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const doctores = await resDoc.json();
            
            doctorSelect.innerHTML = '<option value="">- Seleccione Doctor -</option>';
            doctores.forEach(d => {
                doctorSelect.innerHTML += `<option value="${d._id}">${d.nombre_completo}</option>`;
            });

            // Pacientes
            const resPac = await fetch(`${API_URL}/pacientes`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const pacientes = await resPac.json();
            
            pacienteSelect.innerHTML = '<option value="">- Seleccione Paciente -</option>';
            pacientes.forEach(p => {
                pacienteSelect.innerHTML += `<option value="${p._id}">${p.nombre_completo} (CURP: ${p.curp || 'N/A'})</option>`;
            });

        } catch (error) {
            console.error("Error cargando listas", error);
            Swal.fire({
                icon: 'error',
                title: 'Error de carga',
                text: 'No se pudieron cargar las listas de pacientes o doctores.'
            });
        }
    }
    await cargarListas();

    // 2. Manejar Envío
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const modo = form.dataset.mode; // 'existente' o 'nuevo'
        const btn = document.getElementById('btnSubmit');
        btn.disabled = true;
        btn.textContent = "Registrando...";

        // Datos comunes
        const datosBase = {
            idDoctor: doctorSelect.value,
            motivo: document.getElementById('motivo').value,
            signos: {
                presion: document.getElementById('presion').value,
                temperatura: document.getElementById('temp').value,
                pulso: document.getElementById('pulso').value,
                oxigenacion: document.getElementById('oxi').value
            }
        };

        // Validar doctor seleccionado (común para ambos)
        if (!datosBase.idDoctor) {
            Swal.fire({ icon: 'warning', title: 'Falta información', text: 'Debe seleccionar un doctor de guardia.' });
            btn.disabled = false;
            btn.textContent = "🚨 Registrar Ingreso";
            return;
        }

        let urlEndpoint = "";
        let bodyPayload = {};

        if (modo === 'existente') {
            if(!pacienteSelect.value) {
                Swal.fire({ icon: 'warning', title: 'Falta información', text: 'Seleccione un paciente de la lista.' });
                btn.disabled = false; 
                btn.textContent = "🚨 Registrar Ingreso";
                return;
            }
            urlEndpoint = `${API_URL}/emergencias/existente`;
            bodyPayload = {
                ...datosBase,
                idPaciente: pacienteSelect.value
            };
        } else {
            // Modo Nuevo
            const nombreNuevo = document.getElementById('nombre_nuevo').value;
            if(!nombreNuevo) {
                Swal.fire({ icon: 'warning', title: 'Falta información', text: 'El nombre del paciente es obligatorio.' });
                btn.disabled = false; 
                btn.textContent = "🚨 Registrar Ingreso";
                return;
            }
            urlEndpoint = `${API_URL}/emergencias/nuevo`;
            bodyPayload = {
                ...datosBase,
                nombre: nombreNuevo,
                fecha_nacimiento: document.getElementById('fecha_nac_nuevo').value || new Date(),
                genero: document.getElementById('genero_nuevo').value
            };
        }

        try {
            const res = await fetch(urlEndpoint, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(bodyPayload)
            });

            const result = await res.json();

            if(res.ok) {
                Swal.fire({
                    icon: 'success',
                    title: 'Ingreso Registrado',
                    text: 'El paciente ha sido ingresado a urgencias correctamente.',
                    confirmButtonColor: '#0284c7'
                }).then(() => {
                    // Redirigir al inicio o recargar la página
                    window.location.href = "index.html"; 
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: result.mensaje || 'Hubo un error al registrar el ingreso.'
                });
            }
        } catch (error) {
            console.error(error);
            Swal.fire({
                icon: 'error',
                title: 'Error de conexión',
                text: 'No se pudo conectar con el servidor.'
            });
        } finally {
            btn.disabled = false;
            btn.textContent = "🚨 Registrar Ingreso";
        }
    });
});