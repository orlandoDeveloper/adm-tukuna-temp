# 📖 Guía de Desarrollo — Tukuna Front

## Requisitos Previos

| Requisito | Versión Recomendada |
|---|---|
| **Node.js** | 14.x (obligatorio para compatibilidad con CRA 4) |
| **npm** | 7.x+ |
| **Git** | Última versión estable |
| **Docker** (opcional) | Para ejecución contenerizada |

---

## Instalación y Ejecución Local

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd adm-front-funcionalidades-tukuna

# 2. Instalar dependencias
npm install

# 3. Iniciar en modo desarrollo
npm start
# → Abre http://localhost:3000
# → El proxy redirige /tukuna-api → http://localhost:9082

# 4. Build de producción
npm run build

# 5. Lint
npm run lint

# 6. Format
npm run format
```

### Ejecución con Docker

```bash
docker build -t tukuna-front .
docker run -p 3000:3000 tukuna-front
```

---

## Arquitectura de la Aplicación

```
┌─────────────────────────────────────────────────────────┐
│                      App.js (<Admin>)                   │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐             │
│  │ authProv │  │ dataProv │  │ i18nProv  │  Providers   │
│  └────┬─────┘  └────┬─────┘  └───────────┘             │
│       │              │                                   │
│  ┌────▼──────────────▼─────────────────────┐            │
│  │              Layout + Menu              │            │
│  │    (dinámico basado en permisos)        │            │
│  └─────────────────┬───────────────────────┘            │
│                    │                                     │
│  ┌─────────────────▼───────────────────────┐            │
│  │  routes.js + <Resource> definitions     │            │
│  │  (60+ rutas con PrivateRoute)           │            │
│  └─────────────────┬───────────────────────┘            │
│                    │                                     │
│  ┌─────────────────▼───────────────────────┐            │
│  │  components/vitalcard/*  (47 módulos)   │            │
│  │  Cada módulo: List, Create, Show, Slice │            │
│  └─────────────────┬───────────────────────┘            │
│                    │                                     │
│  ┌─────────────────▼───────────────────────┐            │
│  │         api-router.js                   │            │
│  │  Mapea recurso → endpoint del backend   │            │
│  └─────────────────┬───────────────────────┘            │
│                    │                                     │
│                    ▼                                     │
│            Backend (Java / Spring)                       │
│            http://localhost:9082                         │
└─────────────────────────────────────────────────────────┘
```

---

## Cómo Agregar un Nuevo Módulo Funcional

### Paso 1 — Crear la carpeta del módulo

```
src/components/vitalcard/mi-modulo/
├── index.js
├── MiModuloList.js
├── MiModuloCreate.js    (opcional)
├── MiModuloSlice.js     (si necesita estado Redux propio)
└── main.js              (alternativa a index.js para módulos nuevos)
```

### Paso 2 — Definir los endpoints en `api-router.js`

```javascript
// src/api-router/api-router.js

// Agregar constantes de API
export const MI_MODULO_LIST = `${API_URL}/miModulo/prcListar`;
export const MI_MODULO_DETAIL = `${API_URL}/miModulo/prcDetalle`;

// Agregar al mapeo resourcesToApi
const resourcesToApi = {
    // ... existentes
    miModulo: MI_MODULO_LIST,
};

// Agregar al mapeo resourcesResponse
const resourcesResponse = {
    // ... existentes
    miModulo: 'miModuloData',  // clave del JSON de respuesta
};
```

### Paso 3 — Crear el componente `index.js`

```javascript
// src/components/vitalcard/mi-modulo/index.js
import MiModuloList from './MiModuloList';
import MiModuloIcon from '@material-ui/icons/ViewList';

export default {
    list: MiModuloList,
    icon: MiModuloIcon,
};
```

### Paso 4 — Crear la vista de lista

```javascript
// src/components/vitalcard/mi-modulo/MiModuloList.js
import React from 'react';
import { 
    List, Datagrid, TextField, DateField, 
    useTranslate 
} from 'react-admin';

const MiModuloList = (props) => {
    const translate = useTranslate();
    
    return (
        <List {...props} title={translate('pos.menu.miModulo')}>
            <Datagrid>
                <TextField source="id" />
                <TextField source="nombre" />
                <DateField source="fecha" />
            </Datagrid>
        </List>
    );
};

export default MiModuloList;
```

### Paso 5 — Registrar en `App.js`

```javascript
// src/App.js
import miModulo from './components/vitalcard/mi-modulo';

// Dentro del <Admin>:
<Resource name="miModulo" {...miModulo} />
```

### Paso 6 — Agregar la ruta en `routes.js`

```javascript
// src/routes.js
import MiModuloList from './components/vitalcard/mi-modulo/MiModuloList';

// En el array de rutas:
<PrivateRoute exact path="/mi-modulo" render={() => <MiModuloList />} />,
```

### Paso 7 — Agregar traducciones en `i18n/es.js`

```javascript
// src/i18n/es.js
pos: {
    menu: {
        // agregar:
        miModulo: 'Mi Módulo',
    }
}
```

### Paso 8 — (Opcional) Crear un Slice de Redux

```javascript
// src/components/vitalcard/mi-modulo/MiModuloSlice.js
import { createSlice } from '@reduxjs/toolkit';

const miModuloSlice = createSlice({
    name: 'miModulo',
    initialState: { selected: null, loading: false },
    reducers: {
        setSelected: (state, action) => {
            state.selected = action.payload;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
    },
});

export const { setSelected, setLoading } = miModuloSlice.actions;
export default miModuloSlice.reducer;
```

Luego registrar el reducer en `App.js`:
```javascript
customReducers={{
    // ... existentes
    miModulo: miModuloSlice,
}}
```

---

## Convenciones y Patrones Clave

### Autenticación
- El login devuelve un JWT que se almacena en `localStorage` bajo la key `user`.
- Se genera un UUID de sesión almacenado como `uuid`.
- Los permisos de menú se obtienen del backend y se almacenan en `localStorage` bajo `menu` y `menu-data`.
- Las rutas están protegidas con `<PrivateRoute>` (en `src/components/commons/privateroutes/`).

### Data Provider
- El `dataProvider.js` intercepta todas las operaciones CRUD de react-admin.
- Usa `api-router.js` para resolver la URL real del endpoint.
- El token JWT se adjunta en el header `Authorization: Bearer <token>`.
- La key `supplier` se usa como header adicional para identificar la base de datos/esquema.

### Menú Dinámico
- El menú se construye **dinámicamente** a partir de datos del backend (3 niveles jerárquicos).
- Los datos del menú se guardan en `localStorage` como `menu-data`.
- Los íconos se mapean a través de `MenuIconMapping.js`.

### Internacionalización (i18n)
- El idioma predeterminado es **español**.
- Las traducciones están en `src/i18n/es.js` (~83 KB, muy extenso).
- Se usa polyglot con el patrón `translate('pos.menu.xxx')`.

### Comunicación en Tiempo Real
- Se usa `WebSocketClient` para recibir notificaciones del backend en tiempo real.
- El estado del WebSocket se maneja con `WebSocketClientSlice`.

---

## Estilo de Código

| Regla | Valor |
|---|---|
| **Parser** | babel-eslint |
| **Estilo base** | Airbnb |
| **Indentación** | 4 espacios |
| **Longitud línea** | Máximo 150 caracteres |
| **Prop Types** | Deshabilitado (`react/prop-types: off`) |
| **Console.log** | Warning (no error) |
| **Variables no usadas** | Warning |

### Comandos de calidad
```bash
npm run lint       # ESLint con auto-fix
npm run format     # Prettier format
```

---

## CI/CD (Azure Pipelines)

El pipeline (`azure-pipelines.yml`) se ejecuta en cada push a `main`:

1. **Instala Node.js 14**
2. **Ejecuta `npm install` y `npm run build`**
3. **Analiza con SonarCloud** (organización: `provefarmasa`, proyecto: `Tukuna-front`)

---

## Flujo de Datos Típico

```
1. Usuario navega a /mi-modulo
2. PrivateRoute verifica autenticación (localStorage uuid)
3. react-admin llama dataProvider.getList('miModulo', params)
4. dataProvider consulta api-router.getRoute('miModulo') → URL completa
5. httpClient hace GET con Bearer token + headers de supplier
6. Backend responde JSON: { miModuloData: [...] }
7. dataProvider extrae los datos usando api-router.getResponse('miModulo')
8. react-admin renderiza el <Datagrid> con los datos
```

---

## Troubleshooting

| Problema | Solución |
|---|---|
| `npm install` falla | Verificar Node.js 14.x. Borrar `node_modules` y `package-lock.json`, reinstalar |
| Proxy no funciona | Verificar que `.env.development` tenga las variables correctas y que el backend esté corriendo en el puerto 9082 |
| Menú vacío | Verificar que el usuario tiene permisos asignados en el backend. Revisar `localStorage.menu-data` |
| Error de CORS | El proxy de desarrollo debería manejar CORS. Si persiste, verificar la configuración en `setupProxy.js` |
| Build falla con errores de lint | Ejecutar `npm run lint` para ver y corregir errores |
