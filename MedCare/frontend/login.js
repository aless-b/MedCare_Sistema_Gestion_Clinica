document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    // 1. LÓGICA PARA MOSTRAR/OCULTAR CONTRASEÑA (Se mantiene igual)
    if (togglePasswordBtn && passwordInput) {
        togglePasswordBtn.addEventListener('click', () => {
            const currentType = passwordInput.getAttribute('type');
            const newType = currentType === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', newType);

            // Cambiar ícono
            if (newType === 'text') {
                togglePasswordBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.25rem; height: 1.25rem;"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>`;
                togglePasswordBtn.setAttribute('aria-label', 'Ocultar contraseña');
            } else {
                togglePasswordBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 1.25rem; height: 1.25rem;"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>`;
                togglePasswordBtn.setAttribute('aria-label', 'Mostrar contraseña');
            }
        });
    }

    // 2. ENVÍO DEL FORMULARIO CON SWEETALERT
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.textContent;
        
        // Bloquear botón para evitar doble envío
        submitBtn.disabled = true;
        submitBtn.textContent = 'Verificando...';

        const formData = {
            correo: document.getElementById('email').value,
            password: document.getElementById('password').value
        };

        try {
            const response = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                // --- ÉXITO ---
                localStorage.setItem('token', data.token);
                localStorage.setItem('userRole', data.rol);
                localStorage.setItem('userName', data.usuario);
                localStorage.setItem('userEmail', formData.correo); 

                // Alerta bonita de éxito con redirección automática
                await Swal.fire({
                    icon: 'success',
                    title: `¡Bienvenido, ${data.usuario}!`,
                    text: 'Iniciando sesión...',
                    timer: 1500, // Espera 1.5 segundos
                    showConfirmButton: false,
                    backdrop: `
                        rgba(0,0,123,0.4)
                    `
                });

                window.location.href = 'index.html'; 

            } else {
                throw new Error(data.mensaje || 'Credenciales incorrectas');
            }

        } catch (error) {
            console.error('Login Error:', error);
            
            // Alerta bonita de error
            Swal.fire({
                icon: 'error',
                title: 'Error de acceso',
                text: error.message === 'Failed to fetch' 
                    ? 'No se pudo conectar con el servidor.' 
                    : error.message,
                confirmButtonColor: '#EF4444',
                confirmButtonText: 'Intentar de nuevo'
            });

            // Restaurar botón
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    });
});