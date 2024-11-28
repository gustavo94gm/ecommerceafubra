import { prisma } from "@/utils/database";
import { NextResponse } from "next/server";
import { compressPDFForDB } from "@/utils/pdfUtils";

export async function POST(request) {
    try {
        const {
            ctes,
            valorTotalFatura,
            transportadoraId,
            numeroDaFatura,
            dataFatura,
            pdfFatura
        } = await request.json();

        // Comprime o PDF antes de salvar
        const compressedPDF = await compressPDFForDB(pdfFatura);

        const fatura = await prisma.fatura.create({
            data: {
                numeroDaFatura,
                dataFatura: new Date(dataFatura),
                valorTotalFatura,
                transportadoraId,
                pdfFatura: compressedPDF,
                ctes: {
                    create: ctes.map(cte => ({
                        chave: cte.chave,
                        valorCteTransportadora: cte.valorCteTransportadora,
                        valorPagoCliente: parseFloat(cte.valorPagoCliente) || 0,
                        idDoPedido: cte.idDoPedido,
                        dataDoPedido: cte.dataDoPedido ? new Date(cte.dataDoPedido) : null,
                        descontos: cte.descontos,
                        nCT: cte.nCT,
                        UFEnv: cte.UFEnv,
                        xMunIni: cte.xMunIni,
                        UFFim: cte.UFFim,
                        xMunFim: cte.xMunFim,
                        dataDeEmissao: cte.dataDeEmissao ? new Date(cte.dataDeEmissao) : null,
                        transportadora: cte.transportadora,
                        cnpjEmitente: cte.cnpjEmitente,
                        valorIcms: cte.valorIcms || 0
                    }))
                }
            }
        });

        return NextResponse.json(fatura);
    } catch (error) {
        console.error("Erro ao criar fatura:", error);
        return NextResponse.json(
            { error: "Erro ao criar fatura" }, 
            { status: 500 }
        );
    }
}