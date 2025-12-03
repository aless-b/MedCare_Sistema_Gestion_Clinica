document.addEventListener('DOMContentLoaded', () => {
    // 1. DEFINIR EL HTML DEL NAVBAR (Incluye TODOS los enlaces por defecto)
    const navbarHTML = `
        <header class="main-header">
            <div class="container header-content">
                
                <!-- Logo -->
                <div class="logo">
                    <img src="MedCare-removebg-preview.png" alt="Logo" class="logo-icon">
                    <span class="logo-text">MedCare</span>
                </div>

                <!-- Menú de Navegación -->
                <nav class="main-nav">
                    <a href="index.html" class="nav-link" data-page="index.html">Inicio</a>
                    <a href="consulta_pacientes.html" class="nav-link" id="nav-pacientes" data-page="consulta_pacientes.html">Pacientes</a>
                    <a href="ConsultasCitas.html" class="nav-link" id="nav-citas" data-page="ConsultasCitas.html">Citas médicas</a>
                    
                    <!-- Enlaces restringidos -->
                    <a href="consulta_doctores.html" class="nav-link restricted-doctor restricted-recepcionista" id="nav-doctores" data-page="Doctores.html">Doctores</a>
                    <a href="Emergencias.html" class="nav-link restricted-recepcionista" id="nav-urgencias" style="color: #ef4444; font-weight: bold;" data-page="Emergencias.html">Urgencias</a>
                    <a href="AdminPagos.html" class="nav-link restricted-doctor restricted-recepcionista" id="nav-admin" data-page="AdminPagos.html">Cuentas</a>
                    
                    <a href="Calendario.html" class="nav-link" id="nav-calendario" data-page="Calendario.html">Calendario</a>
                </nav>

                <!-- Acciones de Cabecera -->
                <div class="header-actions">
                    <!-- Botón Login -->
                    <a href="login.html" id="nav-login-btn" class="login-button" style="text-decoration: none;">Iniciar Sesión</a>

                    <!-- Menú Usuario -->
                    <div id="nav-user-container" class="user-dropdown-container hidden">
                        <button id="nav-user-btn" class="user-profile-btn">
                            <div class="user-avatar" id="nav-avatar">U</div>
                            <div class="user-info-text">
                                <span class="user-name" id="nav-username">Usuario</span>
                                <span class="user-role" id="nav-role">Rol</span>
                            </div>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>
                        </button>

                        <div id="nav-dropdown" class="dropdown-menu">
                            <div style="padding: 0.75rem 1rem; border-bottom: 1px solid var(--clinic-border);">
                                <span style="font-size: 0.75rem; color: #64748B; font-weight: 600;">MI CUENTA</span>
                            </div>
                            <a href="profile.html" class="dropdown-item">Mi Perfil</a>
                            <div class="dropdown-divider"></div>
                            <button id="nav-logout-btn" class="dropdown-item logout">Cerrar Sesión</button>
                        </div>
                    </div>

                    <!-- Botón Menú Móvil -->
                    <button class="mobile-menu-button">
                        <svg viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16m-7 6h7" /></svg>
                    </button>
                </div>
            </div>

            <!-- Menú Móvil Desplegable -->
            <div class="mobile-menu hidden">
                <a href="index.html">Inicio</a>
                <a href="consulta_pacientes.html">Pacientes</a>
                <a href="ConsultasCitas.html">Citas</a>
                
                <!-- Enlaces restringidos móvil -->
                <a href="Doctores.html" class="restricted-doctor restricted-recepcionista">Doctores</a>
                <a href="Emergencias.html" class="restricted-recepcionista">Urgencias</a>
                <a href="AdminPagos.html" class="restricted-doctor restricted-recepcionista">Admin</a>
            </div>
        </header>
    `;

    // 2. INYECTAR NAVBAR
    const layout = document.querySelector('.main-layout') || document.body;
    layout.insertAdjacentHTML('afterbegin', navbarHTML);

    // 3. DATOS DE SESIÓN
    const token = localStorage.getItem('token');
    const rol = localStorage.getItem('userRole'); // 'admin', 'doctor', 'recepcionista'
    const nombre = localStorage.getItem('userName');

    // 4. ACTUALIZAR INTERFAZ
    if (token && nombre) {
        // Mostrar usuario logueado
        document.getElementById('nav-login-btn').classList.add('hidden');
        document.getElementById('nav-user-container').classList.remove('hidden');
        
        document.getElementById('nav-username').textContent = nombre;
        document.getElementById('nav-role').textContent = rol;
        document.getElementById('nav-avatar').textContent = nombre.charAt(0).toUpperCase();

        // --- LÓGICA DE FILTRADO POR ROL ---
        aplicarPermisosNavbar(rol);
    } else {
        // Mostrar botón de login
        document.getElementById('nav-login-btn').classList.remove('hidden');
        document.getElementById('nav-user-container').classList.add('hidden');
    }

    // 5. RESALTAR PÁGINA ACTUAL
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    const activeLink = document.querySelector(`.nav-link[data-page="${currentPage}"]`);
    if (activeLink) activeLink.classList.add('active');

    // 6. EVENTOS (Dropdown y Móvil)
    setupEventListeners();
});

function aplicarPermisosNavbar(rol) {
    // Definimos qué clases ocultar para cada rol
    // Nota: Usamos clases CSS como "etiquetas" en el HTML de arriba
    
    if (rol === 'doctor') {
        // El doctor NO ve elementos con la clase "restricted-doctor"
        document.querySelectorAll('.restricted-doctor').forEach(el => el.style.display = 'none');
    }
    
    if (rol === 'recepcionista') {
        // La recepcionista NO ve elementos con la clase "restricted-recepcionista"
        document.querySelectorAll('.restricted-recepcionista').forEach(el => el.style.display = 'none');
    }
    
    // El admin ve todo, así que no ocultamos nada
}

function setupEventListeners() {
    // Dropdown Usuario
    const dropdownBtn = document.getElementById('nav-user-btn');
    const dropdownMenu = document.getElementById('nav-dropdown');
    
    if (dropdownBtn && dropdownMenu) {
        dropdownBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownMenu.classList.toggle('show');
        });
        document.addEventListener('click', (e) => {
            if (!dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
                dropdownMenu.classList.remove('show');
            }
        });
    }

    // Logout
    const logoutBtn = document.getElementById('nav-logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }

    // Menú Móvil
    const mobBtn = document.querySelector('.mobile-menu-button');
    const mobMenu = document.querySelector('.mobile-menu');
    if (mobBtn && mobMenu) {
        mobBtn.addEventListener('click', () => {
            mobMenu.classList.toggle('hidden');
        });
    }
}