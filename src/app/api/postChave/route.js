import prisma from '@/utils/database';
import { NextResponse } from 'next/server';

const sanitizeCteData = (ctes) => {
    return ctes.map(cte => {
        const valorPagoCliente = cte.valorPagoCliente === "Erro ao buscar" ? 0 : parseFloat(cte.valorPagoCliente);
        const idDoPedido = cte.idDoPedido === "Erro ao buscar" ? null : cte.idDoPedido || null;
        const dataDoPedido = cte.dataDoPedido === "Erro ao buscar" ? null : (cte.dataDoPedido ? new Date(cte.dataDoPedido) : null);

        const discounts = cte.ratesAndBenefitsData && cte.ratesAndBenefitsData.rateAndBenefitsIdentifiers
            ? cte.ratesAndBenefitsData.rateAndBenefitsIdentifiers.map(identifier => identifier.description).join(', ')
            : null;

        console.log(`Sanitizing CTE: ${cte.chave}`);
        console.log(`valorPagoCliente: ${cte.valorPagoCliente} -> ${valorPagoCliente}`);
        console.log(`idDoPedido: ${cte.idDoPedido} -> ${idDoPedido}`);
        console.log(`dataDoPedido: ${cte.dataDoPedido} -> ${dataDoPedido}`);
        console.log(`descontos: ${discounts}`);

        return {
            ...cte,
            valorPagoCliente,
            idDoPedido,
            dataDoPedido,
            descontos: discounts
        };
    });
};

export async function POST(request) {
    try {
        const { ctes, valorTotalFatura, transportadoraId, numeroDaFatura, dataFatura } = await request.json();
        const sanitizedCtes = sanitizeCteData(ctes);
        console.log("Dados recebidos:", { ctes, valorTotalFatura, transportadoraId, numeroDaFatura, dataFatura });

        console.log('Valores recebido da sanitização:', sanitizedCtes);

        const fatura = await prisma.fatura.create({
            data: {
                numeroDaFatura,
                dataFatura: new Date(dataFatura),
                valorTotalFatura,
                transportadoraId,
                ctes: {
                    create: sanitizedCtes
                }
            }
        });

        console.log("Fatura criada:", fatura);
        return NextResponse.json(fatura, { status: 201 });
    } catch (error) {
        console.error("Erro ao criar a fatura:", error);
        return NextResponse.json({ error: 'Erro ao criar a fatura' }, { status: 500 });
    }
}
