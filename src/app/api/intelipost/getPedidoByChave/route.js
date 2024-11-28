import { prisma } from "@/utils/database"; // Corrigido: importação do prisma
import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const chave = searchParams.get('chave');
    const API_KEY = process.env.API_KEY;

    const options = {
        method: 'GET',
        url: `https://api.intelipost.com.br/api/v1/shipment_order/invoice_key/${chave}`,
        headers: {
            'Content-Type': 'application/json',
            'api-key': API_KEY
        }
    };

    try {
        const response = await axios.request(options);
        const shipmentOrder = response.data?.content?.[0];
        const salesOrderNumber = shipmentOrder?.sales_order_number;

        if (salesOrderNumber !== null && salesOrderNumber !== undefined) {
            // Atualiza o CTE com o ID do pedido
            await prisma.cte.updateMany({
                where: { chave },
                data: {
                    idDoPedido: salesOrderNumber
                }
            });

            return NextResponse.json({ 
                sales_order_number: salesOrderNumber
            });
        } else {
            return NextResponse.json({ error: 'No sales order number found' }, { status: 404 });
        }
    } catch (error) {
        console.error('Error fetching from Intelipost API:', error.message);
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}