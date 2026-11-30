import { PrismaClient } from '@/generated/prisma'
import { getEnvironment } from '@netlify/runtime-utils'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function getDbUrl(): string | undefined {
  try {
    const netlifyUrl = getEnvironment().get('NETLIFY_DB_URL')
    if (netlifyUrl) return netlifyUrl
  } catch {
    // Fallback outside Netlify runtime
  }
  return process.env.NETLIFY_DB_URL || process.env.NETLIFY_DATABASE_URL || process.env.DATABASE_URL
}

function createPrismaClient() {
  const url = getDbUrl()
  return new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['query', 'error'],
    datasources: url ? { db: { url } } : undefined,
  })
}

export const db =
  globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
