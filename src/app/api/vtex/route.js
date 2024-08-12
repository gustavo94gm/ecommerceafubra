import { NextResponse } from 'next/server';
const http = require("https");

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');
    const options = {
        method: "GET",
        hostname: "lojasafubra.vtexcommercestable.com.br",
        port: null,
        path: `/api/oms/pvt/orders/${orderId}`,
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            "X-VTEX-API-AppKey": process.env.VTEX_API_APPKEY,
            "X-VTEX-API-AppToken": process.env.VTEX_API_APPTOKEN
        }
    };

    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            const chunks = [];

            res.on("data", (chunk) => {
                chunks.push(chunk);
            });

            res.on("end", () => {
                const body = Buffer.concat(chunks).toString();
                resolve(NextResponse.json(JSON.parse(body), { status: res.statusCode }));
            });
        });

        req.on("error", (e) => {
            reject(NextResponse.json({ error: e.message }, { status: 500 }));
        });

        req.end();
    });
}