import { NextResponse } from 'next/server';
import https from 'https';

export async function POST(request) {
    const { productData } = await request.json();
    const VTEX_API_APPKEY = process.env.VTEX_API_APPKEY;
    const VTEX_API_APPTOKEN = process.env.VTEX_API_APPTOKEN;

    // Filtra os itens que possuem valores não vazios
    const filteredProductData = productData.filter(item => item.Value && item.Value.some(value => value.trim() !== ''));

    if (filteredProductData.length === 0) {
        return NextResponse.json({ success: false, error: 'No valid product data to send' }, { status: 400 });
    }

    const options = {
        method: 'POST',
        hostname: 'lojasafubra.vtexcommercestable.com.br',
        path: '/api/catalog_system/pvt/products/5832/specification',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-VTEX-API-AppKey': VTEX_API_APPKEY,
            'X-VTEX-API-AppToken': VTEX_API_APPTOKEN
        }
    };

    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            const chunks = [];

            res.on('data', (chunk) => {
                chunks.push(chunk);
            });

            res.on('end', () => {
                const body = Buffer.concat(chunks).toString();
                console.log('Response body:', body);
                try {
                    const jsonResponse = body ? JSON.parse(body) : {};
                    resolve(NextResponse.json({ success: true, data: jsonResponse }, { status: 200 }));
                } catch (error) {
                    console.error('Error parsing JSON response:', error.message);
                    resolve(NextResponse.json({ success: false, error: 'Failed to parse JSON response' }, { status: 500 }));
                }
            });
        });

        req.on('error', (e) => {
            console.error('Error updating VTEX product:', e.message);
            resolve(NextResponse.json({ success: false, error: 'Failed to update product' }, { status: 500 }));
        });

        const requestBody = JSON.stringify(filteredProductData);
        console.log('Sending request body:', requestBody);

        req.write(requestBody);
        req.end();
    });
}