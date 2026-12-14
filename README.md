# Laboratorio de Química Virtual — ITSZ Campus Zapopan

Sistema web de nivel maestría para la simulación interactiva de las **7 prácticas
oficiales** del manual de la Academia de Química (Tecnológico Superior de Jalisco,
Campus Zapopan). Incluye tres roles (Administrador, Maestro, Alumno), motor
estocástico anti-plagio, evaluación socrática, analítica de aprendizaje y
recalificación de intentos **en el servidor**.

Este README es la **guía de despliegue en producción**: cómo levantar el sistema,
cómo agregar al usuario administrador y cómo mantenerlo corriendo.

---

## 1. Requisitos

| Componente | Versión | Nota |
|---|---|---|
| Docker + Docker Compose | cualquier versión reciente | **Ruta recomendada** (opción A) |
| — o — Node.js | 20 o superior | Ruta manual (opción B); npm incluido con Node |
| — o — Bun | 1.2 o superior | Alternativa a Node en la opción B |
| RAM | 512 MB libres | El build consume ~1 GB temporalmente |
| Puerto | 3000 | Configurable con `PORT` |

---

## 2. Opción A · Despliegue con Docker (recomendada)

```bash
# 1. Descomprimir el paquete y entrar a la carpeta
cd labquim-virtual

# 2. Crear el .env desde la plantilla (en PowerShell: Copy-Item .env.example .env)
cp .env.example .env

# 3. Generar una clave de sesión propia y dejarla en el .env
#    (abre .env y pega la salida de este comando en JWT_SECRET)
#    En Windows (sin openssl), alternativa con Node:
#      node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
openssl rand -base64 48

# 4. Construir y arrancar (la BD se crea sola en ./db)
#    El build usa npm ci con el package-lock.json incluido:
#    instalación determinista y reproducible.
docker compose up -d --build

# 5. Verificar que responde
curl http://localhost:3000        # → página de inicio de sesión
```

La carpeta `./db` está montada como **volumen**: la base de datos SQLite
sobrevive a reinicios y reconstrucciones del contenedor. Los logs se ven con
`docker compose logs -f labquim`.

> **Base de datos nueva:** no necesitas ejecutar `prisma db push`. En el
> primer arranque, el servidor detecta si faltan tablas y las crea
> automáticamente a partir de `prisma/init.sql` antes de responder el primer
> login. Solo si personalizaras el esquema usarías `npm run db:push`.

---

## 3. Opción B · Despliegue manual (Node.js o Bun)

```bash
# 1. Instalar dependencias
npm install          # (o: bun install)

# 2. Crear el .env desde la plantilla y asignar JWT_SECRET
cp .env.example .env
openssl rand -base64 48   # pega la salida en JWT_SECRET del .env
# Windows: node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"

# 3. Ajustar DATABASE_URL en el .env a una RUTA ABSOLUTA de tu servidor, p. ej.
#    Linux/macOS : file:/opt/labquim/db/custom.db
#    Windows     : file:C:\\labquim\\db\\custom.db

# 4. Crear la base de datos y el cliente Prisma
npm run db:generate
npm run db:push

# 5. Compilar y arrancar en producción
npm run build
npm run start          # (con Bun: npm run start:bun)
```

El servidor escucha en `http://0.0.0.0:3000` (puerto configurable con `PORT`
en el `.env`). Para mantenerlo activo tras cerrar la terminal:

**En Linux** se recomienda un servicio de systemd:

```ini
# /etc/systemd/system/labquim.service  (tras npm run build, Node 20+)
[Unit]
Description=Laboratorio de Quimica Virtual (ITSZ)
After=network.target

[Service]
WorkingDirectory=/opt/labquim
EnvironmentFile=/opt/labquim/.env
Environment=NODE_ENV=production
ExecStart=/usr/bin/node .next/standalone/server.js
Restart=always

[Install]
WantedBy=multi-user.target
```

Habilitación: `sudo systemctl enable --now labquim`.

**En Windows** (PowerShell; los comandos npm funcionan igual):

