import prisma from '@/utils/database';
import { NextResponse } from 'next/server';

export async function PUT(req, res) { {
    const { id } = req.query;
    const { nCT, UFEnv, xMunIni, UFFim, xMunFim } = req.body;

    console.log('Received data:', { id, nCT, UFEnv, xMunIni, UFFim, xMunFim });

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

        console.log('Updated CT-e:', updatedCte);

        return NextResponse.json(updatedCte, { status: 200 });
    } catch (error) {
        console.error('Erro ao atualizar CT-e:', error);
        return NextResponse.json({ error: 'Falha ao atualizar o CT-e' }, { status: 500 });
    }
}}