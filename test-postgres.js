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

async function testData() {
  try {
    console.log('Testando conexão com:', databaseUrl);
    
    await prisma.$connect();
    console.log('✅ Conexão estabelecida com sucesso!');

    const transportadoras = await prisma.transportadoras.count();
    console.log('Transportadoras:', transportadoras);
    
    const faturas = await prisma.fatura.count();
    console.log('Faturas:', faturas);
    
    const ctes = await prisma.cte.count();
    console.log('CTEs:', ctes);

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testData();