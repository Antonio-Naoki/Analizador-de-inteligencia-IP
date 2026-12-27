# Analizador de Inteligencia IP

Aplicación web OSINT para analizar direcciones IPv4 e IPv6 mediante fuentes públicas de inteligencia. Centraliza reputación, amenazas, geolocalización, DNS, WHOIS, sistemas autónomos y puertos en una interfaz responsive, bilingüe y orientada a la lectura de resultados.

## Características

- **Inteligencia de amenazas:** puntuación agregada, nivel de riesgo, detecciones y estado de la IP.
- **Fuentes integradas:** AbuseIPDB, VirusTotal, IPQualityScore y AlienVault OTX.
- **Información de red:** registros A, AAAA, MX, NS, TXT, CNAME, DNS inverso, WHOIS y ASN.
- **Geolocalización:** país, ciudad, región, código postal, zona horaria, coordenadas, ISP y enlace a Google Maps.
- **Análisis de puertos:** puertos abiertos, servicios, vulnerabilidades conocidas y clasificación de riesgo mediante Shodan.
- **Exportación:** reportes en JSON, CSV, PDF y Markdown.
- **Interfaz ES/EN:** español por defecto, selector de inglés y preferencia guardada en el navegador.
- **Temas:** modo oscuro y claro con persistencia local.
- **Diseño responsive:** globo de red SVG animado, estados de carga, historial de búsquedas y controles adaptados a móvil.
- **Accesibilidad:** navegación por teclado, etiquetas accesibles y respeto a la preferencia de movimiento reducido.

## Tecnologías

### Frontend

- React 18 y TypeScript
- Vite
- Tailwind CSS y CSS personalizado
- Lucide React
- jsPDF y jsPDF-AutoTable

### Backend

- Node.js y Express
- TypeScript ejecutado con tsx
- Axios
- NodeCache
- Express Rate Limit
- whois-json y el módulo DNS de Node.js

## Requisitos

- Node.js 18 o superior
- npm 9 o superior

## Inicio rápido

