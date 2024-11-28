import { prisma } from '@/utils/database';
import { NextResponse } from 'next/server';

export async function PUT(req, res) {
    try {
        const { id, valorPagoCliente, idDoPedido, tags } = await req.json();

        console.log('Received data:', { id, valorPagoCliente, idDoPedido, tags });

        const updatedCte = await prisma.cte.update({
            where: { id: parseInt(id, 10) },
            data: {
                valorPagoCliente,
                idDoPedido,
                tags
            }
        });

        console.log('Updated CT-e:', updatedCte);

        return NextResponse.json(updatedCte, { status: 200 });
    } catch (error) {
        console.error('Erro ao atualizar CT-e:', error);
        return NextResponse.json({ error: 'Falha ao atualizar o CT-e' }, { status: 500 });
    }
}