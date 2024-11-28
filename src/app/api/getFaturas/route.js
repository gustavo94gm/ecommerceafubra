import { prisma } from "@/utils/database";
import { NextResponse } from "next/server";

export async function GET(request) {
    try {
        const ctes = await prisma.cte.findMany({
            include: {
                fatura: {
                    include: {
                        transportadora: true,
                    },
                },
            },
        });

        return NextResponse.json(ctes, { status: 200 });
    } catch (error) {
        console.error("Erro ao buscar CTEs:", error);
        return NextResponse.json({ error: "Falha ao buscar CTEs" }, { status: 500 });
    }
}