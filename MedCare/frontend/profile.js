document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Verificar Sesión
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // 2. Cargar datos visuales
    const nombreUsuario = localStorage.getItem('userName') || "Usuario";
    const rolUsuario = localStorage.getItem('userRole') || "Desconocido";
    const correoUsuario = localStorage.getItem('userEmail') || "No disponible"; 

    const avatarEl = document.getElementById('profile-avatar');
    const nameEl = document.getElementById('profile-name');
    const roleEl = document.getElementById('profile-role');
    const emailEl = document.getElementById('profile-email');

    if (nameEl) nameEl.textContent = nombreUsuario;
    if (roleEl) roleEl.textContent = rolUsuario.toUpperCase();
    if (emailEl) emailEl.textContent = correoUsuario;
    if (avatarEl) avatarEl.textContent = nombreUsuario.charAt(0).toUpperCase();

    // 3. LÓGICA DEL MODAL DE CONTRASEÑA
    const modal = document.getElementById('password-modal');
    const btnOpen = document.getElementById('btn-open-modal');
    const btnClose = document.getElementById('btn-close-modal');
    const formPass = document.getElementById('change-password-form');
    const msgBox = document.getElementById('modal-msg');

    // Abrir modal
    btnOpen.addEventListener('click', () => {
        modal.style.display = 'flex';
        formPass.reset();
        msgBox.style.display = 'none';
    });

    // Cerrar modal
    btnClose.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // Enviar Formulario
    formPass.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const currentPass = document.getElementById('current-pass').value;
        const newPass = document.getElementById('new-pass').value;
        const confirmPass = document.getElementById('confirm-pass').value;

        // Validaciones locales
        if (newPass !== confirmPass) {
            mostrarMensaje('Las contraseñas nuevas no coinciden', 'error');
            return;
        }

        if (newPass.length < 5) {
            mostrarMensaje('La contraseña debe tener al menos 5 caracteres', 'error');
            return;
        }

        // Enviar al Backend
        try {
            const submitBtn = formPass.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Guardando...';
            submitBtn.disabled = true;

            const response = await fetch('http://localhost:3000/api/change-password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Importante: Enviar el token
                },
                body: JSON.stringify({
                    passwordActual: currentPass,
                    passwordNuevo: newPass
                })
            });

            const data = await response.json();

            if (response.ok) {
                mostrarMensaje('Contraseña actualizada con éxito', 'success');
                setTimeout(() => {
                    modal.style.display = 'none';
                }, 1500);
            } else {
                mostrarMensaje(data.mensaje || 'Error al actualizar', 'error');
            }

        } catch (error) {
            mostrarMensaje('Error de conexión con el servidor', 'error');
        } finally {
            const submitBtn = formPass.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Actualizar';
            submitBtn.disabled = false;
        }
    });

    function mostrarMensaje(texto, tipo) {
        msgBox.textContent = texto;
        msgBox.style.display = 'block';
        msgBox.style.color = tipo === 'error' ? '#ef4444' : '#166534';
        msgBox.style.backgroundColor = tipo === 'error' ? '#fee2e2' : '#dcfce7';
        msgBox.style.padding = '0.5rem';
        msgBox.style.borderRadius = '0.25rem';
    }
});