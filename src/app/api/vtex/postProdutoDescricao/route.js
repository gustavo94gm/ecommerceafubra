const http = require("https");
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const {
            Name,
            LinkId,
            Description,
            MetaTagDescription,
            KeyWords,
            Title,
            CategoryId,
            BrandId
        } = await request.json();

        const options = {
            method: "PUT",
            hostname: "lojasafubra.vtexcommercestable.com.br",
            port: null,
            path: `/api/catalog/pvt/product/${productId}`,
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "X-VTEX-API-AppKey": process.env.VTEX_API_APPKEY,
                "X-VTEX-API-AppToken": process.env.VTEX_API_APPTOKEN
            }
        };

        const req = http.request(options, function (res) {
            const chunks = [];

            res.on("data", function (chunk) {
                chunks.push(chunk);
            });

            res.on("end", function () {
                const body = Buffer.concat(chunks);
                console.log(body.toString());
            });
        });

        req.write(JSON.stringify({
            Name,
            LinkId,
            Description,
            MetaTagDescription,
            KeyWords,
            Title,
            CategoryId,
            BrandId
        }));
        req.end();

        return NextResponse.json({ message: 'Product updated successfully' }, { status: 200 });
    } catch (error) {
        console.error("Error updating product:", error);
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
    }
}