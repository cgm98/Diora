# Diora

**Organiza tu día. Avanza a tu ritmo.**

Diora reúne tus tareas, rutinas y calendario en un solo lugar para ayudarte a pasar de las ideas a la acción. Ten a la vista lo que importa hoy, construye hábitos y sigue tu progreso día a día.

## Tu día, más claro

### Organiza tus tareas

Anota lo que necesitas hacer, establece prioridades y fechas, y mueve cada tarea según su progreso. De un vistazo puedes identificar lo pendiente y celebrar lo que ya terminaste.

### Construye rutinas que perduren

Crea hábitos diarios o semanales y marca cada cumplimiento. Consulta tus rachas para ver tu constancia y, cuando una actividad deba ir después de otra, establece el orden que tiene sentido para ti.

### Mira el mes completo

El calendario reúne tus tareas con fecha y tus rutinas programadas. Así puedes anticipar tus compromisos y distribuir mejor tu tiempo.

### Hazlo tuyo

Elige entre apariencia clara, oscura o la de tu dispositivo. También puedes plegar el menú para dejar más espacio a lo que estás haciendo.

## Empieza a usarlo

1. Abre Diora en tu navegador una vez que la aplicación esté instalada e iniciada en tu equipo.
2. Crea una tarea con un nombre, una prioridad y, si lo necesitas, una fecha.
3. Añade una rutina y elige cuándo quieres realizarla.
4. Visita el calendario para ver lo que tienes programado.
5. Marca tus avances y vuelve cuando quieras revisar tu progreso.

Diora se ejecuta en tu equipo y guarda allí la información. Esta versión está pensada para uso local en un entorno de confianza; no dispone de inicio de sesión ni de protección de cuentas.

## Stack técnico

- **Backend**: Node.js ≥24, TypeScript, Express 5, `node:sqlite` nativo (sin ORM, sin dependencias de runtime para la capa de datos).
- **Frontend**: Vue 3 + Vite + Pinia + Vue Router.
- **Persistencia**: un único archivo SQLite (`db/diora.db`, WAL activado), inicializado automáticamente al arrancar.
- **Validación**: `zod` en los endpoints de escritura.
- **Tests**: `node:test` nativo, ejecutado con `tsx`.

## Requisitos

- Node.js ≥ 24

## Instalación y ejecución en local

```bash
npm install

# backend + SPA en http://127.0.0.1:3000
npm run dev
```

Para trabajar en el frontend con recarga en caliente, en una segunda terminal (con `npm run dev` corriendo):

```bash
npm run dev:frontend   # Vite en :5173, con proxy de /api hacia :3000
```

### Scripts disponibles

| Script                | Descripción                                                        |
|------------------------|---------------------------------------------------------------------|
| `npm run dev`          | Backend + SPA integrados en `http://127.0.0.1:3000`.                 |
| `npm run dev:frontend` | Vite con HMR en `:5173` (requiere `dev` corriendo aparte).           |
| `npm run build`        | Compila el frontend a `dist/` para producción.                       |
| `npm start`            | Ejecuta el servidor sirviendo el build de producción.                |
| `npm test`             | Corre la suite de tests.                                             |
| `npm run seed`         | Repuebla `db/diora.db` con datos sintéticos de ejemplo.              |

### Variables de entorno

Copia `.env.example` a `.env` y ajusta lo que necesites:

| Variable   | Descripción                              | Valor por defecto |
|------------|-------------------------------------------|--------------------|
| `PORT`     | Puerto HTTP del servidor                  | `3000`             |
| `HOST`     | Host de escucha                           | `127.0.0.1`        |
| `DB_PATH`  | Ruta del archivo SQLite                   | `db/diora.db`      |
| `TZ`       | Zona horaria usada para fechas y rachas   | `America/Lima`     |

## Docker

```bash
docker compose up --build
```

Esto construye la imagen, compila el frontend y expone la aplicación en `http://127.0.0.1:3000`, persistiendo la base de datos en `./db`.

## Multi-tenancy y seguridad

El aislamiento de datos entre usuarios se hace mediante la cabecera HTTP `X-User-Id`, sin autenticación criptográfica. El selector de "Usuario" en la interfaz es solo un identificador, no una sesión autenticada.

> **No expongas el puerto 3000 a redes públicas** sin añadir autenticación real primero.

## Licencia

Diora se distribuye bajo la [licencia MIT](LICENSE).
