// static/js/app.js
// Módulo principal para la UI de CloudContacts

// Esperar a que cargue el DOM
document.addEventListener("DOMContentLoaded", () => {
  // Bind del formulario
  const form = document.getElementById("contactForm");
  form.addEventListener("submit", handleFormSubmit);

  // Botones de navegación ya usan onclick en el HTML, pero vinculamos eventos por si
  document.getElementById("navHomeBtn").addEventListener("click", () => navigateTo("home"));
  document.getElementById("navListBtn").addEventListener("click", () => navigateTo("list"));

  // Inicialmente mostrar home
  navigateTo("home");
});

// Navegación entre vistas: 'home' o 'list'
function navigateTo(view) {
  const homeView = document.getElementById("homeView");
  const listView = document.getElementById("listView");

  // Ocultar ambas y luego mostrar la solicitada
  homeView.classList.add("hidden");
  listView.classList.add("hidden");

  // Limpiar mensajes
  hideMessage();

  if (view === "home") {
    homeView.classList.remove("hidden");
    // Foco en el primer input para mejor UX
    const input = document.getElementById("fullName");
    if (input) input.focus();
  } else {
    // Cargar contactos antes de mostrar
    loadContacts();
    listView.classList.remove("hidden");
  }
}

// Manejo del submit del formulario
async function handleFormSubmit(event) {
  event.preventDefault();

  // Obtener datos
  const fullName = (document.getElementById("fullName") || {}).value?.trim();
  const email = (document.getElementById("email") || {}).value?.trim();
  const phone = (document.getElementById("phone") || {}).value?.trim();

  // Validaciones básicas en cliente
  if (!fullName) {
    showMessage("El nombre completo es obligatorio.", false);
    return;
  }
  if (!email || !isValidEmail(email)) {
    showMessage("Ingresa un correo electrónico válido.", false);
    return;
  }
  // Phone es opcional pero si se ingresa validamos formato simple
  if (phone && phone.length < 6) {
    showMessage("Teléfono demasiado corto.", false);
    return;
  }

  // Desactivar botón para evitar envíos múltiples
  const submitBtn = document.getElementById("submitBtn");
  submitBtn.disabled = true;

  try {
    const payload = { fullName, email, phone };
    const res = await fetch("/api/add_contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const json = await safeJson(res);

    if (res.ok) {
      showMessage(json.message || "Contacto guardado correctamente.", true);
      // Reset form
      document.getElementById("contactForm").reset();
      // Si el usuario está viendo la lista, recargarla
      if (!document.getElementById("listView").classList.contains("hidden")) {
        loadContacts();
      }
    } else {
      // Mostrar error devuelto por la API
      showMessage(json.error || "Error al guardar el contacto.", false);
    }
  } catch (err) {
    console.error("Error al enviar formulario:", err);
    showMessage("Error de red. Intenta nuevamente.", false);
  } finally {
    submitBtn.disabled = false;
  }
}

// Cargar contactos desde la API y renderizar en la tabla
async function loadContacts() {
  const tbody = document.getElementById("contactsTableBody");
  const loadingMessage = document.getElementById("loadingMessage");
  const noContactsMessage = document.getElementById("noContactsMessage");

  // Estado inicial
  tbody.innerHTML = `
    <tr>
      <td colspan="4" class="py-4 text-center text-gray-500" id="loadingMessage">Cargando contactos...</td>
    </tr>
  `;
  noContactsMessage.classList.add("hidden");

  try {
    const res = await fetch("/api/get_contacts");
    const data = await safeJson(res);

    if (!res.ok) {
      showMessage(data.error || "Error al obtener contactos.", false);
      tbody.innerHTML = "";
      return;
    }

    // data debe ser un array
    if (!Array.isArray(data) || data.length === 0) {
      tbody.innerHTML = "";
      noContactsMessage.classList.remove("hidden");
      return;
    }

    // Renderizar cada fila
    tbody.innerHTML = "";
    data.forEach(contact => {
      // Formatear fecha de forma legible (si viene como string ISO o DATETIME)
      const createdAt = formatDateTime(contact.created_at);

      // Para vistas pequeñas mostraremos una fila compacta
      tbody.innerHTML += `
        <tr class="hover:bg-gray-700/40">
          <td class="px-6 py-3 text-gray-300">${escapeHtml(contact.full_name)}</td>
          <td class="px-6 py-3 text-gray-300">${escapeHtml(contact.email)}</td>
          <td class="px-6 py-3 text-gray-300">${contact.phone ? escapeHtml(contact.phone) : "-"}</td>
          <td class="px-6 py-3 text-gray-300">${createdAt}</td>
        </tr>
      `;
    });

  } catch (err) {
    console.error("Error cargando contactos:", err);
    showMessage("Error de red al cargar contactos.", false);
    tbody.innerHTML = "";
  }
}

// ========================
// Utilidades y helpers
// ========================

// Validación simple de email
function isValidEmail(email) {
  // Patrón simple y robusto para validación de cliente
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Mostrar mensajes visuales
function showMessage(msg, success = true, timeout = 3500) {
  const box = document.getElementById("messageBox");
  const text = document.getElementById("messageText");

  if (!box || !text) {
    alert(msg);
    return;
  }

  text.textContent = msg;

  // Ajustes visuales (no alteramos clases de Tailwind en exceso para preservar estilos)
  box.classList.remove("hidden");
  box.classList.remove("bg-green-600", "bg-red-600", "bg-opacity-50");
  box.style.display = "block";

  // Establecemos clase según éxito o error (estas clases suponen Tailwind en el CSS)
  if (success) {
    box.classList.add("bg-green-700");
  } else {
    box.classList.add("bg-red-700");
  }

  // Auto ocultar
  if (timeout > 0) {
    clearTimeout(showMessage._timeout);
    showMessage._timeout = setTimeout(() => {
      hideMessage();
    }, timeout);
  }
}

// Ocultar mensaje
function hideMessage() {
  const box = document.getElementById("messageBox");
  if (!box) return;
  box.classList.add("hidden");
  box.style.display = "";
}

// Formato de fecha legible (intentar parsear la cadena y mostrar en locale)
function formatDateTime(dateString) {
  if (!dateString) return "-";
  try {
    // Si el servidor devuelve 'YYYY-MM-DD HH:MM:SS' lo transformamos a ISO para Date()
    let ds = dateString.replace(" ", "T");
    // Si aún no tiene 'Z' lo tratamos como local
    const d = new Date(ds);
    if (isNaN(d.getTime())) return escapeHtml(dateString);
    // Formato corto: 2025-11-23 22:47
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  } catch (e) {
    return escapeHtml(dateString);
  }
}

// Escape básico para evitar inyección de HTML
function escapeHtml(unsafe) {
  if (unsafe === null || unsafe === undefined) return "";
  return String(unsafe)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Safe JSON parse con fallback cuando la respuesta no es JSON
async function safeJson(response) {
  try {
    return await response.json();
  } catch (e) {
    // Intentar leer como texto
    try {
      const text = await response.text();
      return { error: text || "Respuesta no válida del servidor" };
    } catch {
      return { error: "Respuesta no válida del servidor" };
    }
  }
}

// Exportar navigateTo para que el HTML pueda llamarlo si lo necesita
window.navigateTo = navigateTo;