```powershell
# Compilar y arrancar (en la carpeta del proyecto)
npm run build
npm run start

# Para dejarlo corriendo en segundo plano tras cerrar la sesión:
npm install -g pm2
pm2 start node --name labquim -- .next/standalone/server.js
pm2 save
```

> Con pm2, define `DATABASE_URL` y `JWT_SECRET` también como variables del
> sistema o lanza pm2 desde la carpeta con el `.env` cargado (pm2 lee el
> `.env` si usas un archivo `ecosystem.config.js` con `env_file`). La opción
> más simple: instala el sistema con **Docker Desktop** (opción A), que
> gestiona todo esto automáticamente.

---

## 4. ¿Dónde se agrega el usuario administrador?

El sistema **no trae cuentas prefabricadas**: la base de datos inicia vacía
(solo con las 7 prácticas oficiales cargadas). El administrador se crea con el
CLI y de ahí en adelante administra todo desde el panel.

### 4.1 Script CLI (creación y recuperación)

Funciona con Node 18+, lee el `.env` del proyecto y es idempotente:

```bash
# Dentro de la carpeta del proyecto (con el .env ya configurado):
npm run create:admin -- --email director@itsz.edu.mx \
  --name "Nombre Apellido" --password "ClaveSegura123*"

# Con Docker, se ejecuta DENTRO del contenedor:
docker compose exec labquim node scripts/create-admin.mjs \
  --email director@itsz.edu.mx --name "Nombre Apellido" --password "ClaveSegura123*"
```

- Si el correo **no existe**, lo crea con rol ADMIN.
- Si el correo **ya existe**, actualiza nombre y contraseña y reactiva la cuenta
  — sirve para recuperar un administrador bloqueado.

### 4.2 Desde el panel de administración (operación diaria)

Con la sesión del administrador abierta:

1. Menú **Panel Admin → Usuarios → «Nuevo usuario»**.
2. Elige el rol (Administrador, Maestro o Alumno), captura nombre, correo y
   contraseña, y guarda.
3. Cada creación queda registrada en la **bitácora de auditoría** (menú Auditoría).

> Los registros abiertos al público (pantalla «Registrarse») crean cuentas
> **Alumno** únicamente. Maestros y administradores solo se crean por las vías
> anteriores — decisión de seguridad del sistema.

### 4.3 ¿Tu base de datos todavía tiene cuentas de demostración?

Versiones anteriores del paquete sembraban usuarios demo
(`admin@itsz.edu.mx`, maestros y alumnos). Si las ves en tu despliegue,
**no hace falta reconstruir la imagen ni levantar otro contenedor**: se
corrige en caliente, sobre lo que ya está corriendo.

**Paso 0 — crea primero tu administrador real** (sección 4.1), para que la
base nunca se quede sin acceso:

```bash
docker compose exec labquim node scripts/create-admin.mjs \
  --email tuadmin@itsz.edu.mx --name "Tu Nombre" --password "Clave123*"
```

**Paso 1 — elimina las cuentas demo** con el script que ya viene dentro del
contenedor:

```bash
docker compose exec labquim node scripts/remove-demo-users.mjs
```

El script borra las 8 cuentas demo y sus grupos (con sesiones, calificaciones,
telemetría y prácticas custom asociadas, todo en cascada); **nunca deja la base
sin administrador**: si el demo fuera el único, te lo avisa y omite ese borrado
hasta que exista tu admin propio. Tus administradores y maestros reales no se
tocan.

