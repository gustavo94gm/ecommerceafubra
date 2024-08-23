import { NextResponse } from 'next/server';
const https = require("https");

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');
    const options = {
        method: "GET",
        hostname: "lojasafubra.vtexcommercestable.com.br",
        path: `/api/oms/pvt/orders/${orderId}`,
        headers: {
            "Accept": "application/json",
            "X-VTEX-API-AppKey": process.env.VTEX_API_APPKEY,
            "X-VTEX-API-AppToken": process.env.VTEX_API_APPTOKEN
        }
    };

    try {
        const response = await makeHttpsRequest(options);
        const jsonResponse = JSON.parse(response);

        const shippingTotal = jsonResponse.totals ? jsonResponse.totals.find(total => total.id === 'Shipping') : null;
        const freightValue = shippingTotal ? shippingTotal.value / 100 : 0;
        const creationDate = jsonResponse.creationDate;
        const ratesAndBenefitsData = jsonResponse.ratesAndBenefitsData;

        const descontos = ratesAndBenefitsData.rateAndBenefitsIdentifiers.map(identifier => identifier.description).join(', ');

        console.log('Freight Value:', freightValue);
        console.log('Order ID:', orderId);
        console.log('Creation Date:', creationDate);
        console.log('Rates and Benefits Data:', ratesAndBenefitsData);

        return NextResponse.json({ freightValue, orderId, creationDate, ratesAndBenefitsData, descontos }, { status: 200 });
    } catch (error) {
        console.error('Error fetching VTEX order:', error.message);
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}

function makeHttpsRequest(options) {
    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            const chunks = [];

            res.on("data", (chunk) => {
                chunks.push(chunk);
            });

            res.on("end", () => {
                resolve(Buffer.concat(chunks).toString());
            });
        });

        req.on("error", (e) => {
            reject(e);
        });

        req.end();
    });
}