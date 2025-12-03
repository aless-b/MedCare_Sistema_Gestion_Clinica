document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificar Sesión
    const token = localStorage.getItem('token');
    if (!token) {
        alert("Debes iniciar sesión para ver esta página.");
        window.location.href = 'login.html';
        return;
    }
    
    const tbody = document.getElementById('tabla-citas-body');
    const conteoSpan = document.getElementById('conteo-citas');
    const buscador = document.getElementById('buscador'); 
    
    const API_URL = 'http://localhost:3000/api/citas';

    // --- FUNCIÓN: CARGAR CITAS ---
    async function cargarCitas() {
        try {
            const response = await fetch(API_URL, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!response.ok) throw new Error('Error al conectar con la API');
            
            const citas = await response.json();

            // Limpiamos la tabla
            tbody.innerHTML = '';
            
            if (citas.length === 0) {
                conteoSpan.textContent = "No hay citas registradas.";
                tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem; color: #64748B;">No hay citas registradas aún.</td></tr>`;
                return;
            }

            conteoSpan.textContent = `Mostrando ${citas.length} citas`;

            citas.forEach(cita => {
                const tr = document.createElement('tr');

                // 1. Formatear la Fecha
                const fechaObj = new Date(cita.fecha);
                const fechaFormateada = new Date(fechaObj.getUTCFullYear(), fechaObj.getUTCMonth(), fechaObj.getUTCDate())
                    .toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

                // 2. Definir la clase CSS para el estado (Badge)
                let claseEstado = 'status-agendada'; // Valor por defecto
                
                if (cita.estado === 'cancelada') {
                    claseEstado = 'status-cancelada';
                } else if (cita.estado === 'completada') {
                    claseEstado = 'status-completada';
                } else if (cita.estado === 'agendada') {
                    claseEstado = 'status-agendada';
                }

                // 3. Obtener nombres (Manejando posibles nulos)
                const nombrePaciente = cita.paciente ? cita.paciente.nombre_completo : '<span style="color:#EF4444; font-style: italic;">(Paciente eliminado)</span>';
                const nombreDoctor = cita.doctor ? cita.doctor.nombre_completo : '<span style="color:#EF4444; font-style: italic;">(Doctor eliminado)</span>';

                // 4. Construir la fila HTML usando las nuevas clases CSS
                tr.innerHTML = `
                    <td>${fechaFormateada}</td>
                    <td>${cita.hora}</td>
                    <td style="font-weight: 600;">${nombrePaciente}</td>
                    <td>${nombreDoctor}</td>
                    <td>
                        <span class="status-badge ${claseEstado}">
                            ${cita.estado}
                        </span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <a href="CitasMedicas.html?id=${cita._id}" class="action-icon view" title="Editar">
                                &#9998; </a>
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });

        } catch (error) {
            console.error("Error:", error);
            conteoSpan.textContent = "Error de conexión con el servidor.";
        }
    }

    // --- INICIAR ---
    cargarCitas();
});