import { NextResponse } from 'next/server';
import axios from 'axios';

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const marketplaceId = searchParams.get('marketplaceId');
    const gumgaToken = process.env.GUMGA_TOKEN;

    const options = {
        method: 'GET',
        url: `http://api.anymarket.com.br/v2/orders`,
        headers: {
            'Content-Type': 'application/json',
            'gumgaToken': gumgaToken
        },
        params: {
            marketplaceId: marketplaceId
        }
    };

    try {
        const response = await axios.request(options);
        const orders = response.data?.content || [];
        const order = orders.length > 0 ? orders[0] : null;
        const freight = order ? order.freight : null;
        const createdAt = order ? order.createdAt : null;

        console.log('Response:', response.data);
        
        await delay(6000);

        return NextResponse.json({ freight, createdAt });
    } catch (error) {
        console.error(error.message);
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}