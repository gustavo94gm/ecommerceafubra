import { prisma } from "@/utils/database";
import { NextResponse } from "next/server";
import { compressPDFForDB } from "@/utils/pdfUtils";

const sanitizeCteData = (ctes) => {
  return ctes.map((cte) => {
    const valorPagoCliente =
      cte.valorPagoCliente === "Erro ao buscar"
        ? 0
        : parseFloat(cte.valorPagoCliente);
    const idDoPedido =
      cte.idDoPedido === "Erro ao buscar" || cte.idDoPedido === "Devolucao"
        ? "Devolucao"
        : cte.idDoPedido || null;
    const dataDoPedido =
      cte.dataDoPedido === "Erro ao buscar"
        ? null
        : cte.dataDoPedido
        ? new Date(cte.dataDoPedido)
        : null;

    const discounts = cte.descontos || null;

    console.log(`Sanitizing CTE: ${cte.chave}`);
    console.log(
      `valorPagoCliente: ${cte.valorPagoCliente} -> ${valorPagoCliente}`
    );
    console.log(`idDoPedido: ${cte.idDoPedido} -> ${idDoPedido}`);
    console.log(`dataDoPedido: ${cte.dataDoPedido} -> ${dataDoPedido}`);
    console.log(`descontos: ${discounts}`);

    return {
      ...cte,
      valorPagoCliente,
      idDoPedido,
      dataDoPedido,
      descontos: discounts,
    };
  });
};

export async function POST(request) {
  try {
    const {
      ctes,
      valorTotalFatura,
      transportadoraId,
      numeroDaFatura,
      dataFatura,
      pdfFatura,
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
          create: ctes,
        },
      },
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
