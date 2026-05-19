# 📁 Estructura del Proyecto — Tukuna Front

## Visión General

```
adm-front-funcionalidades-tukuna/
├── public/                      # Archivos estáticos (index.html, favicon)
├── src/                         # Código fuente principal
│   ├── api-router/              # Mapeo centralizado de rutas API
│   ├── actions/                 # Acciones Redux legacy
│   ├── classes/                 # Clases auxiliares (ej: AutomaticDebit)
│   ├── components/              # ★ Componentes de la aplicación
│   │   ├── commons/             # Componentes reutilizables transversales
│   │   ├── configurations/      # Componente de configuración de DataSource
│   │   ├── shared/              # Componentes compartidos (combos, fechas, etc.)
│   │   ├── vitalcard/           # ★ Módulos funcionales del negocio (47 módulos)
│   │   └── websocket-client/    # Cliente WebSocket global
│   ├── configuration/           # Config de la app (commons, menú, DB seleccionada)
│   ├── dashboard/               # Componentes del Dashboard principal
│   ├── i18n/                    # Archivos de internacionalización (es.js, en.js)
│   ├── images/                  # Imágenes y assets
│   ├── layout/                  # Layout global (AppBar, Menu, Login, Sub-Menú)
│   ├── providers/               # Providers de react-admin (auth, data, i18n)
│   ├── services/                # Servicios HTTP (auth-service, simpleGet/Post)
│   ├── tools/                   # Utilidades (fechas, parseo, validaciones)
│   ├── App.js                   # Componente raíz (<Admin> de react-admin)
│   ├── routes.js                # Definición de rutas personalizadas
│   ├── index.js                 # Punto de entrada React
│   ├── themeReducer.js          # Reducer para tema claro/oscuro
│   └── setupProxy.js            # Proxy de desarrollo
├── Dockerfile                   # Imagen Docker (Node 14)
├── azure-pipelines.yml          # Pipeline CI/CD
├── package.json                 # Dependencias y scripts
└── .eslintrc                    # Configuración de linting
```

---

## Detalle de Directorios Clave

### `src/components/vitalcard/` — Módulos de Negocio

Cada subdirectorio representa un **módulo funcional** independiente. Existen **47 módulos**:

| Categoría | Módulos |
|---|---|
| **Clientes & Tarjetas** | `client`, `modifycards`, `process` |
| **Cuentas & Contabilidad** | `accounts`, `account-entries`, `accountsreceivable`, `reportbalance` |
| **Pagos** | `payments`, `cxcpayments`, `digitalpayment`, `bdpayments` |
| **Estados de cuenta** | `statement`, `customeraccountstatements` |
| **Débitos automáticos** | `automaticdebit` |
| **Vales** | `tpvales`, `vouchersmanual`, `automatic-vales` |
| **Farmacias** | `differencerecord`, `cashdifferences`, `pharmacyseats`, `closebox` |
| **Recaps** | `recaps`, `recaps-query`, `recapsrabase`, `recapsre` |
| **Empleados** | `employees`, `empleados-franquicias` |
| **Telefonía** | `telephony`, `paramservtlf` |
| **Reportes** | `backreport`, `documentreprint`, `mreports` |
| **Depósitos** | `deposits`, `inDepositos` |
| **Conciliaciones** | `conciliaciones/reprocess`, `conciliaciones/quota`, `conciliaciones/locks` |
| **Configuraciones** | `faparametrizacionitemsfyb`, `adestablishment`, `incf`, `inci`, `inTF` |
| **Presupuesto** | `budget`, `bulletins` |
| **Impresión** | `reprint` |
| **Consulta de documentos** | `consultdocument` |
| **Procesos asíncronos** | `async-process` |
| **Administración** | `admin/users`, `admin/pages`, `admin/roles`, `admin/reports` |
| **PDFs** | `PDFViewer` |

### `src/components/commons/` — Componentes Reutilizables

```
commons/
├── branchcompany/       # Selector de sucursal/empresa (diálogo compartido)
├── outlinediv/          # Contenedor visual con borde
├── pdf-methods/         # Métodos para manejo de PDFs
└── privateroutes/       # PrivateRoute: guardia de autenticación/permisos
```

### `src/components/shared/` — Componentes Compartidos

```
shared/
├── ComboSelect/                     # Select genérico
├── DateComponent/                   # Selector de fecha reutilizable
├── SelectOptionsComponent/          # Opciones de select
├── PDFViewer/                       # Visor de PDF compartido
├── business/                        # Slice y lógica de empresas
├── centroCostos/                    # Slice y lógica de centros de costos
├── outines/                         # Componentes de outline
├── HleperTextItenput.js             # Input con texto de ayuda
├── NumberAsDay.js                   # Conversión número → día
└── StringOrNumberToCheckboxField.js # Campo checkbox personalizado
```

### `src/providers/` — Providers de react-admin

| Archivo | Función |
|---|---|
| `authProvider.js` | Autenticación: login (JWT en localStorage), logout, checkAuth, permisos |
| `dataProvider.js` | CRUD: getList, getOne, create, update, delete — usa `api-router` para resolver endpoints |
| `i18nProvider.js` | Internacionalización: español (predeterminado) e inglés |

### `src/api-router/api-router.js` — Router Centralizado de API

Archivo **crítico** (~566 líneas) que:
- Define **400+ constantes** para todas las rutas del backend (`/tukuna-api/...`)
- Mapea **nombre de recurso** → **URL de API** (`resourcesToApi`)
- Mapea **nombre de recurso** → **clave de respuesta JSON** (`resourcesResponse`)

### `src/layout/` — Layout y Navegación

| Archivo | Función |
|---|---|
| `Layout.js` | Layout principal (wrapper de react-admin) |
| `AppBar.js` | Barra superior personalizada |
| `Login.js` | Página de login con formulario y capcha |
| `Menu.js` | Menú lateral dinámico (3 niveles, basado en permisos del backend) |
| `SubMenu.js` | Componente de sub-menú colapsable |
| `MenuIconMapping.js` | Mapeo de nombres de ícono → componentes Material UI |
| `MenuSlice.js` | Estado Redux del menú |
| `themes.js` | Definiciones de tema claro y oscuro |

---

## Patrón de un Módulo Funcional

Cada módulo dentro de `vitalcard/` típicamente contiene:

```
modulo/
├── index.js              # Exporta { list, create, edit, show, icon }
├── ModuloList.js         # Vista de listado (react-admin <List>)
├── ModuloCreate.js       # Vista de creación (formularios)
├── ModuloShow.js         # Vista de detalle
├── ModuloSlice.js        # Slice Redux (estado local del módulo)
├── main.js               # Componente principal (en módulos más nuevos)
├── TabsView.js           # Vista con pestañas (en módulos con sub-vistas)
└── dialogs/              # Diálogos modales del módulo
    └── DialogXxx.js
```

> **Nota:** No todos los módulos siguen exactamente este patrón. Los más antiguos pueden tener variaciones.
