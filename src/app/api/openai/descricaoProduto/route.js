import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request) {
    const { productData, additionalProductData } = await request.json();

    const prompt = `Preencha as seguintes informações do produto com base nos dados fornecidos:
    Informações adicionais: ${JSON.stringify(additionalProductData)}
    Produto: ${JSON.stringify(productData)}`;

    try {
        const chatCompletion = await openai.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "o1-mini",
        });

        const generatedInfo = chatCompletion.choices[0].message.content.trim();
        return NextResponse.json({ generatedInfo }, { status: 200 });
    } catch (error) {
        console.error('Error generating product info:', error);
        return NextResponse.json({ error: 'Failed to generate product info' }, { status: 500 });
    }
}