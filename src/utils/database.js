import { PrismaClient } from '@prisma/client'

const globalForPrisma = global

const databaseUrl = process.env.NODE_ENV === 'production' 
  ? "postgresql://postgres:postgres@db:5432/ecommerceafubra"
  : "postgresql://postgres:postgres@localhost:5432/ecommerceafubra";

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: databaseUrl,
    },
  },
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma