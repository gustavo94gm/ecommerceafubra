import prisma from '@/utils/database';
import { NextResponse } from 'next/server';

const sanitizeCteData = (ctes) => {
    return ctes.map(cte => {
        const valorPagoCliente = cte.valorPagoCliente === "Erro ao buscar" ? 0 : parseFloat(cte.valorPagoCliente);
        const idDoPedido = cte.idDoPedido === "Erro ao buscar" ? null : cte.idDoPedido || null;
        const dataDoPedido = cte.dataDoPedido === "Erro ao buscar" ? null : (cte.dataDoPedido ? new Date(cte.dataDoPedido) : null);

        console.log(`Sanitizing CTE: ${cte.id}`);
        console.log(`valorPagoCliente: ${cte.valorPagoCliente} -> ${valorPagoCliente}`);
        console.log(`idDoPedido: ${cte.idDoPedido} -> ${idDoPedido}`);
        console.log(`dataDoPedido: ${cte.dataDoPedido} -> ${dataDoPedido}`);

        return {
            ...cte,
            valorPagoCliente,
            idDoPedido,
            dataDoPedido
        };
    });
};

export async function POST(request) {
    try {
        const { ctes, valorTotalFatura, transportadoraId, numeroDaFatura, dataFatura } = await request.json();
        console.log("Dados recebidos:", { ctes, valorTotalFatura, transportadoraId, numeroDaFatura, dataFatura });

        const transportadora = await prisma.transportadoras.findUnique({
            where: {
                id: transportadoraId
            }
        });
        if (!transportadora) {
            return NextResponse.json({
                error: "Transportadora não encontrada."
            }, {
                status: 404
            });
        }

        const sanitizedCtes = sanitizeCteData(ctes);
        console.log("CT-es sanitizados:", sanitizedCtes);

        const fatura = await prisma.fatura.create({
            data: {
                numeroDaFatura,
                valorTotalFatura,
                transportadoraId,
                dataFatura,
                ctes: {
                    create: sanitizedCtes
                }
            },
            include: {
                ctes: true
            }
        });
        console.log("Fatura criada:", fatura);

        return NextResponse.json(fatura, {
            status: 201
        });
    } catch (error) {
        console.error("Erro ao criar a fatura:", error);
        return NextResponse.json({
            error: "Falha ao criar a fatura"
        }, {
            status: 500
        });
    }
}
