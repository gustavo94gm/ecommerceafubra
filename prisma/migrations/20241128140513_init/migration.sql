-- CreateTable
CREATE TABLE "Transportadoras" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Transportadoras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Fatura" (
    "id" SERIAL NOT NULL,
    "numeroDaFatura" TEXT NOT NULL,
    "valorTotalFatura" DOUBLE PRECISION NOT NULL,
    "dataFatura" TIMESTAMP(3) NOT NULL,
    "transportadoraId" INTEGER NOT NULL,
    "pdfFileId" TEXT,
    "pdfUrl" TEXT,
    "enviada" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Fatura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cte" (
    "id" SERIAL NOT NULL,
    "chave" TEXT NOT NULL,
    "valorCteTransportadora" DOUBLE PRECISION NOT NULL,
    "valorPagoCliente" DOUBLE PRECISION,
    "idDoPedido" TEXT,
    "dataDoPedido" TIMESTAMP(3),
    "descontos" TEXT,
    "nCT" TEXT NOT NULL,
    "UFEnv" TEXT NOT NULL,
    "xMunIni" TEXT NOT NULL,
    "UFFim" TEXT NOT NULL,
    "xMunFim" TEXT NOT NULL,
    "dataDeEmissao" TIMESTAMP(3),
    "transportadora" TEXT,
    "cnpjEmitente" TEXT,
    "valorIcms" DOUBLE PRECISION,
    "tags" TEXT,
    "faturaId" INTEGER NOT NULL,

    CONSTRAINT "Cte_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Fatura" ADD CONSTRAINT "Fatura_transportadoraId_fkey" FOREIGN KEY ("transportadoraId") REFERENCES "Transportadoras"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cte" ADD CONSTRAINT "Cte_faturaId_fkey" FOREIGN KEY ("faturaId") REFERENCES "Fatura"("id") ON DELETE RESTRICT ON UPDATE CASCADE;