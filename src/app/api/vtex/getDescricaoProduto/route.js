import { NextResponse } from 'next/server';
import https from 'https';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const VTEX_API_APPKEY = process.env.VTEX_API_APPKEY;
    const VTEX_API_APPTOKEN = process.env.VTEX_API_APPTOKEN;

    const options = {
        method: 'GET',
        hostname: 'lojasafubra.vtexcommercestable.com.br',
        path: `/api/catalog/pvt/product/${productId}`,
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-VTEX-API-AppKey': VTEX_API_APPKEY,
            'X-VTEX-API-AppToken': VTEX_API_APPTOKEN
        }
    };

    try {
        const response = await makeHttpsRequest(options);
        const productData = JSON.parse(response);

        const filteredData = {
            Name: productData.Name,
            LinkId: productData.LinkId,
            Description: productData.Description,
            MetaTagDescription: productData.MetaTagDescription,
            KeyWords: productData.KeyWords,
            Title: productData.Title,
            CategoryId: productData.CategoryId,
            BrandId: productData.BrandId
        };
        return NextResponse.json(filteredData, { status: 200 });
    } catch (error) {
        console.error('Error fetching VTEX product:', error.message);
        return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
    }
}

function makeHttpsRequest(options) {
    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            const chunks = [];
            res.on('data', (chunk) => {
                chunks.push(chunk);
            });
            res.on('end', () => {
                resolve(Buffer.concat(chunks).toString());
            });
        });
        req.on('error', (e) => {
            reject(e);
        });
        req.end();
    });
}