> **Nota sobre PowerShell de Windows:** si tu consola parte el comando en
> líneas, escríbelo en una sola línea o usa el acento grave `` ` `` como
> continuador de línea en vez de `\`.

**Si el comando anterior responde "Cannot find module ... remove-demo-users"**,
tu imagen es de una versión anterior que no incluía el script. Cópialo al
contenedor vivo y ejecútalo (sin rebuild):

```bash
docker cp scripts/remove-demo-users.mjs labquim:/app/scripts/
docker compose exec labquim node scripts/remove-demo-users.mjs
```

**¿Volverán a aparecer?** No. El código actual no siembra usuarios jamás (solo
las 7 prácticas oficiales), y aun con código antiguo, las demo solo se creaban
cuando la tabla de usuarios estaba **completamente vacía**: una vez que existe
tu administrador, la condición nunca vuelve a cumplirse.

**Sin Docker** (instalación manual con Node/Bun): `npm run remove:demo`.

### 4.4 Modo demostración (defensa de tesis / demos en aula)

Si vas a presentar el sistema ante un jurado o en clase, puedes activar un
panel de **acceso rápido con cuentas demo** en la pantalla de login y crear
las cuentas correspondientes. Todo es opcional y reversible:

**1. Crea las cuentas demo** (no toca usuarios reales; si un correo ya
existe, lo omite):

```bash
docker compose exec labquim node scripts/seed-demo.mjs
```

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@itsz.edu.mx` | `Admin123*` |
| Maestra | `maestro@itsz.edu.mx` | `Maestro123*` |
| Maestro | `maestro2@itsz.edu.mx` | `Maestro123*` |
| Alumnos (5) | `alumno1@itsz.edu.mx` … `alumno5@itsz.edu.mx` | `Alumno123*` |

También crea los grupos demo 7A/7B (de la maestra Ana Laura) y 5A (de Jorge
Vilchis), con códigos de invitación `7A-QUIM`, `7B-QUIM` y `5A-QUIM`.

**2. Activa el panel de acceso rápido** en la pantalla de login: añade
`SHOW_DEMO_PANEL=true` al `.env` y recrea el contenedor **sin rebuild**:

```bash
docker compose up -d
```

En el login aparecerá un recuadro ámbar «Modo demostración» con tres botones
(Administrador / Maestro / Alumno) que llenan el formulario y entran con un
clic. También puedes escribir las credenciales a mano: funcionan igual.

**3. Después de la presentación**, devuelve el sistema a modo producción:

```bash
# Quita o pon en false SHOW_DEMO_PANEL en el .env y:
docker compose up -d
# Elimina las cuentas demo (no toca a tus usuarios reales):
docker compose exec labquim node scripts/remove-demo-users.mjs
```

---

## 5. Lista de verificación tras el primer arranque

1. Crear el administrador real con el CLI (sección 4.1) **antes del primer login**.
2. Confirmar que el log **no** muestra el aviso `[SEGURIDAD] JWT_SECRET no está definido`.
3. Entrar al panel y crear los maestros del plantel (sección 4.2); los alumnos se
   registran solos en «Registrarse» o los puedes crear/cargar desde el panel.
4. Si la base venía de una versión anterior con cuentas demo, eliminarlas en caliente (sección 4.3): `docker compose exec labquim node scripts/remove-demo-users.mjs`.
5. Crear un grupo como maestro y probar el flujo completo de una práctica con un alumno.

---

## 6. Variables de entorno (`​.env`)

| Variable | Obligatoria | Descripción |
|---|---|---|
| `DATABASE_URL` | Sí | Ruta absoluta SQLite (`file:/opt/labquim/db/custom.db`). En Docker la fija `docker-compose.yml`. |
| `JWT_SECRET` | **Sí en producción** | Clave HMAC de los tokens de sesión. Generar con `openssl rand -base64 48`. |
| `PORT` | No (3000) | Puerto HTTP del servidor. |
| `HOSTNAME` | No (0.0.0.0) | Interfaz de escucha. |

---

## 7. Actualización y respaldo

**Actualizar la aplicación** (cuando llegue una versión nueva del código):

```bash
docker compose down && docker compose up -d --build      # Docker
# o, en despliegue manual:
npm install && npm run db:generate && npm run db:push && npm run build
sudo systemctl restart labquim
```

**Respaldo** (dos niveles complementarios):

- *Archivo físico:* copia la carpeta `db/` (o `db/custom.db`) con el sistema
  detenido o en momento de bajo tráfico: `cp db/custom.db respaldo-$(date +%F).db`.
