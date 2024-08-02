import { NextResponse } from 'next/server';
import axios from 'axios';

export async function GET() {
    const options = {
        method: 'GET',
        url: 'http://api.anymarket.com.br/v2/orders',
        headers: {
            'Content-Type': 'application/json',
            gumgaToken: process.env.GUMGA_TOKEN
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