import { prisma } from '@/utils/database';
import { NextResponse } from 'next/server';

export async function PUT(request) {
    try {
        const { id, tags } = await request.json();

        const updatedFatura = await prisma.fatura.update({
            where: { id: parseInt(id, 10) },
            data: { tags },
        });

        return NextResponse.json(updatedFatura, { status: 200 });
    } catch (error) {
        console.error("Erro ao atualizar as tags da fatura:", error);
        return NextResponse.json({ error: 'Erro ao atualizar as tags da fatura' }, { status: 500 });
    }
}