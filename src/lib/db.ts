import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// En desarrollo se registra cada consulta SQL (útil para depurar);
// en producción se silencia para no degradar el rendimiento ni
// volcar datos en los logs del servidor.
export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'production'
        ? ['error']
        : ['error', 'query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
