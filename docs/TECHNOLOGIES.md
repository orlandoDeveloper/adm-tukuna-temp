# 🛠️ Stack Tecnológico — Tukuna Front

## Core

| Tecnología | Versión | Propósito |
|---|---|---|
| **React** | 17.0.1 | Biblioteca UI principal |
| **react-admin** | 3.12.2 | Framework de admin (CRUD, providers, layout) |
| **react-scripts (CRA)** | 4.0.2 | Build tooling (Create React App) |
| **React Router DOM** | 5.2.0 | Enrutamiento SPA |
| **Node.js** | 14 (Docker / CI) | Runtime de servidor y build |

## UI & Estilos

| Tecnología | Versión | Propósito |
|---|---|---|
| **Material UI Core** | 4.11.3 | Sistema de componentes UI |
| **Material UI Icons** | 4.11.2 | Iconografía |
| **Material UI Lab** | 4.0.0-alpha.57 | Componentes experimentales (Autocomplete, etc.) |
| **Material UI Pickers** | 3.3.10 | Selectores de fecha/hora |
| **notistack** | 1.0.5 | Notificaciones tipo snackbar |
| **react-toastify** | 7.0.3 | Notificaciones toast alternativas |

## Estado & Datos

| Tecnología | Versión | Propósito |
|---|---|---|
| **Redux** (vía react-admin) | — | Store global de estado |
| **@reduxjs/toolkit** | 1.5.1 | Slices de Redux simplificados |
| **react-redux** | 7.2.3 | Binding React ↔ Redux |
| **redux-saga** | 1.1.3 | Efectos secundarios asincrónicos |
| **react-final-form** | 6.5.2 | Manejo de formularios |

## Comunicación con Backend

| Tecnología | Versión | Propósito |
|---|---|---|
| **axios** | 0.21.1 | Cliente HTTP para peticiones REST |
| **http-proxy-middleware** | 2.0.1 | Proxy de desarrollo hacia el backend |
| **socket.io-client** | 4.0.0 | WebSocket para comunicación en tiempo real |
| **react-stomp** | 5.1.0 | Cliente STOMP sobre WebSocket |

## Internacionalización

| Tecnología | Versión | Propósito |
|---|---|---|
| **ra-i18n-polyglot** | 3.12.2 | Motor i18n de react-admin |
| **ra-language-english** | 3.12.5 | Traducciones base en inglés |
| **@blackbox-vision/ra-language-spanish** | 3.12.1 | Traducciones base en español |

## Utilidades

| Tecnología | Versión | Propósito |
|---|---|---|
| **moment** / **moment-timezone** | 2.29.1 / 0.5.33 | Manejo de fechas y zonas horarias |
| **date-fns** | 2.19.0 | Funciones de fecha alternativas |
| **lodash** | 4.17.20 | Utilidades generales |
| **xlsx** | 0.17.2 | Generación/lectura de archivos Excel |
| **file-saver** | 2.0.5 | Descarga de archivos en el navegador |
| **jsonexport** | 3.2.0 | Exportación de datos a CSV/JSON |
| **pdf-merger-js** | 4.1.0 | Combinación de PDFs |
| **@react-pdf-viewer** | 2.4.1 | Visualización de PDFs en el navegador |
| **validator** | 13.7.0 | Validación de strings (emails, URLs, etc.) |
| **query-string** | 6.14.0 | Parseo de query params |
| **universal-cookie** | 4.0.4 | Manejo de cookies |

## Calidad de Código

| Tecnología | Versión | Propósito |
|---|---|---|
| **ESLint** | 7.20.0 | Análisis estático de código |
| **eslint-config-airbnb** | 18.2.1 | Reglas de estilo Airbnb |
| **Prettier** | 2.2.1 | Formateo automático de código |
| **babel-eslint** | 10.1.0 | Parser de ESLint para sintaxis moderna |

## Infraestructura & CI/CD

| Tecnología | Propósito |
|---|---|
| **Docker** (Node 14, TZ=America/Guayaquil) | Contenerización de la aplicación |
| **Azure Pipelines** | CI/CD: build, análisis con SonarCloud |
| **SonarCloud** | Análisis de calidad y cobertura de código |
| **Git** | Control de versiones |

## Variables de Entorno

| Variable | Desarrollo | Descripción |
|---|---|---|
| `REACT_APP_API_URL` | `/tukuna-api` | Prefijo de la API backend |
| `REACT_APP_BACKEND_HOST` | `http://localhost:9082` | Host del backend (proxy en desarrollo) |
