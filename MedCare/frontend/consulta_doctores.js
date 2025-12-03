document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificar Sesión
    const token = localStorage.getItem('token');
    if (!token) {
        alert("Debes iniciar sesión para ver esta página.");
        window.location.href = 'login.html';
        return;
    }

    // Referencias DOM
    const tablaBody = document.getElementById('tabla-doctores-body') || document.getElementById('tabla-pacientes-body'); 
    const contador = document.getElementById('conteo-doctores') || document.getElementById('conteo-pacientes');
    const inputBusqueda = document.querySelector('.search-bar input');

    // Referencias Modal Ver
    const modalVer = document.getElementById('modal-ver-doctor');

    const API_URL = 'http://localhost:3000/api/doctores';
    let doctoresGlobal = []; 

    // --- CARGAR DOCTORES ---
    async function cargarDoctores() {
        try {
            const response = await fetch(API_URL, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const doctores = await response.json();
                doctoresGlobal = doctores; 
                renderizarTabla(doctores);
            }
        } catch (error) {
            console.error(error);
        }
    }

    // --- RENDERIZAR TABLA ---
    function renderizarTabla(listaDoctores) {
        tablaBody.innerHTML = ''; 

        if (contador) contador.textContent = `Mostrando ${listaDoctores.length} doctores`;

        if (listaDoctores.length === 0) {
            tablaBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem;">No hay doctores.</td></tr>`;
            return;
        }

        listaDoctores.forEach(doc => {
            const fila = document.createElement('tr');
            
            fila.innerHTML = `
                <td>
                    <div style="font-weight: 600;">${doc.nombre_completo}</div>
                    <div style="font-size: 0.75rem; color: #64748b;">${doc.cedula}</div>
                </td>
                <td><span class="role-badge" style="background:#e0f2fe; color:#0284c7; padding:2px 8px; border-radius:4px; font-size:0.85rem;">${doc.especialidad}</span></td>
                <td>${doc.telefono}</td>
                <td>${doc.email}</td>
                <td>${doc.consultorio || '-'}</td>
                <td class="action-buttons">
                    
                    <button class="action-icon view" onclick="verDoctor('${doc._id}')" title="Ver Detalle" style="border:none; background:none; cursor:pointer; font-size: 1.2rem;">
                        &#128065; </button>

                    <a href="Doctores.html?id=${doc._id}" class="action-icon" title="Editar" style="text-decoration:none; font-size: 1.2rem;">
                        &#9998; 
                    </a>

                    <button class="action-icon delete" onclick="eliminarDoctor('${doc._id}')" title="Eliminar">
                        &#128465;
                    </button>
                </td>
            `;
            tablaBody.appendChild(fila);
        });
    }

    // Buscador
    if (inputBusqueda) {
        inputBusqueda.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtrados = doctoresGlobal.filter(doc => 
                doc.nombre_completo.toLowerCase().includes(term) ||
                doc.especialidad.toLowerCase().includes(term) ||
                doc.cedula.includes(term)
            );
            renderizarTabla(filtrados);
        });
    }

    // --- FUNCIONES GLOBALES (Ver, Eliminar, Cerrar) ---

    // 1. ABRIR MODAL VER
    window.verDoctor = async (id) => {
        // Buscar el doctor en la lista global para no hacer otra petición (opcional, pero más rápido)
        // O hacer fetch si prefieres datos frescos:
        try {
            const res = await fetch(`${API_URL}/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if(res.ok) {
                const doc = await res.json();
                
                // Llenar datos en el HTML del modal
                document.getElementById('view-nombre').textContent = doc.nombre_completo;
                document.getElementById('view-especialidad').textContent = doc.especialidad;
                document.getElementById('view-cedula').textContent = doc.cedula;
                document.getElementById('view-consultorio').textContent = doc.consultorio || 'Sin asignar';
                document.getElementById('view-telefono').textContent = doc.telefono;
                document.getElementById('view-email').textContent = doc.email;
                
                // Formatear horario
                document.getElementById('view-dias').textContent = `Días: ${doc.horario_dias || 'No registrados'}`;
                
                let horas = 'No definido';
                if(doc.horario_inicio && doc.horario_fin) {
                    horas = `${doc.horario_inicio} - ${doc.horario_fin}`;
                }
                document.getElementById('view-horas').textContent = `Horario: ${horas}`;

                // Mostrar Modal
                if(modalVer) {
                    modalVer.style.display = 'flex'; // Usamos flex para centrar
                    modalVer.classList.remove('hidden');
                }
            }
        } catch(e) {
            console.error(e);
            alert("No se pudo cargar la información.");
        }
    };

    // 2. CERRAR MODAL
    window.cerrarModalVer = () => {
        if(modalVer) {
            modalVer.style.display = 'none';
            modalVer.classList.add('hidden');
        }
    };

    // Cerrar si se hace clic fuera del modal
    window.onclick = (event) => {
        if (event.target === modalVer) {
            cerrarModalVer();
        }
    };

    // 3. ELIMINAR
    window.eliminarDoctor = async (id) => {
        if(!confirm('¿Eliminar doctor?')) return;
        try {
            const res = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if(res.ok) {
                alert('Doctor eliminado');
                cargarDoctores();
            } else {
                alert('Error al eliminar');
            }
        } catch(e) { console.error(e); }
    };

    cargarDoctores();
});