document.addEventListener('DOMContentLoaded', function() {
    // 1. Verificar Sesión
    const token = localStorage.getItem('token');
    // --- NUEVO: OBTENER ROL Y NOMBRE ---
    const rolUsuario = localStorage.getItem('userRole'); 
    const nombreUsuario = localStorage.getItem('userName');

    if (!token) {
        alert("Debes iniciar sesión para ver esta página.");
        window.location.href = 'login.html';
        return;
    }

    const calendarEl = document.getElementById('calendar');
    const doctorSelect = document.getElementById('filtro-doctor');
    const API_URL = 'http://localhost:3000/api'; 
    
    // --- REFERENCIAS AL MODAL ---
    const modal = document.getElementById('modal-cita');
    const btnCerrar = document.getElementById('btn-cerrar-modal');
    const btnIr = document.getElementById('btn-ir-cita');
    
    // Elementos de datos dentro del modal
    const mPaciente = document.getElementById('modal-paciente');
    const mFecha = document.getElementById('modal-fecha');
    const mDoctor = document.getElementById('modal-doctor');
    const mNotas = document.getElementById('modal-notas');
    const mEstado = document.getElementById('modal-estado');

    // Funciones para cerrar el modal
    const cerrarModal = () => {
        if(modal) {
            modal.classList.add('hidden'); 
            modal.style.display = ''; 
        }
    };

    if(btnCerrar) btnCerrar.addEventListener('click', cerrarModal);
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) cerrarModal();
    });

    // 1. Inicializar FullCalendar
    const calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
        },
        locale: 'es', 
        buttonText: { today: 'Hoy', month: 'Mes', week: 'Semana', day: 'Día' },
        
        eventClick: function(info) {
            info.jsEvent.preventDefault(); 
            const props = info.event.extendedProps;
            
            if(mPaciente) mPaciente.textContent = info.event.title;
            
            const fechaStr = info.event.start.toLocaleString('es-MX', { 
                weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute:'2-digit'
            });
            if(mFecha) mFecha.textContent = fechaStr;

            if(mDoctor) mDoctor.textContent = `${props.doctor} (Cons. ${props.consultorio || 'S/A'})`;
            if(mNotas) mNotas.textContent = props.description || 'Sin notas adicionales.';
            
            if(mEstado) {
                mEstado.textContent = props.estado ? props.estado.toUpperCase() : 'AGENDADA';
                mEstado.style.backgroundColor = info.event.backgroundColor;
                mEstado.style.color = 'white';
            }

            if(btnIr) {
                btnIr.onclick = () => {
                    window.location.href = `CitasMedicas.html?id=${props.idReal}`;
                };
            }

            if(modal) {
                modal.classList.remove('hidden'); 
                modal.style.display = 'flex';
            }
        }
    });

    calendar.render();

    // 2. LÓGICA DE PERMISOS: Cargar Doctores y Filtrar Citas
    async function inicializarDatos() {
        try {
            // A. Obtener lista de doctores
            const response = await fetch(`${API_URL}/doctores`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }); 
            const doctores = await response.json();
            
            // Llenar el select (por si es admin/recepcionista)
            doctores.forEach(doc => {
                const option = document.createElement('option');
                option.value = doc._id;
                option.textContent = `Dr. ${doc.nombre_completo}`;
                doctorSelect.appendChild(option);
            });

            // B. Aplicar restricción según Rol
            if (rolUsuario === 'doctor') {
                // 1. Ocultar el selector (El doctor no debe poder cambiarlo)
                if(doctorSelect) {
                    // Ocultamos el contenedor padre para que desaparezca todo el div del select
                    doctorSelect.parentElement.style.display = 'none';
                }

                // 2. Buscar el ID de ESTE doctor
                const miDoctor = doctores.find(d => d.nombre_completo.toLowerCase().trim() === nombreUsuario.toLowerCase().trim());

                if (miDoctor) {
                    // 3. Cargar SOLO las citas de este doctor
                    cargarCitas(miDoctor._id);
                } else {
                    console.warn("No se encontró perfil de doctor para este usuario.");
                    // Opcional: Cargar vacío o mostrar error
                }

            } else {
                // C. Si es Admin o Recepcionista: Cargar TODO por defecto
                cargarCitas(); 
            }

        } catch (error) {
            console.error("Error inicializando:", error);
        }
    }

    // 3. Cargar Eventos (Citas)
    async function cargarCitas(doctorId = '') {
        try {
            let url = `${API_URL}/citas/calendario`;
            if (doctorId) url += `?doctorId=${doctorId}`;

            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (response.status === 401) return;

            const citas = await response.json();
            calendar.removeAllEvents();

            const eventos = citas.map(cita => {
                let fechaBase = "";
                if (cita.fecha) fechaBase = cita.fecha.split('T')[0];
                const inicio = `${fechaBase}T${cita.hora}:00`;
                
                let color = '#0EA5E9'; 
                if(cita.estado === 'cancelada') color = '#EF4444'; 
                if(cita.estado === 'completada') color = '#10B981'; 

                const nombrePaciente = cita.paciente ? cita.paciente.nombre_completo : 'Desconocido';
                const nombreDoctor = cita.doctor ? cita.doctor.nombre_completo : 'Desconocido';

                return {
                    title: nombrePaciente,
                    start: inicio,
                    backgroundColor: color,
                    borderColor: color,
                    extendedProps: {
                        idReal: cita._id, 
                        doctor: nombreDoctor,
                        consultorio: cita.consultorio,
                        description: cita.notas,
                        estado: cita.estado
                    }
                };
            });

            calendar.addEventSource(eventos);

        } catch (error) {
            console.error("Error cargando citas:", error);
        }
    }

    // Evento del filtro (Solo útil para Admin/Recepcionista)
    doctorSelect.addEventListener('change', (e) => {
        cargarCitas(e.target.value);
    });

    // Iniciar todo el proceso
    inicializarDatos(); 
});