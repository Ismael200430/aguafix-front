const API = (window.AGUAFIX_API_URL || "").replace(/\/+$/, "");
const SESSION_KEY = "aguafix_user";
const SEVERITY = { low: "Baja", medium: "Media", high: "Alta" };
const $ = (id) => document.getElementById(id);

// --- La API debe ser la publicada, no localhost ---
if (!API || /localhost|127\.0\.0\.1/.test(API)) {
  const w = $("config-warning");
  w.textContent = "Configura la URL de la API publicada (dominio de No-IP) en config.js";
  w.hidden = false;
}

// Los errores de Nest llegan como { message: string | string[] }
async function request(path, options = {}) {
  const res = await fetch(API + path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data.message) ? data.message.join(". ") : data.message;
    throw new Error(msg || "Error " + res.status);
  }
  return data;
}

// --- Sesion ---
const getUser = () => JSON.parse(localStorage.getItem(SESSION_KEY) || "null");

function render() {
  const user = getUser();
  $("auth-view").hidden = !!user;
  $("reports-view").hidden = !user;
  $("session").hidden = !user;
  if (user) {
    $("user-name").textContent = user.name;
    loadReports();
  }
}

// --- Registro y login ---
$("tab-login").onclick = () => switchTab(true);
$("tab-register").onclick = () => switchTab(false);

function switchTab(login) {
  $("login-form").hidden = !login;
  $("register-form").hidden = login;
  $("tab-login").classList.toggle("active", login);
  $("tab-register").classList.toggle("active", !login);
  $("auth-message").textContent = "";
}

function jsonBody(form) {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(new FormData(form))),
  };
}

// Inicio de sesion con bloqueo temporal del boton
$("login-form").onsubmit = async (e) => {
  e.preventDefault();

  const form = e.target;
  const btn = form.querySelector("button");
  const msg = $("auth-message");

  if (btn.disabled) return;

  btn.disabled = true;
  msg.className = "";
  msg.textContent = "Iniciando sesión...";

  try {
    const user = await request("/auth/login", jsonBody(form));
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    form.reset();
    msg.textContent = "";
    render();
  } catch (err) {
    msg.className = "error";
    msg.textContent = err.message;
  } finally {
    btn.disabled = false;
  }
};

// Registro con bloqueo temporal del boton
$("register-form").onsubmit = async (e) => {
  e.preventDefault();

  const form = e.target;
  const btn = form.querySelector("button");
  const msg = $("auth-message");

  if (btn.disabled) return;

  btn.disabled = true;
  msg.className = "";
  msg.textContent = "Creando cuenta...";

  try {
    await request("/auth/register", jsonBody(form));
    form.reset();
    switchTab(true);
    msg.className = "ok";
    msg.textContent = "Cuenta creada. Ahora inicia sesión.";
  } catch (err) {
    msg.className = "error";
    msg.textContent = err.message;
  } finally {
    btn.disabled = false;
  }
};

$("logout").onclick = () => {
  localStorage.removeItem(SESSION_KEY);
  render();
};

// --- Reportes ---
$("report-form").onsubmit = async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector("button");
  const msg = $("report-message");

  btn.disabled = true;
  msg.className = "";
  msg.textContent = "Enviando...";

  try {
    // multipart/form-data: el navegador pone el boundary, no se fija Content-Type
    await request("/reports", {
      method: "POST",
      body: new FormData(e.target)
    });

    e.target.reset();
    msg.className = "ok";
    msg.textContent = "Reporte enviado. ¡Gracias!";
    loadReports();
  } catch (err) {
    msg.className = "error";
    msg.textContent = err.message;
  } finally {
    btn.disabled = false;
  }
};

async function loadReports() {
  const list = $("reports-list");
  list.textContent = "Cargando...";

  try {
    const reports = await request("/reports");
    list.textContent = reports.length ? "" : "Aun no hay reportes.";
    reports.forEach((r) => list.appendChild(card(r)));
  } catch (err) {
    list.textContent = err.message;
  }
}

// Se construye con textContent (nunca innerHTML) para evitar XSS
function card(r) {
  const el = document.createElement("article");
  el.className = "report";

  const img = document.createElement("img");
  img.alt = "Foto de la fuga";
  img.src = r.photoUrl;
  el.appendChild(img);

  const body = document.createElement("div");
  body.className = "body";

  const badge = document.createElement("span");
  badge.className = "badge " + r.severity;
  badge.textContent = SEVERITY[r.severity] || r.severity;

  const address = document.createElement("strong");
  address.textContent = " " + r.address;

  const desc = document.createElement("p");
  desc.textContent = r.description;

  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = new Date(r.createdAt).toLocaleString("es-MX") + " · Tel. " + r.reporterPhone;

  body.append(badge, address, desc, meta);
  el.appendChild(body);
  return el;
}

render();
