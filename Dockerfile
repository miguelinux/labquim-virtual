# ============================================================
# LabQuim Virtual — Imagen de producción (Next.js standalone)
#
#   docker build -t labquim-virtual .
#   docker compose up -d        (recomendado; incluye volumen de BD)
# ============================================================

# ---------- 1. Dependencias ----------
FROM node:20-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# npm ci instala EXACTAMENTE el package-lock.json (sin resolver versiones):
# determinista y mucho más rápido que npm install
RUN npm ci --no-audit --no-fund

# ---------- 2. Compilación ----------
FROM node:20-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Valor de compilación: el build no toca la base de datos real
ENV DATABASE_URL=file:/app/db/custom.db
RUN npx prisma generate && npm run build

# ---------- 3. Imagen final (solo lo necesario para correr) ----------
FROM node:20-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN mkdir -p /app/db

# Servidor standalone (incluye .next/static y public, copiados por npm run build)
COPY --from=builder /app/.next/standalone ./

# Cliente Prisma + motor de consulta (garantizado aunque el tracer los omita)
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Scripts de administración (docker compose exec labquim ...)
COPY scripts/create-admin.mjs ./scripts/create-admin.mjs
COPY scripts/remove-demo-users.mjs ./scripts/remove-demo-users.mjs
COPY scripts/seed-demo.mjs ./scripts/seed-demo.mjs

# DDL del esquema: ensureSeed crea las tablas automáticamente si la BD
# está vacía (sin este archivo, un despliegue nuevo fallaría en el login)
COPY prisma/init.sql ./prisma/init.sql

EXPOSE 3000
CMD ["node", "server.js"]
