document.addEventListener("DOMContentLoaded", async () => {
    // 1. Verificar Sesión
  const token = localStorage.getItem('token');
    if (!token) {
        alert("Debes iniciar sesión para ver esta página.");
        window.location.href = 'login.html';
        return;
  }

  const formulario = document.getElementById("citasForm");
  const pacienteSelect = document.getElementById("paciente");
  const doctorSelect = document.getElementById("doctor");
  const consultorioInput = document.getElementById("consultorio");
  const messageContainer = document.getElementById("message-container");
  const submitButton = document.getElementById("submitButton");
  const tituloPagina = document.querySelector(".welcome-card h2");

  // APIs Base
  const API_BASE = "http://localhost:3000/api";

  // 1. Detectar Modo Edición
  const urlParams = new URLSearchParams(window.location.search);
  const idCitaEditar = urlParams.get("id");
  let modoEdicion = false;

  // 2. Cargar Selects (Pacientes y Doctores)
  async function cargarDatosIniciales() {
    try {
      // Cargar Pacientes
      const resPacientes = await fetch(`${API_BASE}/pacientes`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
      const pacientes = await resPacientes.json();
      pacienteSelect.innerHTML = '<option value="">- Seleccione un paciente -</option>';
      pacientes.forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p._id;
        opt.textContent = p.nombre_completo;
        pacienteSelect.appendChild(opt);
      });

      // Cargar Doctores
      const resDoctores = await fetch(`${API_BASE}/doctores`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
      const doctores = await resDoctores.json();
      doctorSelect.innerHTML = '<option value="">- Seleccione un doctor -</option>';
      doctores.forEach((d) => {
        const opt = document.createElement("option");
        opt.value = d._id;
        opt.textContent = `${d.nombre_completo} (${d.especialidad || 'General'})`;
        opt.setAttribute("data-consultorio", d.consultorio || "");
        doctorSelect.appendChild(opt);
      });

    } catch (error) {
      console.error("Error cargando listas:", error);
      mostrarMensaje("Error cargando listas de pacientes/doctores", "error");
    }
  }

  await cargarDatosIniciales();

  // 3. Si hay ID, cargar los datos de la cita
  if (idCitaEditar) {
    modoEdicion = true;
    tituloPagina.textContent = "Editar Cita";
    submitButton.textContent = "Actualizar Cita";

    try {
      // GET Cita específica CON TOKEN
            const res = await fetch(`${API_BASE}/citas/${idCitaEditar}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
      if (res.ok) {
        const cita = await res.json();
        
        pacienteSelect.value = cita.paciente;
        doctorSelect.value = cita.doctor;
        
        // Disparar evento manual para llenar consultorio
        const eventoChange = new Event('change');
        doctorSelect.dispatchEvent(eventoChange); 

        if(cita.fecha) {
            document.getElementById("fecha").value = cita.fecha.split('T')[0];
        }
        
        document.getElementById("hora").value = cita.hora;
        document.getElementById("estado").value = cita.estado;
        document.getElementById("motivo").value = cita.motivo;
        document.getElementById("notas").value = cita.notas || "";

      } else {
        mostrarMensaje("No se pudo encontrar la cita para editar", "error");
      }
    } catch (error) {
      console.error(error);
    }
  }

  // 4. Lógica del Consultorio
  doctorSelect.addEventListener("change", () => {
    const selectedOption = doctorSelect.options[doctorSelect.selectedIndex];
    const consultorio = selectedOption.getAttribute("data-consultorio");
    consultorioInput.value = consultorio || "";
  });

  // 5. Manejar Envío (CON VALIDACIÓN DE DISPONIBILIDAD)
  formulario.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    // Bloquear botón
    submitButton.disabled = true;
    submitButton.textContent = "Verificando disponibilidad...";

    const datos = {
      paciente: pacienteSelect.value,
      doctor: doctorSelect.value,
      consultorio: consultorioInput.value,
      fecha: document.getElementById("fecha").value,
      hora: document.getElementById("hora").value,
      estado: document.getElementById("estado").value,
      motivo: document.getElementById("motivo").value,
      notas: document.getElementById("notas").value,
    };

// Validar que no se ponga un agenda en fecha pasada
        const fechaCita = new Date(datos.fecha);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0); // Ignorar hora

        // Sumar 1 dia para evitar problemas de zona horaria al comparar fechas exactas
        const fechaCitaAjustada = new Date(fechaCita);
        fechaCitaAjustada.setMinutes(fechaCitaAjustada.getMinutes() + fechaCitaAjustada.getTimezoneOffset());

        if (fechaCitaAjustada < hoy) {
            Swal.fire({
                icon: 'warning',
                title: 'Fecha inválida',
                text: 'La fecha de la cita no puede ser en el pasado.'
            });
            submitButton.disabled = false;
            submitButton.textContent = modoEdicion ? "Actualizar Cita" : "Agendar Cita";
            return;
        }


        try {
            // --- PASO A: VERIFICAR DISPONIBILIDAD ---
            // Solo validamos si es una cita nueva para evitar problemas al editar la misma cita
            if (!modoEdicion) {
                const checkRes = await fetch(`${API_BASE}/citas/disponibilidad`, {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        doctor: datos.doctor,
                        fecha: datos.fecha,
                        hora: datos.hora
                    })
                });

                const checkData = await checkRes.json();

                // Si NO está disponible, mostramos error y detenemos todo
                if (!checkData.disponible) {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Horario No Disponible',
                        text: `El doctor ya tiene una cita a las ${datos.hora}. Por favor elige otro horario.`,
                        confirmButtonColor: '#F59E0B'
                    });
                    submitButton.disabled = false;
                    submitButton.textContent = "Agendar Cita";
                    return; // <--- ALTO AQUÍ
                }
            }

            // --- PASO B: GUARDAR LA CITA (Si pasó la validación) ---
            let url = `${API_BASE}/citas`;
            let metodo = "POST";

            if (modoEdicion) {
                url = `${API_BASE}/citas/${idCitaEditar}`;
                metodo = "PUT";
            }

            const respuesta = await fetch(url, {
                method: metodo,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(datos),
            });

            const resultado = await respuesta.json();

            if (respuesta.ok) {
                // ÉXITO: Mostrar SweetAlert y luego redirigir/limpiar
                Swal.fire({
                    title: modoEdicion ? "Cita actualizada correctamente" : "Cita registrada exitosamente",
                    icon: "success",
                    draggable: true,
                    confirmButtonText: "Aceptar",
                    confirmButtonColor: "#0284c7"
                }).then((result) => {
                    if (result.isConfirmed || result.isDismissed) {
                        if (!modoEdicion) {
                            formulario.reset();
                            consultorioInput.value = "";
                        } else {
                            window.location.href = "ConsultasCitas.html";
                        }
                    }
                });

            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: `Hubo un problema: ${resultado.message || "Desconocido"}`
                });
            }

        } catch (error) {
            console.error(error);
            Swal.fire({
                icon: 'error',
                title: 'Error de conexión',
                text: 'No se pudo conectar con el servidor.'
            });
        }

        // Restaurar botón
        submitButton.disabled = false;
        submitButton.textContent = modoEdicion ? "Actualizar Cita" : "Agendar Cita";
    });
});