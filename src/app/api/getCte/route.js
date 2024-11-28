import { prisma } from "@/utils/database";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const faturas = await prisma.fatura.findMany({
            include: {
                ctes: true,
                transportadora: true,
            },
        }) || [];

        return NextResponse.json(faturas, { status: 200 });
    } catch (error) {
        console.error("Erro ao buscar faturas:", error);
        return NextResponse.json({ error: "Falha ao buscar faturas" }, { status: 500 });
    }
}
