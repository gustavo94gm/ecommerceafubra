import prisma from '@/utils/database';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
      const { chave, valorTotalFatura, valorCteTransportadora, transportadoraId, numeroDaFatura } = await request.json();

      const transportadora = await prisma.transportadoras.findUnique({
          where: { id: transportadoraId },
      });

      if (!transportadora) {
          return NextResponse.json({ error: 'Transportadora não encontrada.' }, { status: 404 });
      }

      const response = await prisma.fatura.create({
          data: {
              chave,
              valorTotalFatura,
              valorCteTransportadora,
              transportadoraId,
              numeroDaFatura,
          },
      });

      return NextResponse.json(response, { status: 201 });
  } catch (error) {
      console.error('Erro ao criar a fatura:', error);
      return NextResponse.json({ error: 'Falha ao criar a fatura' }, { status: 500 });
  }
}
