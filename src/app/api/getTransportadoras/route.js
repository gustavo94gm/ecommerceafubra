import { prisma } from "@/utils/database";
import { NextResponse } from "next/server";
import { getTransportadoraDisplayName } from "@/constants/transportadoras";

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const transportadoras = await prisma.transportadoras.findMany({
            orderBy: {
                nome: 'asc'
            }
        });

        const formattedTransportadoras = transportadoras.map(transportadora => ({
            ...transportadora,
            displayName: getTransportadoraDisplayName(transportadora.nome)
        }));

        return NextResponse.json(formattedTransportadoras, { status: 200 });
    } catch (error) {
        console.error("Erro ao buscar transportadoras:", error);
        return NextResponse.json(
            { error: "Falha ao buscar transportadoras" }, 
            { status: 500 }
        );
    }
}