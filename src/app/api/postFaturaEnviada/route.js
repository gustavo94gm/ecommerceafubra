import { prisma } from "@/utils/database";
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const { id, enviada } = await request.json();

        const updatedFatura = await prisma.fatura.update({
            where: { id },
            data: { enviada },
        });

        return NextResponse.json(updatedFatura, { status: 200 });
    } catch (error) {
        console.error("Erro ao atualizar a fatura:", error);
        return NextResponse.json({ error: 'Erro ao atualizar a fatura' }, { status: 500 });
    }
}