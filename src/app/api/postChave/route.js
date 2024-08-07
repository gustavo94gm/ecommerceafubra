import prisma from '@/utils/database';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { chave } = await request.json();
    const response = await prisma.fatura.create({
      data: {
        chave,
      },
    });
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar a chave:', error);
    return NextResponse.json({ error: 'Falha ao criar a chave' }, { status: 500 });
  }
}