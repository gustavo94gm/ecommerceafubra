import { prisma } from "@/utils/database";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const transportadora = searchParams.get('transportadora');
        const startDate = searchParams.get('startDate');
        const endDate = searchParams.get('endDate');

        const faturas = await prisma.fatura.findMany({
            where: {
                transportadora: transportadora ? { nome: transportadora } : undefined,
                dataFatura: {
                    gte: startDate ? new Date(startDate) : undefined,
                    lte: endDate ? new Date(endDate) : undefined,
                },
            },
            include: {
                ctes: true,
                transportadora: true,
            },
        });

        return NextResponse.json(faturas, { status: 200 });
    } catch (error) {
        console.error("Erro ao buscar faturas:", error);
        return NextResponse.json({ error: "Falha ao buscar faturas" }, { status: 500 });
    }
}
