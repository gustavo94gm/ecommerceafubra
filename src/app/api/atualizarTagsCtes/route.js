import { prisma } from "@/utils/database";
import { NextResponse } from "next/server";

export async function PUT(request) {
    try {
        const { cteIds, tag } = await request.json();

        if (!cteIds || !Array.isArray(cteIds) || cteIds.length === 0) {
            return NextResponse.json(
                { error: "IDs de CTEs inválidos" },
                { status: 400 }
            );
        }

        const updateResult = await prisma.cte.updateMany({
            where: {
                id: {
                    in: cteIds
                }
            },
            data: {
                tags: tag
            }
        });

        return NextResponse.json({
            message: "Tags atualizadas com sucesso",
            updatedCount: updateResult.count
        });
    } catch (error) {
        console.error("Erro ao atualizar tags:", error);
        return NextResponse.json(
            { error: "Erro ao atualizar tags" },
            { status: 500 }
        );
    }
}