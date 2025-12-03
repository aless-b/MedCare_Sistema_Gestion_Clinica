document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificar Sesión
    const token = localStorage.getItem('token');
    const rolUsuario = localStorage.getItem('userRole');

    if (!token) {
        alert("Debes iniciar sesión para ver esta página.");
        window.location.href = 'login.html';
        return;
    }
    
    const tbody = document.getElementById('tabla-pacientes-body');
    const conteoSpan = document.getElementById('conteo-pacientes');
    const modalPaciente = document.getElementById('modal-ver-paciente');
    
    const API_URL = 'http://localhost:3000/api/pacientes';

    // --- FUNCIÓN CARGAR PACIENTES ---
    async function cargarPacientes() {
        try {
            const response = await fetch(API_URL, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.status === 401) {
                alert('Tu sesión ha expirado');
                window.location.href = 'login.html';
                return;
            }
            if (!response.ok) throw new Error('Error al conectar a la API');
            
            const pacientes = await response.json();
            renderizarTabla(pacientes);

        } catch (error) {
            console.error('Error:', error);
            conteoSpan.textContent = 'Error de conexión';
        }
    }

    function renderizarTabla(pacientes) {
        tbody.innerHTML = ''; // Limpiar tabla

        if (pacientes.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem;">No hay pacientes registrados.</td></tr>`;
            return;
        }

        pacientes.forEach(paciente => {
            const tr = document.createElement('tr');

            // Formatear fecha para la tabla con fecha correcta de la base de datos
            const fechaNac = paciente.fecha_nacimiento 
                ? new Date(paciente.fecha_nacimiento).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
                : 'N/A';
            
            // --- LÓGICA DE PERMISOS: DEFINIR QUÉ BOTONES SE MUESTRAN ---
            
            // 1. Botón Eliminar (Solo Admin y Doctor)
            let btnEliminar = '';
            if (rolUsuario !== 'recepcionista') {
                btnEliminar = `
                    <button class="action-icon delete" onclick="eliminarPaciente('${paciente._id}')" title="Eliminar">
                        &#128465;
                    </button>
                `;
            }

            // 2. Botón Expediente (Solo Admin y Doctor)
            // Nota: El Admin puede verlo, pero ya bloqueamos la edición en VerExpediente.js.
            // Para que la recepcionista TAMPOCO vea el botón, se usa esta condición:
            let btnExpediente = '';
            if (rolUsuario !== 'recepcionista') {
                btnExpediente = `
                    <a href="VerExpediente.html?idPaciente=${paciente._id}" class="button button-primary" style="padding: 0.25rem 0.5rem; font-size: 0.75rem; text-decoration: none; display: flex; align-items: center;">
                        📄 Exp
                    </a>
                `;
            }

            tr.innerHTML = `
                <td>
                    <div style="font-weight: 600;">${paciente.nombre_completo}</div>
                    <div style="font-size: 0.75rem; color: #64748b;">CURP: ${paciente.curp || 'N/A'}</div>
                </td>
                <td>${paciente.telefono || '-'}</td>
                <td>${paciente.email || '-'}</td>
                <td>${fechaNac}</td>
                <td><span style="text-transform: capitalize;">${paciente.genero || '-'}</span></td>
                <td class="action-buttons" style="display: flex; gap: 5px;">
                    
                    <button class="action-icon view" onclick="verPaciente('${paciente._id}')" title="Ver Detalles" style="border:none; background:none; cursor:pointer; font-size: 1.2rem;">
                        &#128065; 
                    </button>

                    <a href="Pacientes.html?id=${paciente._id}" class="action-icon" title="Editar" style="text-decoration:none; font-size: 1.2rem;">
                        &#9998; 
                    </a>
                    
                    ${btnEliminar}
                    ${btnExpediente}
                </td>
            `;
            tbody.appendChild(tr);
        });

        conteoSpan.textContent = `Mostrando ${pacientes.length} pacientes`;
    }

    // --- FUNCIÓN GLOBAL: VER PACIENTE (MODAL) ---
    window.verPaciente = async (id) => {
        try {
            const res = await fetch(`${API_URL}/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if(res.ok) {
                const p = await res.json();
                
                // Llenar campos del modal
                document.getElementById('view-paciente-nombre').textContent = p.nombre_completo;
                document.getElementById('view-paciente-edad').textContent = `${p.edad || 0} Años`;
                document.getElementById('view-paciente-genero').textContent = p.genero || '-';
                document.getElementById('view-paciente-curp').textContent = p.curp || 'No registrado';
                document.getElementById('view-paciente-telefono').textContent = p.telefono || '-';
                document.getElementById('view-paciente-email').textContent = p.email || '-';
                document.getElementById('view-paciente-direccion').textContent = p.direccion || 'Sin dirección';
                
                // Datos médicos
                document.getElementById('view-paciente-sangre').textContent = p.tipo_sangre || '?';
                document.getElementById('view-paciente-alergias').textContent = p.alergias || 'Ninguna conocida';
                document.getElementById('view-paciente-padecimiento').textContent = p.padecimiento || 'Ninguno';

                // Fecha nacimiento formato largo
                if(p.fecha_nacimiento) {
                    const f = new Date(p.fecha_nacimiento);
                    document.getElementById('view-paciente-fecha').textContent = f.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                } else {
                    document.getElementById('view-paciente-fecha').textContent = 'N/A';
                }

                // Mostrar Modal
                if(modalPaciente) {
                    modalPaciente.style.display = 'flex';
                    modalPaciente.classList.remove('hidden');
                }
            }
        } catch(e) {
            console.error(e);
            alert("No se pudo cargar la información del paciente.");
        }
    };

    // --- FUNCIÓN GLOBAL: CERRAR MODAL ---
    window.cerrarModalPaciente = () => {
        if(modalPaciente) {
            modalPaciente.style.display = 'none';
            modalPaciente.classList.add('hidden');
        }
    };

    // Cerrar clic fuera
    window.onclick = (e) => {
        if (e.target === modalPaciente) cerrarModalPaciente();
    };

    // --- FUNCIÓN GLOBAL: ELIMINAR ---
    window.eliminarPaciente = async (id) => {
        if (!confirm('¿Estás seguro de eliminar este registro? Se borrará su historial.')) return;

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                alert('Paciente eliminado');
                cargarPacientes(); // Recargar la tabla
            } else {
                alert('Error al eliminar');
            }
        } catch (error) {
            console.error(error);
            alert('Error de servidor');
        }
    };

    // Iniciar carga
    cargarPacientes();
});