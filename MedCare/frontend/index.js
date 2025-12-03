document.addEventListener('DOMContentLoaded', () => {
    
    // 1. OBTENER DATOS DE SESIÓN
    const token = localStorage.getItem('token');
    const rol = localStorage.getItem('userRole'); 
    const nombreUsuario = localStorage.getItem('userName');

    // Referencias al DOM
    const loginBtn = document.getElementById('login-btn');
    const userMenuContainer = document.getElementById('user-menu-container');
    
    const displayName = document.getElementById('display-name');
    const displayRole = document.getElementById('display-role');
    const userAvatar = document.getElementById('user-avatar');
    const welcomeName = document.getElementById('welcome-name');
    const welcomeMsg = document.getElementById('welcome-message');

    // 2. VERIFICAR SESIÓN
    if (token && nombreUsuario) {
        if(loginBtn) loginBtn.classList.add('hidden');
        if(userMenuContainer) userMenuContainer.classList.remove('hidden');

        if(displayName) displayName.textContent = nombreUsuario;
        if(displayRole) displayRole.textContent = rol;
        if(welcomeName) welcomeName.textContent = nombreUsuario;
        if(welcomeMsg) welcomeMsg.textContent = `Bienvenido a tu panel de ${rol}.`;
        if(userAvatar) userAvatar.textContent = nombreUsuario.charAt(0).toUpperCase();

        // Llamamos a la función pasando los parámetros
        aplicarPermisos(rol, nombreUsuario);

    } else {
        if(loginBtn) loginBtn.classList.remove('hidden');
        if(userMenuContainer) userMenuContainer.classList.add('hidden');
        const modulesGrid = document.getElementById('modules-grid');
        if(modulesGrid) modulesGrid.style.opacity = '0.5'; 
    }

    // 3. EVENTOS NAVBAR
    const userMenuBtn = document.getElementById('user-menu-btn');
    const userDropdown = document.getElementById('user-dropdown');
    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('show');
        });
        document.addEventListener('click', (e) => {
            if (!userMenuBtn.contains(e.target) && !userDropdown.contains(e.target)) {
                userDropdown.classList.remove('show');
            }
        });
    }
    const logoutBtn = document.getElementById('logout-button');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }
});

function aplicarPermisos(rol, nombreUsuario) {
    const navAdmin = document.getElementById('nav-admin');
    
    // Tarjetas Admin
    const cardTotalUsers = document.getElementById('card-total-users');
    const cardUsersMgmt = document.getElementById('card-users-mgmt');
    const cardMonthlyIncome = document.getElementById('card-monthly-income');
    
    // Dashboards Específicos
    const dashboardRecepcion = document.getElementById('dashboard-recepcion');
    const dashboardDoctor = document.getElementById('dashboard-doctor');

    if (rol === 'admin') {
        if(cardUsersMgmt) cardUsersMgmt.classList.remove('hidden');
        if(cardTotalUsers) {
            cardTotalUsers.classList.remove('hidden');
            cargarTotalUsuarios(); 
        }
        if(cardMonthlyIncome) {
            cardMonthlyIncome.classList.remove('hidden');
            cargarIngresosMensuales();
        }
    } 
    else if (rol === 'recepcionista') {
        if(navAdmin) navAdmin.style.display = 'none';
        
        if (dashboardRecepcion) {
            dashboardRecepcion.classList.remove('hidden');
            iniciarCalendarioRecepcion();
        }
    }
    else if (rol === 'doctor') {
        if(navAdmin) navAdmin.style.display = 'none';

        if (dashboardDoctor) {
            dashboardDoctor.classList.remove('hidden');
            // Cargar dashboard con el nombre de usuario
            cargarDashboardDoctor(nombreUsuario);
        }
    }
}

// --- FUNCIONES ADMIN ---
async function cargarTotalUsuarios() {
    const token = localStorage.getItem('token');
    const displayEl = document.getElementById('total-users-display');
    if (!displayEl) return;
    try {
        const response = await fetch('http://localhost:3000/api/count', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            const data = await response.json();
            displayEl.textContent = data.total; 
        } else { displayEl.textContent = "-"; }
    } catch (error) { console.error(error); displayEl.textContent = "Err"; }
}

