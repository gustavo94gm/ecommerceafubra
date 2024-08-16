import { NextResponse } from 'next/server';
import prisma from '@/utils/database';

export async function PUT(request, { params }) {
    const { id } = params;
    const { nCT, UFEnv, xMunIni, UFFim, xMunFim } = await request.json();

    try {
        const updatedCte = await prisma.cte.update({
            where: { id: parseInt(id, 10) },
            data: {
                nCT,
                UFEnv,
                xMunIni,
                UFFim,
                xMunFim
            }
        });

        return NextResponse.json(updatedCte, { status: 200 });
    } catch (error) {
        console.error('Erro ao atualizar CT-e:', error);
        return NextResponse.json({ error: 'Falha ao atualizar o CT-e' }, { status: 500 });
    }
}