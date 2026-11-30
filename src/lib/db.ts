import { PrismaClient } from '@/generated/prisma'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function getDbUrl(): string | undefined {
  // On Render, DATABASE_URL is set directly
  // On Netlify, NETLIFY_DB_URL is injected via runtime-utils
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL
  if (process.env.NETLIFY_DB_URL) return process.env.NETLIFY_DB_URL
  if (process.env.NETLIFY_DATABASE_URL) return process.env.NETLIFY_DATABASE_URL
  
  // Try Netlify runtime-utils only if available (Netlify environment)
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getEnvironment } = require('@netlify/runtime-utils')
    const netlifyUrl = getEnvironment().get('NETLIFY_DB_URL')
    if (netlifyUrl) return netlifyUrl
  } catch {
    // Not on Netlify — skip
  }
  return undefined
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

