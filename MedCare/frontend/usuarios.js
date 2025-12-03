document.addEventListener('DOMContentLoaded', async () => {
    
    // 1. Verificar Sesión y Rol (Solo Admin)
    const token = localStorage.getItem('token');
    const rol = localStorage.getItem('userRole');

    if (!token || rol !== 'admin') {
        await Swal.fire({
            icon: 'error',
            title: 'Acceso Restringido',
            text: 'Esta sección es exclusiva para administradores.',
            confirmButtonColor: '#EF4444', // Rojo para indicar error/prohibido
            confirmButtonText: 'Volver al Inicio',
            allowOutsideClick: false,
            allowEscapeKey: false
        });
        window.location.href = 'index.html';
        return;
    }

    // 2. Cargar Usuarios
    cargarUsuarios(token);
});

async function cargarUsuarios(token) {
    const tableBody = document.getElementById('users-table-body');

    try {
        const response = await fetch('http://localhost:3000/api/usuarios', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const usuarios = await response.json();
            renderTabla(usuarios, tableBody);
        } else {
            tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#EF4444;">Error al cargar datos</td></tr>`;
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudo obtener la lista de usuarios.'
            });
        }

    } catch (error) {
        console.error(error);
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#EF4444;">Error de conexión</td></tr>`;
        Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: 'No se pudo conectar con el servidor.'
        });
    }
}

function renderTabla(usuarios, container) {
    if (usuarios.length === 0) {
        container.innerHTML = `<tr><td colspan="6" style="text-align:center; color: #64748B;">No hay usuarios registrados.</td></tr>`;
        return;
    }

    container.innerHTML = ''; // Limpiar loader

    usuarios.forEach(user => {
        const fecha = new Date(user.createdAt).toLocaleDateString('es-MX', {
            year: 'numeric', month: 'short', day: 'numeric'
        });

        const estadoClass = user.activo ? 'status-active' : 'status-inactive';
        const estadoTexto = user.activo ? 'Activo' : 'Inactivo';

        // Definir color del badge de rol
        let roleBadgeClass = 'role-badge';
        if (user.rol === 'admin') roleBadgeClass += ' role-admin'; // Asumiendo que agregas estilos específicos si quieres

        const row = `
            <tr>
                <td>
                    <div style="font-weight: 600; color: #1e293b;">${user.nombre_usuario}</div>
                </td>
                <td>${user.correo}</td>
                <td><span class="${roleBadgeClass}" style="background:#E0F2FE; color:#0284C7; padding:4px 8px; border-radius:12px; font-size:0.85rem; font-weight:600; text-transform:capitalize;">${user.rol}</span></td>
                <td>${fecha}</td>
                <td>
                    <span class="status-badge" style="background:${user.activo ? '#DCFCE7' : '#FEE2E2'}; color:${user.activo ? '#166534' : '#991B1B'}; padding:4px 8px; border-radius:12px; font-size:0.85rem; font-weight:600;">
                        ${estadoTexto}
                    </span>
                </td>
            </tr>
        `;
        container.insertAdjacentHTML('beforeend', row);
    });
}