document.addEventListener('DOMContentLoaded', async () => {
    // 1. Verificar Sesión
    const token = localStorage.getItem('token');
    if (!token) {
        alert("Debes iniciar sesión para ver esta página.");
        window.location.href = 'login.html';
        return;
    }
    
    const form = document.querySelector('form');
    const titulo = document.querySelector('h2'); 
    const btnSubmit = document.querySelector('button[type="submit"]');
    const urlParams = new URLSearchParams(window.location.search);
    const idPaciente = urlParams.get('id'); 

    // Referencias a los inputs de fecha y edad
    const fechaNacInput = document.getElementById('fecha_nacimiento');
    const edadInput = document.getElementById('edad');

    // --- FUNCIÓN: CALCULAR EDAD ---
    function calcularEdad() {
        const fechaValor = fechaNacInput.value;
        if (!fechaValor) {
            edadInput.value = '';
            return;
        }

        const fechaNac = new Date(fechaValor);
        const hoy = new Date();
        
        let edad = hoy.getFullYear() - fechaNac.getFullYear();
        const mes = hoy.getMonth() - fechaNac.getMonth();

        // No aceptar enviar formulario si fecha de nacimiento es futura
        if (hoy < fechaNac) {
            edadInput.value = 0;
            return;
        }

        // Ajustar si aún no cumple años en este mes/día
        if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNac.getDate())) {
            edad--;
        }

        edadInput.value = edad >= 0 ? edad : 0;
    }

    // Escuchar cambios en la fecha para calcular la edad al momento
    fechaNacInput.addEventListener('change', calcularEdad);
    // También al escribir (por si acaso)
    fechaNacInput.addEventListener('input', calcularEdad);


    // --- LÓGICA DE EDICIÓN ---
    if (idPaciente) {
        titulo.textContent = "Editar Paciente";
        btnSubmit.textContent = "Actualizar Datos";

        try {
            const response = await fetch(`http://localhost:3000/api/pacientes/${idPaciente}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            document.getElementById('nombre_completo').value = data.nombre_completo;
            document.getElementById('curp').value = data.curp || '';
            document.getElementById('genero').value = data.genero;
            document.getElementById('email').value = data.email;
            document.getElementById('telefono').value = data.telefono;
            document.getElementById('direccion').value = data.direccion || '';
            document.getElementById('tipo_sangre').value = data.tipo_sangre;
            document.getElementById('alergias').value = data.alergias || '';
            document.getElementById('padecimiento').value = data.padecimiento || '';

            if (data.fecha_nacimiento) {
                document.getElementById('fecha_nacimiento').value = data.fecha_nacimiento.split('T')[0];
                // Disparar el cálculo de edad manualmente al cargar los datos
                calcularEdad();
            }
            
        } catch (error) {
            console.error("Error cargando datos:", error);
        }
    }

    // --- LÓGICA DE GUARDADO ---
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const datosFormulario = {
            nombre_completo: document.getElementById('nombre_completo').value,
            fecha_nacimiento: document.getElementById('fecha_nacimiento').value,
            // AQUI AGREGAMOS LA EDAD PARA QUE SE GUARDE:
            edad: parseInt(document.getElementById('edad').value) || 0,
            curp: document.getElementById('curp').value,
            genero: document.getElementById('genero').value,
            email: document.getElementById('email').value,
            telefono: document.getElementById('telefono').value,
            direccion: document.getElementById('direccion').value,
            tipo_sangre: document.getElementById('tipo_sangre').value,
            alergias: document.getElementById('alergias').value,
            padecimiento: document.getElementById('padecimiento').value,
        };
        
// Validar que la fecha de nacimiento no sea futura
        const fechaNac = new Date(datosFormulario.fecha_nacimiento);
        const hoy = new Date();

        if (fechaNac > hoy) {
            Swal.fire({
                title: "Fecha incorrecta",
                text: "La fecha de nacimiento no puede ser futura.",
                icon: "warning"
            });
            return;
        }

        try {
            let url = 'http://localhost:3000/api/pacientes';
            let metodo = 'POST';

            if (idPaciente) {
                url += `/${idPaciente}`;
                metodo = 'PUT';
            }

            const response = await fetch(url, {
                method: metodo,
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(datosFormulario)
            });

            if (response.ok) {
                // --- AQUÍ ESTÁ EL CAMBIO ---
                // Usamos SweetAlert y esperamos a que el usuario cierre la alerta (.then)
                // antes de redirigir.
                Swal.fire({
                    title: idPaciente ? "Paciente actualizado exitosamente" : "Se registro exitosamente el paciente",
                    icon: "success",
                    draggable: true,
                    confirmButtonText: "Aceptar",
                    confirmButtonColor: "#0284c7"
                }).then((result) => {
                    if (result.isConfirmed || result.isDismissed) {
                        window.location.href = 'consulta_pacientes.html'; 
                    }
                });

            } else {
                Swal.fire({
                    title: "Error",
                    text: "Hubo un problema al guardar el paciente.",
                    icon: "error"
                });
            }
        } catch (error) {
            console.error(error);
            Swal.fire({
                title: "Error de conexión",
                text: "No se pudo conectar con el servidor.",
                icon: "error"
            });
        }
    });
});