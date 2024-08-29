import { NextResponse } from 'next/server';
import prisma from "@/utils/database";

export async function GET(request) {
    try {
        const transportadoras = await prisma.transportadoras.findMany({
            select: {
                nome: true,
            },
        });
        return NextResponse.json(transportadoras, { status: 200 });
    } catch (error) {
        console.error('Erro ao buscar transportadoras:', error);
        return NextResponse.json({ error: 'Erro ao buscar transportadoras' }, { status: 500 });
    }
}