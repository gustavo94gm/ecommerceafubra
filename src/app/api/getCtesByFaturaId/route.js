import { prisma } from "@/utils/database";
import { NextResponse } from "next/server";

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const faturaId = searchParams.get('faturaId');

    if (!faturaId) {
        return NextResponse.json({ error: "faturaId não fornecido" }, { status: 400 });
    }

    try {
        const ctes = await prisma.cte.findMany({
            where: { faturaId: parseInt(faturaId) },
            select: {
                id: true,
                chave: true,
                valorCteTransportadora: true,
                valorPagoCliente: true,
                idDoPedido: true,
                dataDoPedido: true,
                nCT: true,
                UFEnv: true,
                xMunIni: true,
                UFFim: true,
                xMunFim: true,
                dataDeEmissao: true,
                transportadora: true,
                cnpjEmitente: true,
                valorIcms: true,
                faturaId: true,
            },
        });

        return NextResponse.json(ctes, { status: 200 });
    } catch (error) {
        console.error("Erro ao buscar CT-es:", error);
        return NextResponse.json({ error: "Falha ao buscar CT-es" }, { status: 500 });
    }
}