- *Exportación lógica:* Panel Admin → **Exportar respaldo** genera un JSON con
  usuarios, prácticas, sesiones, calificaciones y auditoría **sin hashes de
  contraseña**; el endpoint REST es `GET /api/admin/export` (solo ADMIN).

**Restaurar:** detén el servicio, sustituye `db/custom.db` por el respaldo y vuelve a arrancar.

---

## 8. PostgreSQL (opcional)

SQLite es suficiente hasta ~decenas de miles de sesiones. Para institucionalizar
con múltiples servidores de aplicación, cambia una línea en `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Y en el `.env`: `DATABASE_URL=postgresql://usuario:clave@host:5432/labquim`.
Luego `npm run db:push` (o `prisma migrate deploy`) antes de compilar.

---

## 9. HTTPS detrás de un proxy inverso

La aplicación confía en las cabeceras `x-forwarded-proto`; con HTTPS activo usa
cookies `SameSite=None; Secure; Partitioned` automáticamente. Ejemplo mínimo con
**Caddy** (certificado automático):

```caddy
labquim.tudominio.edu.mx {
    reverse_proxy localhost:3000
}
```

Con **nginx**, además del `proxy_pass`, incluye `proxy_set_header X-Forwarded-Proto $scheme;`.

---

## 10. Stack y arquitectura

| Capa | Tecnología |
|---|---|
| Frontend | Next.js 16 (App Router) · React 19 · TypeScript 5 · Tailwind CSS 4 · shadcn/ui |
| Simulaciones | HTML5 Canvas 2D (bureta, flamas, menisco) + Recharts (analítica) |
| Backend | Next.js API Routes (Node.js) |
| Base de datos | Prisma ORM · SQLite (migrable a PostgreSQL, sección 8) |
| Autenticación | JWT HS256 en cookie httpOnly + Bearer · KDF scrypt · RBAC por endpoint |
| PDF | jsPDF (reportes de práctica generados en el cliente) |

```
├── prisma/schema.prisma            # 11 modelos (User, Practice, PracticeSession,
│                                   #  ResultEntry, TelemetryEvent, Grade, Group,
│                                   #  GroupPractice, AuditLog, CustomPractice,
│                                   #  CustomPracticeSession)
├── db/                             # Base de datos SQLite (creada al primer uso)
├── prisma/init.sql                 # DDL: creación automática de tablas en BD nuevas
├── scripts/create-admin.mjs        # CLI: crear/restablecer administradores
├── scripts/remove-demo-users.mjs   # CLI: retirar cuentas demo tras una demo
├── scripts/seed-demo.mjs           # CLI: crear cuentas demo (sección 4.4)
├── Dockerfile / docker-compose.yml # Despliegue con Docker
└── src/
    ├── app/
    │   ├── page.tsx                # Shell SPA (única ruta visible)
    │   └── api/                    # Backend REST con guards RBAC
    │       ├── auth/{login,logout,me,register}   # JWT + cookie httpOnly + rate-limit
    │       ├── users, practices, sessions/[id]   # CRUD, prácticas, sesiones
    │       ├── telemetry, grades, audit          # Analítica, calificaciones, bitácora
    │       ├── teacher/{overview,groups}         # Grupos, calendario y analítica docente
    │       └── admin/export                      # Respaldo JSON (admin)
    ├── lib/
    │   ├── jwt.ts / password.ts / auth.ts        # JWT HS256, scrypt, RBAC
    │   ├── scoring.ts              # Recalificación de intentos en el servidor
    │   ├── rng.ts                  # PRNG mulberry32 (motor estocástico)
    │   ├── seed.ts                 # Seed automático (7 prácticas oficiales; sin usuarios)
    │   └── chemistry/              # titration.ts (pH), spectra.ts, practices.ts
    ├── components/sims/            # TitrationSim, FlameSpectraSim, DensitySim,
    │                               #  ConductivitySim, ReactivitySim, FichaSim…
    └── components/views/           # Login, Admin, Teacher, Student, Report
```

## 11. Seguridad incorporada

