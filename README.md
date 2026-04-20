## 📡 Página — Zonas WiFi Gratuitas

Mapa interactivo de las zonas WiFi gratuitas del departamento del **Atlántico**, Colombia, utilizando datos abiertos del gobierno nacional.

### 🔗 API utilizada

```
https://www.datos.gov.co/resource/fuc7-rp4q.json
```

Fuente: **Datos Abiertos Colombia** — Portal oficial del gobierno colombiano.

### 📦 Estructura del JSON

```json
{
  "codigo": "DS-02413574",
  "municipio": "BARRANQUILLA",
  "subregion": "METROPOLITANA",
  "corregimiento": "BARRANQUILLA",
  "direccion": "Cl. 48 Cra. 45",
  "ubicacion": "CUBO DE CRISTAL - PLAZA DE LA PAZ",
  "coordenada": "10.987854, -74.787914",
  "url": "https://goo.gl/maps/xFDtwmoSGdGmtPX9A"
}
```

### 🗺️ Mapa interactivo

El mapa utiliza **Leaflet.js** con tiles de **OpenStreetMap**. Cada zona WiFi se representa con un marcador personalizado. Al hacer clic en un marcador se muestra un popup con:

- Nombre de la zona
- Dirección
- Municipio y subregión
- Botón para ver el detalle completo

### ✨ Funcionalidades

- **Mapa interactivo** centrado en el Atlántico con todos los puntos WiFi
- **Tarjetas laterales** sincronizadas con el mapa
- **Búsqueda** por nombre, municipio, corregimiento o dirección
- **Filtro por municipio** (se llena dinámicamente desde la API)
- **Filtro por subregión**: Metropolitana, Centro, Sur, Costera, Oriental
- **Modal de detalle** con minimap integrado, coordenadas y enlace a Google Maps
- **Vista lista** — cambia a cuadrícula expandida sin mapa
- **Estadísticas** en el header: total de zonas, municipios, subregiones y puntos con GPS

### 📊 Datos cubiertos

| Subregión | Municipios incluidos |
|---|---|
| Metropolitana | Barranquilla, Soledad, Malambo, Puerto Colombia, Galapa |
| Centro | Baranoa, Sabanalarga, Luruaco, Polonuevo, Usiacurí |
| Sur | Campo de la Cruz, Candelaria, Manatí, Repelón, Santa Lucía, Suan |
| Oriental | Palmar de Varela, Ponedera, Sabanagrande, Santo Tomás |
| Costera | Juan de Acosta, Piojó, Tubará |

<img width="1884" height="912" alt="image" src="https://github.com/user-attachments/assets/e174a5b9-593f-4aaf-9039-e29534468ff7" />