1. Clona el repositorio:

   ```bash
   git clone https://github.com/Antonio-Naoki/Analizador-de-inteligencia-IP.git
   cd Analizador-de-inteligencia-IP
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

3. Copia `.env.example` como `.env` y añade tus propias claves de API. Todas son opcionales; sin ellas, la aplicación ofrece un conjunto reducido de datos.

4. Inicia el frontend y el backend:

   ```bash
   npm run dev:full
   ```

5. Abre [http://localhost:5173](http://localhost:5173).

El backend escucha por defecto en [http://localhost:3001](http://localhost:3001) y Vite redirige automáticamente las solicitudes `/api` hacia ese puerto.

## Configuración

Define las claves en `.env`, nunca directamente en el código del frontend:

| Variable | Servicio | Función |
| --- | --- | --- |
| `ABUSEIPDB_API_KEY` | AbuseIPDB | Reportes y puntuación de abuso |
| `VIRUSTOTAL_API_KEY` | VirusTotal | Detecciones y reputación |
| `IPQUALITYSCORE_API_KEY` | IPQualityScore | VPN, proxy, Tor y puntuación de fraude |
| `ALIENVALUT_OTX_API_KEY` | AlienVault OTX | Pulsos e indicadores de compromiso |
| `SHODAN_API_KEY` | Shodan | Puertos, servicios y vulnerabilidades |
| `PORT` | Backend | Puerto del servidor; `3001` por defecto |
| `NODE_ENV` | Backend | Entorno de ejecución |

La variable `ALIENVALUT_OTX_API_KEY` conserva ese nombre por compatibilidad con la configuración actual del servidor.

Para obtener claves, utiliza los sitios oficiales de [AbuseIPDB](https://www.abuseipdb.com/api), [VirusTotal](https://www.virustotal.com/gui/my-apikey), [IPQualityScore](https://www.ipqualityscore.com/create-account), [AlienVault OTX](https://otx.alienvault.com/api) y [Shodan](https://account.shodan.io/).

## Uso

1. Introduce una dirección IPv4 o IPv6 pública, por ejemplo `8.8.8.8`.
2. Pulsa **Analizar IP**.
3. Revisa los paneles de amenazas, información básica, geolocalización, red, DNS, WHOIS y puertos.
4. Utiliza **Exportar reporte** para descargar el resultado en el formato que necesites.
5. Selecciona una búsqueda reciente para volver a introducirla en el formulario.
6. Cambia entre **ES/EN** o entre tema oscuro y claro desde la barra superior.

Las consultas usan el idioma seleccionado para solicitar a IP-API los nombres geográficos disponibles. El historial, el idioma y el tema se guardan localmente en el navegador.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia Vite en modo desarrollo |
| `npm run server` | Inicia el backend con recarga automática |
| `npm run dev:full` | Inicia frontend y backend simultáneamente |
| `npm run build` | Genera la compilación de producción en `dist/` |
| `npm run preview` | Sirve localmente la compilación de producción |
| `npm run lint` | Ejecuta ESLint sobre el proyecto |

## Despliegue en Vercel

El repositorio incluye `api/index.ts` y `vercel.json` para ejecutar el backend Express como una función de Vercel. Las solicitudes `/api/*` se dirigen al mismo dominio HTTPS que el frontend, sin necesidad de configurar una URL externa ni usar el proxy de Vite en producción.

1. Importa el repositorio en Vercel o conecta el proyecto existente.
2. Mantén `npm run build` como comando de compilación y `dist` como directorio de salida del frontend.
3. Configura en **Project Settings → Environment Variables** las claves de API que utilizará el backend.
4. Despliega y comprueba `/api/health` antes de realizar un análisis.

La geolocalización se consulta desde el servidor para evitar solicitudes HTTP bloqueadas por el navegador cuando la web funciona bajo HTTPS.

## API local

| Método | Endpoint | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Comprueba el estado del backend |
| `GET` | `/api/geolocation/:ip?lang=es` | Obtiene geolocalización e ISP mediante el servidor |
| `GET` | `/api/threat-intel/:ip` | Obtiene inteligencia de amenazas |
| `GET` | `/api/network/:ip` | Obtiene DNS, WHOIS y ASN |
| `GET` | `/api/ports/:ip` | Obtiene información de puertos |
| `GET` | `/api/analyze/:ip` | Ejecuta las tres consultas en paralelo |

Las respuestas se almacenan temporalmente en memoria durante 10 minutos para reducir consultas repetidas. Las rutas `/api` tienen un límite de 100 solicitudes por IP cada 15 minutos.

## Estructura del proyecto

```text
Analizador-de-inteligencia-IP/
├── api/
│   └── index.ts                   # Handler serverless para Vercel
├── server/
│   ├── app.ts                     # Aplicación Express, middleware y endpoints
│   ├── server.ts                  # Inicio del servidor local
│   └── services/
│       ├── geolocation.ts         # Geolocalización mediante IP-API
│       ├── threatIntel.ts         # Fuentes de inteligencia de amenazas
│       ├── networkTools.ts        # DNS, WHOIS y ASN
│       └── portScanning.ts        # Integración con Shodan
├── src/
│   ├── App.tsx                    # Página principal y flujo de análisis
│   ├── i18n.ts                    # Traducciones y preferencia de idioma
│   ├── index.css                  # Diseño, responsive y animaciones
│   ├── components/
│   │   ├── NetworkGlobe.tsx       # Globo SVG animado
│   │   ├── ThreatIntelCard.tsx    # Reputación y amenazas
│   │   ├── DnsRecordsTable.tsx    # Tabla de registros DNS
│   │   ├── WhoisInfo.tsx          # Datos WHOIS
│   │   ├── PortVisualization.tsx  # Puertos y servicios
│   │   └── ExportMenu.tsx         # Exportación de reportes
│   └── utils/
│       └── exportHelpers.ts       # Generadores JSON, CSV, PDF y Markdown
├── .env.example                   # Ejemplo de configuración
├── vercel.json                    # Enrutamiento de API en producción
├── package.json
└── LICENSE                        # Licencia MIT
```

## Privacidad y seguridad

- Las claves de API se consumen únicamente en el backend.
- El historial de búsqueda se almacena en `localStorage` del navegador.
- La caché del backend es temporal y se mantiene solo en memoria.
- El proxy de Vite evita configurar CORS manualmente durante el desarrollo.
- Los datos proceden de fuentes externas y su disponibilidad o precisión puede variar.

## Uso responsable

Este proyecto está destinado a investigación OSINT legítima, análisis de infraestructura propia y tareas de seguridad autorizadas. Cumple la normativa aplicable y los términos de uso de cada proveedor. No utilices la herramienta para actividades maliciosas, vigilancia no autorizada o escaneos sin permiso.

## Contribuir

1. Crea un fork del repositorio.
2. Crea una rama para tu cambio: `git checkout -b feature/mi-mejora`.
3. Instala las dependencias y ejecuta las comprobaciones pertinentes.
4. Crea un commit con una descripción clara.
5. Sube la rama y abre un Pull Request.

Para informar de un problema o proponer una mejora, abre un [issue en GitHub](https://github.com/Antonio-Naoki/Analizador-de-inteligencia-IP/issues).

## Licencia

Este proyecto se distribuye bajo la [licencia MIT](LICENSE). Copyright (c) 2026 Antonio-Naoki.
