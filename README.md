# GACI — Gestión Automatizada de Costos de Importación

Plataforma desarrollada para TECNASA que permite estimar y gestionar los costos de importación, facilitando la creación de cotizaciones y la toma de decisiones de los equipos comercial y de operaciones.

## Funcionalidades

- **Cotizaciones:** creación, consulta y comparación de escenarios de importación.
- **Costos logísticos:** estimación de fletes aéreos y marítimos.
- **Agente aduanero:** cálculo de honorarios, almacenaje, supervisión y flete terrestre.
- **Productos:** gestión de productos y cálculo de peso y volumen.
- **Datos maestros:** administración de clientes, proveedores, países, monedas y pallets.
- **Tarifas:** gestión de consolidores y agentes aduaneros.
- **Tipos de cambio:** consulta de referencia del Banco Central de Honduras.
- **Usuarios y roles:** administración de permisos y acceso.
- **Tomás:** asistente de ayuda para consultar conceptos y aprender a utilizar GACI.

## Tecnologías

| Tecnología | Uso |
|---|---|
| React | Interfaz de usuario |
| TypeScript | Tipado del código |
| Vite | Desarrollo y compilación |
| Tailwind CSS | Diseño de interfaces |
| React Router | Navegación |
| TanStack Query | Gestión de consultas a la API |
| Zustand | Estado global |
| React Hook Form | Formularios |
| Zod | Validación de datos |
| Lucide React | Iconos |

## Requisitos

- Node.js compatible con la versión de Vite del proyecto.
- pnpm.
- API de GACI disponible.

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/jdrg7/GACIF.git
cd GACIF
```

### 2. Instalar dependencias

```bash
pnpm install
```

### 3. Configurar el entorno

Crea un archivo `.env` tomando como referencia `.env.example`.

```env
VITE_API_URL=http://localhost:3000/api
```

### 4. Iniciar el frontend

```bash
pnpm dev
```

Abre la dirección que indique Vite en la terminal.

## Comandos disponibles

| Comando | Descripción |
|---|---|
| `pnpm dev` | Inicia el servidor de desarrollo |
| `pnpm build` | Genera la compilación de producción |
| `pnpm typecheck` | Revisa los tipos de TypeScript |
| `pnpm lint` | Analiza el código |
| `pnpm preview` | Vista previa de la compilación |

## Estructura del proyecto

```text
src/
├── components/   # Componentes reutilizables
├── features/     # Funcionalidades organizadas por módulo
├── pages/        # Páginas de la aplicación
├── router/       # Rutas y permisos
├── services/     # Comunicación con la API
├── store/        # Estado global
├── types/        # Tipos de datos
└── utils/        # Utilidades

public/
├── fonts/        # Tipografía corporativa
└── images/       # Logotipos e ilustraciones
```

## Sistema de diseño

GACI utiliza una identidad visual basada en los colores corporativos de TECNASA.

| Color | Código |
|---|---|
| Verde corporativo | `#D9F7D2` |
| Gris corporativo | `#B3B7B4` |
| Negro de apoyo | `#1D1D1D` |

La interfaz utiliza la tipografía Now y contempla distintos tamaños de pantalla.

## Repositorio relacionado

- [GACI API](https://github.com/jdrg7/GACI)

## Seguridad

Las credenciales y claves de servicios externos deben mantenerse en archivos de entorno privados.

## Proyecto

**GACI**  
Gestión Automatizada de Costos de Importación  
**TECNASA Honduras**
