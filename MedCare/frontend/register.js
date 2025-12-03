document.addEventListener('DOMContentLoaded', async () => {
    
    // --- 1. SEGURIDAD ---
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');

    if (!token || userRole !== 'admin') {
        await Swal.fire({
            icon: 'error',
            title: 'Acceso Denegado',
            text: 'Esta sección es exclusiva para administradores.',
            confirmButtonColor: '#EF4444',
            allowOutsideClick: false,
            allowEscapeKey: false
        });
        window.location.href = 'index.html'; // O login.html
        return;
    }

    // --- 2. REFERENCIAS DOM ---
    const registerForm = document.getElementById('register-form');
    // Ya no necesitamos messageBox porque usamos SweetAlert
    const toggleBtn = document.getElementById('togglePassword');
    const passInput = document.getElementById('password');
    
    // Referencias para Doctores
    const rolSelect = document.getElementById('rol');
    const doctorContainer = document.getElementById('doctor-select-container');
    const doctorSelect = document.getElementById('doctor-select');

    // --- 3. LOGICA: CARGAR DOCTORES ---
    rolSelect.addEventListener('change', async (e) => {
        const rolSeleccionado = e.target.value;

        if (rolSeleccionado === 'doctor') {
            doctorContainer.classList.remove('hidden');
            doctorSelect.setAttribute('required', 'true');
            
            try {
                doctorSelect.innerHTML = '<option value="" disabled selected>Cargando...</option>';
                
                const res = await fetch('http://localhost:3000/api/doctores', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if(res.ok) {
                    const doctores = await res.json();
                    
                    doctorSelect.innerHTML = '<option value="" disabled selected>Seleccione un doctor...</option>';
                    
                    if(doctores.length === 0) {
                        Swal.fire({
                            icon: 'info',
                            title: 'Sin doctores',
                            text: "No hay doctores registrados en el sistema. Registra primero al doctor en la sección 'Doctores'."
                        });
                    }

                    doctores.forEach(doc => {
                        const option = document.createElement('option');
                        option.value = doc._id;
                        option.textContent = `${doc.nombre_completo} - ${doc.especialidad}`;
                        doctorSelect.appendChild(option);
                    });
                } else {
                    doctorSelect.innerHTML = '<option value="">Error al cargar</option>';
                    Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudieron cargar los doctores.' });
                }
            } catch (error) {
                console.error(error);
                doctorSelect.innerHTML = '<option value="">Error de conexión</option>';
            }

        } else {
            doctorContainer.classList.add('hidden');
            doctorSelect.removeAttribute('required');
            doctorSelect.value = "";
        }
    });

    // --- 4. MOSTRAR/OCULTAR CONTRASEÑA ---
    if(toggleBtn && passInput) {
        toggleBtn.addEventListener('click', () => {
            const type = passInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passInput.setAttribute('type', type);
            // Cambiar color del ícono para indicar estado
            toggleBtn.style.color = type === 'text' ? '#0EA5E9' : '#64748B'; 
        });
    }

    // --- 5. ENVIAR FORMULARIO ---
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = registerForm.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creando...';

        const newUser = {
            nombre_usuario: document.getElementById('nombre').value,
            correo: document.getElementById('email').value,
            rol: document.getElementById('rol').value,
            password: document.getElementById('password').value
        };

        if (newUser.rol === 'doctor') {
            const doctorId = document.getElementById('doctor-select').value;
            if (doctorId) {
                newUser.referencia_id = doctorId;
            }
        }

        try {
            const response = await fetch('http://localhost:3000/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newUser)
            });

            const data = await response.json();

            if (response.ok) {
                // ÉXITO
                Swal.fire({
                    icon: 'success',
                    title: 'Usuario Creado',
                    text: `El usuario ${newUser.nombre_usuario} ha sido registrado exitosamente.`,
                    confirmButtonColor: '#0284c7'
                });
                
                registerForm.reset();
                doctorContainer.classList.add('hidden'); 
            } else {
                // ERROR DE API
                Swal.fire({
                    icon: 'error',
                    title: 'Error al registrar',
                    text: data.mensaje || 'No se pudo crear el usuario.'
                });
            }

        } catch (error) {
            console.error(error);
            Swal.fire({
                icon: 'error',
                title: 'Error de conexión',
                text: 'No se pudo conectar con el servidor.'
            });
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Crear Usuario';
        }
    });
});