- Contraseñas con **scrypt** (N=16384, r=8, p=1) + salt aleatorio de 128 bits.
- **JWT HS256** firmado, expiración de 8 h, cookie `httpOnly` + `SameSite` adaptativo.
- Rate-limit de 5 intentos de login por correo cada 2 minutos.
- El `score` del cliente **nunca** se persiste: el servidor recalifica cada intento
  con las respuestas crudas y la semilla estocástica de la sesión (`src/lib/scoring.ts`);
  las divergencias se registran en telemetría para detectar manipulación.
- Tiempos de actividad acotados por guardado (30 min) y acumulados (12 h).
- Guards RBAC en cada endpoint y verificación de propiedad de sesión.
- Bitácora completa de accesos y acciones administrativas.
- Los roles privilegiados solo se crean por panel admin o CLI (no por registro abierto).

## 12. Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| `open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified` (Windows) | **Docker Desktop no está corriendo** | Abre Docker Desktop desde el menú Inicio y espera a que el ícono deje de animarse («Engine running»); verifica con `docker version` y reintenta `docker compose up -d --build` |
| `npm ci`/`npm install` dentro del build tarda minutos «sin avanzar» (contador de segundos crece) | Red del contenedor bloqueada (VPN, antivirus o DNS de Docker Desktop) | Prueba la red del contenedor: `docker run --rm node:20-slim node -e "fetch('https://registry.npmjs.org/next/latest').then(r=>r.json()).then(j=>console.log('OK',j.version)).catch(e=>console.error('FAIL',e.message))"`. Si sale FAIL: desactiva VPN/antivirus, reinicia Docker Desktop (Troubleshoot → Restart) y revisa Settings → Resources → Network |
| `docker: command not found` / Docker no instalado | Docker Desktop ausente | Instala Docker Desktop (docker.com) o usa la opción B con Node.js, que no requiere Docker |
| `cp: command not found` o error en el build (Windows) | Build ejecutado con versión anterior del paquete | Todos los scripts npm ya son multiplataforma (`cp` fue sustituido por `node scripts/copy-standalone.mjs`); usa el paquete actualizado |
| `P1001: can't reach database` / error al iniciar | `DATABASE_URL` con ruta relativa o inexistente | Usa ruta absoluta (Windows: `file:C:\\labquim\\db\\custom.db`) y crea la carpeta `db/` |
| Aviso `[SEGURIDAD] JWT_SECRET no está definido` en el log | `.env` sin la clave | Genera `openssl rand -base64 48`, pégala en `JWT_SECRET`, reinicia |
| Login rechaza la contraseña del administrador | Contraseña olvidada o cuenta inactiva | Restablece con `npm run create:admin -- --email <correo> --name "..." --password "NuevaClave123*"` (sección 4.1) |
| «Error de red — No fue posible conectar con el servidor» al iniciar sesión | El navegador no pudo completar la petición: servidor caído, paquete antiguo con BD sin tablas, o acceso desde otro equipo/host distinto | 1) `docker compose logs labquim \| tail -30` para ver el error real. 2) Con BD vacía, el paquete actual **crea las tablas solo** en el primer login — usa este paquete. 3) Si abres la app desde otro dispositivo, usa `http://<IP-del-servidor>:3000` (la API usa rutas relativas, no `localhost`) |
| Base sin usuarios (arranque limpio) | El sistema ya no crea cuentas demo | Es el comportamiento esperado: crea tu admin con `npm run create:admin` |
| `curl localhost:3000` no responde en Docker | Contenedor aún compilando rutas al primer arranque | Espera el healthcheck: `docker compose ps` |
| Las sesiones se pierden al reiniciar | La BD apunta a un archivo dentro del contenedor sin volumen | Verifica el volumen `./db:/app/db` de `docker-compose.yml` |
| Puerto 3000 ocupado | Otro servicio en el puerto | Cambia `PORT` en el `.env` o el mapeo `ports` del compose |
| En Windows el login «no guarda la sesión» al servir por HTTP | Cookie segura detrás de proxy sin HTTPS | Sirve el dominio con HTTPS (sección 9) o accede directo a `http://localhost:3000` |
