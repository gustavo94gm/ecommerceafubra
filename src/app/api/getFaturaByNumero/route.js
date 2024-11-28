import { prisma } from "@/utils/database";
import { NextResponse } from "next/server";

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const numero = searchParams.get('numero');

    if (!numero) {
        return NextResponse.json(
            { error: "Número da fatura não fornecido" },
            { status: 400 }
        );
    }

    try {
        const fatura = await prisma.fatura.findFirst({
            where: {
                numeroDaFatura: numero
            },
            include: {
                ctes: true,
                transportadora: true
            }
        });

        if (!fatura) {
            return NextResponse.json(
                { error: "Fatura não encontrada" },
                { status: 404 }
            );
        }

        return NextResponse.json(fatura);
    } catch (error) {
        console.error("Erro ao buscar fatura:", error);
        return NextResponse.json(
            { error: "Erro ao buscar fatura" },
            { status: 500 }
        );
    }
}