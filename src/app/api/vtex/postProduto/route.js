import { NextResponse } from 'next/server';
import https from 'https';

export async function POST(request) {
    const { productData } = await request.json();
    const VTEX_API_APPKEY = process.env.VTEX_API_APPKEY;
    const VTEX_API_APPTOKEN = process.env.VTEX_API_APPTOKEN;

    const results = await Promise.allSettled(productData.map(item => {
        const options = {
            method: 'POST',
            hostname: 'lojasafubra.vtexcommercestable.com.br',
            path: `/api/catalog_system/pvt/products/${item.Id}/specification`,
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
                        resolve({ status: 'fulfilled', value: jsonResponse });
                    } catch (error) {
                        console.error('Error parsing JSON response:', error.message);
                        resolve({ status: 'rejected', reason: 'Failed to parse JSON response' });
                    }
                });
            });

            req.on('error', (e) => {
                console.error('Error updating VTEX product:', e.message);
                resolve({ status: 'rejected', reason: 'Failed to update product' });
            });

            const requestBody = JSON.stringify({
                Value: Array.isArray(item.Value) ? item.Value.map(String) : [String(item.Value)],
                Id: item.Id,
                Name: item.Name || "Unknown"
            });
            console.log('Sending request body:', requestBody);

            req.write(requestBody);
            req.end();
        });
    }));

    const fulfilledResults = results.filter(result => result.status === 'fulfilled').map(result => result.value);
    const rejectedResults = results.filter(result => result.status === 'rejected').map(result => result.reason);

    if (rejectedResults.length > 0) {
        return NextResponse.json({ success: false, errors: rejectedResults }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: fulfilledResults }, { status: 200 });
}