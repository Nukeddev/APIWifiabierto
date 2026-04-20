/* ============================================================
   ZONAS WIFI ATLÁNTICO — wifi_app.js
   API: https://www.datos.gov.co/resource/fuc7-rp4q.json
   Campos: codigo, municipio, subregion, corregimiento,
           direccion, ubicacion, coordenada, url
   ============================================================ */

const API_URL = "https://www.datos.gov.co/resource/fuc7-rp4q.json?$limit=5000";

let allData    = [];
let filtered   = [];
let map        = null;
let markers    = {};
let activeCard = null;
let miniMap    = null;
let currentView = "mapa";

/* ============================================================
   INIT
   ============================================================ */
window.addEventListener("DOMContentLoaded", () => {
  initMap();
  loadData();
  setupListeners();
});

/* ============================================================
   MAP
   ============================================================ */
function initMap() {
  map = L.map("map", {
    center: [10.75, -74.90],
    zoom: 9,
    zoomControl: true,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>',
    maxZoom: 19,
  }).addTo(map);
}

function createMarkerIcon(active) {
  return L.divIcon({
    className: "",
    html: `<div style="
      width:28px;height:28px;
      background:${active ? "#16a34a" : "#2563eb"};
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      border:2.5px solid #fff;
      box-shadow:0 2px 8px rgba(0,0,0,0.2);
      display:flex;align-items:center;justify-content:center;
    "><span style="transform:rotate(45deg);font-size:12px;line-height:1">📶</span></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
  });
}

function addMarkersToMap(data) {
  Object.values(markers).forEach(m => map.removeLayer(m));
  markers = {};

  data.forEach(item => {
    const coords = getCoords(item);
    if (!coords) return;

    const marker = L.marker([coords.lat, coords.lng], {
      icon: createMarkerIcon(false),
    });

    const popup = L.popup({ closeButton: false, offset: [0, -10] }).setContent(`
      <div class="popup-content">
        <div class="popup-name">${clean(item.ubicacion)}</div>
        <div class="popup-addr">${clean(item.direccion)}</div>
        <div class="popup-chips">
          <span class="popup-chip blue">${clean(item.municipio)}</span>
          <span class="popup-chip green">${clean(item.subregion)}</span>
        </div>
        <button class="popup-btn" onclick="openModal('${item.codigo}')">Ver detalle →</button>
      </div>
    `);

    marker.bindPopup(popup);
    marker.on("click", () => highlightCard(item.codigo));

    markers[item.codigo] = marker;
    marker.addTo(map);
  });
}

function flyToMarker(codigo) {
  const marker = markers[codigo];
  if (!marker) return;
  map.flyTo(marker.getLatLng(), 15, { animate: true, duration: 0.8 });
  setTimeout(() => marker.openPopup(), 900);
}

function getCoords(item) {
  try {
    if (item.coordenada) {
      const parts = item.coordenada.split(",");
      if (parts.length === 2) {
        const lat = parseFloat(parts[0].trim());
        const lng = parseFloat(parts[1].trim());
        if (isFinite(lat) && isFinite(lng) && Math.abs(lat) < 90 && Math.abs(lng) < 180) {
          return { lat, lng };
        }
      }
    }
  } catch (e) {}
  return null;
}

/* ============================================================
   DATA
   ============================================================ */
async function loadData() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("HTTP " + res.status);
    allData = await res.json();

    filtered = [...allData];
    populateFilters();
    updateHeaderStats();
    renderCards();
    addMarkersToMap(allData);

    document.getElementById("loadingState").style.display = "none";
    document.getElementById("resultsCount").textContent = allData.length + " zonas";
  } catch (err) {
    document.getElementById("loadingState").innerHTML =
      `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
       <p style="color:#dc2626;font-weight:500">Error al cargar datos</p>
       <p style="font-size:12px;color:#9ca3af">${err.message}</p>`;
  }
}

/* ============================================================
   FILTERS
   ============================================================ */
function populateFilters() {
  // Municipios in first select
  const municipios = [...new Set(allData.map(d => d.municipio).filter(Boolean))].sort();
  const sel = document.getElementById("veredaFilter");
  sel.innerHTML = '<option value="">Todos los municipios</option>';
  municipios.forEach(v => {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = capitalize(v.toLowerCase());
    sel.appendChild(opt);
  });

  // Subregiones in second select
  const subregiones = [...new Set(allData.map(d => d.subregion).filter(Boolean))].sort();
  const sel2 = document.getElementById("velocidadFilter");
  sel2.innerHTML = '<option value="">Todas las subregiones</option>';
  subregiones.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s;
    opt.textContent = capitalize(s.toLowerCase());
    sel2.appendChild(opt);
  });
}

function setupListeners() {
  let timer;
  document.getElementById("searchInput").addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(applyFilters, 300);
  });
  document.getElementById("veredaFilter").addEventListener("change", applyFilters);
  document.getElementById("velocidadFilter").addEventListener("change", applyFilters);

  document.getElementById("modalClose").addEventListener("click", closeModal);
  document.getElementById("modalBg").addEventListener("click", e => {
    if (e.target === document.getElementById("modalBg")) closeModal();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
}

function applyFilters() {
  const q          = document.getElementById("searchInput").value.toLowerCase().trim();
  const municipio  = document.getElementById("veredaFilter").value;
  const subregion  = document.getElementById("velocidadFilter").value;

  filtered = allData.filter(item => {
    const matchQ = !q ||
      (item.ubicacion     || "").toLowerCase().includes(q) ||
      (item.direccion     || "").toLowerCase().includes(q) ||
      (item.municipio     || "").toLowerCase().includes(q) ||
      (item.corregimiento || "").toLowerCase().includes(q) ||
      (item.codigo        || "").toLowerCase().includes(q);

    const matchM = !municipio  || item.municipio  === municipio;
    const matchS = !subregion  || item.subregion  === subregion;

    return matchQ && matchM && matchS;
  });

  renderCards();
  addMarkersToMap(filtered);
  document.getElementById("resultsCount").textContent =
    filtered.length + " de " + allData.length + " zonas";
}

/* ============================================================
   STATS
   ============================================================ */
function updateHeaderStats() {
  const municipios  = new Set(allData.map(d => d.municipio).filter(Boolean)).size;
  const subregiones = new Set(allData.map(d => d.subregion).filter(Boolean)).size;
  const conGPS      = allData.filter(d => getCoords(d)).length;

  document.getElementById("hTotal").textContent    = allData.length.toLocaleString();
  document.getElementById("hVeredas").textContent  = municipios;
  document.getElementById("hAPs").textContent      = subregiones;
  document.getElementById("hUsuarios").textContent = conGPS;

  // Update labels
  const labels = document.querySelectorAll(".hstat small");
  if (labels[0]) labels[0].textContent = "Zonas";
  if (labels[1]) labels[1].textContent = "Municipios";
  if (labels[2]) labels[2].textContent = "Subregiones";
  if (labels[3]) labels[3].textContent = "Con GPS";
}

/* ============================================================
   CARDS
   ============================================================ */
function renderCards() {
  const grid      = document.getElementById("cardsGrid");
  const noResults = document.getElementById("noResults");

  if (!filtered.length) {
    grid.innerHTML = "";
    noResults.style.display = "flex";
    return;
  }
  noResults.style.display = "none";

  grid.innerHTML = filtered.map(item => {
    const hasCoords = !!getCoords(item);

    return `
      <div class="wifi-card" id="card-${item.codigo}" onclick="cardClick('${item.codigo}')">
        <div class="card-top">
          <div class="card-icon">📶</div>
          <div class="card-title">
            <div class="card-name">${clean(item.ubicacion)}</div>
            <div class="card-vereda">${clean(item.municipio)} · ${clean(item.corregimiento)}</div>
          </div>
          <div class="card-no" style="font-size:10px;max-width:80px;text-align:right;word-break:break-all">${clean(item.codigo)}</div>
        </div>
        <div class="card-addr">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          ${clean(item.direccion)}
        </div>
        <div class="card-chips">
          <span class="chip chip-blue">${clean(item.subregion)}</span>
          ${hasCoords ? '<span class="chip chip-green">📍 GPS</span>' : '<span class="chip chip-gray">Sin GPS</span>'}
          ${item.url ? '<span class="chip chip-amber">🗺 Maps</span>' : ""}
        </div>
      </div>`;
  }).join("");
}

function cardClick(codigo) {
  highlightCard(codigo);
  if (currentView === "mapa") flyToMarker(codigo);
}

function highlightCard(codigo) {
  if (activeCard) {
    const prev = document.getElementById("card-" + activeCard);
    if (prev) prev.classList.remove("highlighted");
  }
  activeCard = codigo;
  const card = document.getElementById("card-" + codigo);
  if (card) {
    card.classList.add("highlighted");
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

/* ============================================================
   VIEW SWITCH
   ============================================================ */
function switchView(view) {
  currentView = view;
  const layout   = document.getElementById("mainLayout");
  const btnMapa  = document.getElementById("btnMapa");
  const btnLista = document.getElementById("btnLista");

  if (view === "lista") {
    layout.classList.add("list-view");
    btnLista.classList.add("active");
    btnMapa.classList.remove("active");
  } else {
    layout.classList.remove("list-view");
    btnMapa.classList.add("active");
    btnLista.classList.remove("active");
    setTimeout(() => map && map.invalidateSize(), 100);
  }
}

/* ============================================================
   MODAL
   ============================================================ */
function openModal(codigo) {
  const item = allData.find(d => d.codigo === String(codigo));
  if (!item) return;

  const coords = getCoords(item);

  document.getElementById("modalBody").innerHTML = `
    <div class="modal-hero">
      <span class="modal-hero-icon">📶</span>
      <h2>${clean(item.ubicacion)}</h2>
      <div class="modal-hero-sub">${clean(item.municipio)} · ${clean(item.corregimiento)}, Atlántico</div>
    </div>
    <div class="modal-body">

      <div class="modal-section">
        <div class="modal-section-title">Ubicación</div>
        <div class="modal-addr-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          ${clean(item.direccion)}
        </div>
        ${coords ? `<div class="modal-map-mini" id="miniMapContainer"></div>` : ""}
      </div>

      <div class="modal-section">
        <div class="modal-section-title">Información</div>
        <div class="modal-props">
          <div class="prop-item">
            <div class="prop-label">Código</div>
            <div class="prop-value" style="font-size:12px">${clean(item.codigo)}</div>
          </div>
          <div class="prop-item">
            <div class="prop-label">Municipio</div>
            <div class="prop-value">${clean(item.municipio)}</div>
          </div>
          <div class="prop-item">
            <div class="prop-label">Corregimiento</div>
            <div class="prop-value">${clean(item.corregimiento)}</div>
          </div>
          <div class="prop-item">
            <div class="prop-label">Subregión</div>
            <div class="prop-value">${clean(item.subregion)}</div>
          </div>
          ${coords ? `
          <div class="prop-item">
            <div class="prop-label">Latitud</div>
            <div class="prop-value">${coords.lat.toFixed(6)}</div>
          </div>
          <div class="prop-item">
            <div class="prop-label">Longitud</div>
            <div class="prop-value">${coords.lng.toFixed(6)}</div>
          </div>` : ""}
        </div>
      </div>

      <div class="modal-section">
        <div class="modal-section-title">Acceso</div>
        <div class="modal-chips">
          <span class="chip chip-green">✓ WiFi Gratuito</span>
          <span class="chip chip-blue">${clean(item.subregion)}</span>
          ${item.url ? `<a href="${item.url}" target="_blank" rel="noopener" style="text-decoration:none">
            <span class="chip chip-amber">🗺 Ver en Google Maps</span>
          </a>` : ""}
        </div>
      </div>

    </div>`;

  document.getElementById("modalBg").classList.add("open");

  if (coords) {
    setTimeout(() => {
      const container = document.getElementById("miniMapContainer");
      if (!container || miniMap) return;
      miniMap = L.map("miniMapContainer", {
        center: [coords.lat, coords.lng],
        zoom: 15,
        zoomControl: false,
        dragging: false,
        scrollWheelZoom: false,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(miniMap);
      L.marker([coords.lat, coords.lng], { icon: createMarkerIcon(true) }).addTo(miniMap);
    }, 100);
  }
}

function closeModal() {
  document.getElementById("modalBg").classList.remove("open");
  if (miniMap) { miniMap.remove(); miniMap = null; }
}

/* ============================================================
   UTILS
   ============================================================ */
function clean(str) {
  if (!str) return "—";
  return String(str)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;")
    .replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
