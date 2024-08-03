import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get('orderNumber');
    const gumgaToken = process.env.GUMGA_TOKEN;

    const options = {
        method: 'GET',
        url: `http://api.anymarket.com.br/v2/orders/${orderNumber}`,
        headers: {
            'Content-Type': 'application/json',
        },
        params: {
            gumgaToken: gumgaToken
        }
    };

    try {
        const response = await axios.request(options);
        console.log(response.data);
        return NextResponse.json(response.data);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}