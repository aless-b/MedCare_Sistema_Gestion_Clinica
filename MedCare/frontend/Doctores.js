document.addEventListener('DOMContentLoaded', async () => {
    // 1. VERIFICAR SESIÓN
    const token = localStorage.getItem('token');
    if (!token) {
        await Swal.fire({
            icon: 'warning',
            title: 'Acceso Denegado',
            text: 'Debes iniciar sesión para ver esta página.',
            confirmButtonColor: '#0284c7'
        });
        window.location.href = 'login.html';
        return;
    }

    // --- REFERENCIAS AL DOM ---
    const doctorForm = document.getElementById('doctorForm');
    const submitButton = document.getElementById('submitButton');
    const pageTitle = document.querySelector('.welcome-card h2'); 
    
    // Referencias para días de atención
    const checkboxes = document.querySelectorAll('.day-option input[type="checkbox"]');
    const inputDiasOculto = document.getElementById('horario_dias');

    // DETECTAR ID EN LA URL (MODO EDICIÓN)
    const urlParams = new URLSearchParams(window.location.search);
    const idDoctor = urlParams.get('id');

    // --- 2. LÓGICA DE DÍAS (ACTUALIZAR INPUT OCULTO) ---
    function actualizarDias() {
        const seleccionados = [];
        checkboxes.forEach(cb => {
            if (cb.checked) {
                seleccionados.push(cb.value);
            }
        });
        if (inputDiasOculto) {
            inputDiasOculto.value = seleccionados.join(', ');
        }
    }

    checkboxes.forEach(cb => {
        cb.addEventListener('change', actualizarDias);
    });

    // --- 3. CARGAR DATOS SI ESTAMOS EDITANDO ---
    if (idDoctor) {
        if(pageTitle) pageTitle.textContent = "Editar Doctor";
        if(submitButton) submitButton.textContent = "Actualizar Doctor";

        try {
            const response = await fetch(`http://localhost:3000/api/doctores/${idDoctor}`, {
                headers: { 
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();

                document.getElementById('nombre_completo').value = data.nombre_completo;
                document.getElementById('especialidad').value = data.especialidad;
                document.getElementById('cedula').value = data.cedula;
                document.getElementById('telefono').value = data.telefono;
                document.getElementById('email').value = data.email;
                document.getElementById('consultorio').value = data.consultorio || '';
                document.getElementById('horario_inicio').value = data.horario_inicio;
                document.getElementById('horario_fin').value = data.horario_fin;

                if (data.horario_dias) {
                    const diasGuardados = data.horario_dias.split(',').map(d => d.trim());
                    checkboxes.forEach(cb => {
                        if (diasGuardados.includes(cb.value)) {
                            cb.checked = true;
                        }
                    });
                    actualizarDias();
                }

            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'No se pudieron cargar los datos del doctor.'
                });
            }
        } catch (error) {
            console.error("Error de conexión:", error);
        }
    }

    // --- 4. ENVÍO DEL FORMULARIO (CREAR O ACTUALIZAR) ---
    if (doctorForm) {
        doctorForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (inputDiasOculto && inputDiasOculto.value === "") {
                Swal.fire({
                    icon: 'warning',
                    title: 'Faltan datos',
                    text: 'Por favor selecciona al menos un día de atención.',
                    confirmButtonColor: '#F59E0B'
                });
                return;
            }

            submitButton.disabled = true;
            submitButton.textContent = idDoctor ? 'Actualizando...' : 'Registrando...';
            
            const formData = new FormData(doctorForm);
            const doctorData = Object.fromEntries(formData.entries());

            try {
                let url = 'http://localhost:3000/api/doctores';
                let method = 'POST';

                if (idDoctor) {
                    url += `/${idDoctor}`;
                    method = 'PUT';
                }

                const response = await fetch(url, {
                    method: method,
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(doctorData)
                });

                // Intentamos parsear la respuesta
                const result = await response.json();

                if (response.ok) {
                    const accion = idDoctor ? 'actualizado' : 'registrado';
                    
                    // --- CORRECCIÓN AQUÍ ---
                    // Eliminamos la referencia a result.doctor.nombre_completo que causaba el error
                    // si la estructura no era exacta. Usamos un mensaje genérico seguro.
                    
                    Swal.fire({
                        title: `Doctor ${accion} exitosamente`,
                        text: 'La información ha sido guardada en el sistema.',
                        icon: "success",
                        draggable: true,
                        confirmButtonText: "Aceptar",
                        confirmButtonColor: "#0284c7"
                    }).then((resultAlert) => { // Cambié nombre de variable para evitar conflictos
                        if (resultAlert.isConfirmed || resultAlert.isDismissed) {
                            // Si estamos editando, nos quedamos o vamos al listado.
                            // Si estamos registrando, limpiamos.
                            if (idDoctor) {
                                window.location.href = 'consulta_doctores.html'; // O consulta_doctores.html si tienes una lista
                            } else {
                                // Limpiar formulario para nuevo registro
                                doctorForm.reset();
                                checkboxes.forEach(cb => cb.checked = false);
                                inputDiasOculto.value = "";
                                submitButton.disabled = false;
                                submitButton.textContent = 'Registrar Doctor';
                            }
                        }
                    });
                    
                } else {
                    // Error del servidor (ej. 400, 500)
                    throw new Error(result.mensaje || 'Error desconocido del servidor');
                }
            } catch (error) {
                console.error("Error capturado:", error);
                
                // Solo mostramos alerta de error si NO fue un éxito mal interpretado
                Swal.fire({
                    icon: 'error',
                    title: 'Hubo un problema',
                    text: error.message || 'No se pudo conectar con el servidor.'
                });
                
                submitButton.disabled = false;
                submitButton.textContent = idDoctor ? 'Actualizar Doctor' : 'Registrar Doctor';
            }
        });
    }
});