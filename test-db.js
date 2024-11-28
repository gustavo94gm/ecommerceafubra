const { PrismaClient } = require('@prisma/client')

const databaseUrl = process.env.NODE_ENV === 'production' 
  ? "postgresql://postgres:postgres@db:5432/ecommerceafubra"
  : "postgresql://postgres:postgres@localhost:5432/ecommerceafubra";

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: databaseUrl,
    },
  },
});

async function testConnection() {
  try {
    console.log('Tentando conectar a:', databaseUrl);
    await prisma.$connect();
    console.log('✅ Conexão com o banco bem sucedida!');
    
    const result = await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Query teste bem sucedida:', result);
  } catch (error) {
    console.error('❌ Erro ao conectar:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();