async function cargarIngresosMensuales() {
    const token = localStorage.getItem('token');
    const displayEl = document.getElementById('monthly-income-display');
    if (!displayEl) return;
    displayEl.textContent = "Cargando...";
    try {
        const response = await fetch('http://localhost:3000/api/cobros/resumen-mensual', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            const data = await response.json();
            const formatoMoneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(data.total);
            displayEl.textContent = formatoMoneda; 
        } else { displayEl.textContent = "$0.00"; }
    } catch (error) { console.error(error); displayEl.textContent = "Error"; }
}

// --- FUNCIÓN RECEPCIONISTA ---
function iniciarCalendarioRecepcion() {
    const calendarEl = document.getElementById('calendar-dashboard');
    const token = localStorage.getItem('token');
    if (!calendarEl) return;

    const calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'listDay',
        headerToolbar: { left: 'title', center: '', right: 'today prev,next' },
        locale: 'es',
        height: 'auto',
        buttonText: { today: 'Hoy' },
        noEventsText: 'No hay citas programadas para hoy',
        events: async function(info, successCallback, failureCallback) {
            try {
                const response = await fetch('http://localhost:3000/api/citas/calendario', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const citas = await response.json();
                const eventos = citas.map(cita => ({
                    title: `${cita.paciente?.nombre_completo || 'Unknown'} - ${cita.doctor?.nombre_completo || ''}`,
                    start: `${cita.fecha.split('T')[0]}T${cita.hora}:00`,
                    backgroundColor: cita.estado === 'cancelada' ? '#EF4444' : '#0EA5E9'
                }));
                successCallback(eventos);
            } catch (error) { failureCallback(error); }
        }
    });
    calendar.render();
}

// --- FUNCIÓN DOCTOR ---
async function cargarDashboardDoctor(nombreUsuario) {
    const token = localStorage.getItem('token');
    const countDisplay = document.getElementById('doc-citas-count');
    const calendarEl = document.getElementById('calendar-doctor-day');

    try {
        const resDocs = await fetch('http://localhost:3000/api/doctores', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const doctores = await resDocs.json();
        
        // Buscamos coincidencia
        const miDoctor = doctores.find(d => d.nombre_completo.trim().toLowerCase() === nombreUsuario.trim().toLowerCase());
        
        if (!miDoctor) {
            console.warn("No se encontró un perfil de doctor vinculado a este usuario.");
            if(countDisplay) countDisplay.textContent = "0";
            return;
        }

        const doctorId = miDoctor._id;

        if (calendarEl) {
            const calendar = new FullCalendar.Calendar(calendarEl, {
                initialView: 'listDay',
                headerToolbar: { left: 'title', center: '', right: 'today' },
                locale: 'es',
                height: 'auto',
                buttonText: { today: 'Agenda de Hoy' },
                noEventsText: '¡No tienes citas pendientes para hoy!',
                
                events: async function(info, successCallback, failureCallback) {
                    try {
                        const url = `http://localhost:3000/api/citas/calendario?doctorId=${doctorId}`;
                        
                        const response = await fetch(url, {
                            headers: { 'Authorization': `Bearer ${token}` }
                        });
                        const citas = await response.json();

                        // === CORRECCIÓN DE ZONA HORARIA AQUÍ ===
                        
                        // Obtenemos la fecha local en formato YYYY-MM-DD
                        // 'en-CA' es el truco para obtener el formato ISO (YYYY-MM-DD) pero en hora local
                        const hoyLocal = new Date().toLocaleDateString('en-CA'); 

                        // Filtramos comparando cadenas exactas de fecha
                        const citasHoy = citas.filter(c => {
                            const fechaCita = c.fecha.split('T')[0]; // Extraer '2025-12-02'
                            return fechaCita === hoyLocal && c.estado !== 'cancelada';
                        });
                        
                        // Actualizar contador
                        if(countDisplay) {
                            countDisplay.textContent = citasHoy.length;
                        }

                        const eventos = citas.map(cita => ({
                            title: `${cita.hora} - ${cita.paciente?.nombre_completo || 'Paciente'}`,
                            start: `${cita.fecha.split('T')[0]}T${cita.hora}:00`,
                            backgroundColor: cita.estado === 'completada' ? '#10B981' : (cita.estado === 'cancelada' ? '#EF4444' : '#0EA5E9'),
                            borderColor: 'transparent'
                        }));
                        
                        successCallback(eventos);

                    } catch (error) { failureCallback(error); }
                }
            });
            calendar.render();
        }

    } catch (error) {
        console.error("Error cargando dashboard doctor:", error);
    }
}