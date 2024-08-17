import prisma from '@/utils/database';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
      const { ctes, valorTotalFatura, transportadoraId, numeroDaFatura, dataFatura } = await request.json();

      const transportadora = await prisma.transportadoras.findUnique({
          where: { id: transportadoraId },
      });

      if (!transportadora) {
          return NextResponse.json({ error: 'Transportadora não encontrada.' }, { status: 404 });
      }

      const fatura = await prisma.fatura.create({
          data: {
              numeroDaFatura,
              valorTotalFatura,
              transportadoraId,
              dataFatura,
              ctes: {
                  create: ctes,
              },
          },
          include: {
              ctes: true,
          },
      });

      return NextResponse.json(fatura, { status: 201 });
  } catch (error) {
      console.error('Erro ao criar a fatura:', error);
      return NextResponse.json({ error: 'Falha ao criar a fatura' }, { status: 500 });
  }
}
