import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request) {
    const { productData, additionalProductData } = await request.json();
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
    });
    console.log('Dados recebidos:', { productData, additionalProductData });
    const prompt = `Complete as seguintes informações do produto com base nos dados fornecidos e responda em formato jsonm alguns campos estão vazios, você deve preenche-los. Você deve pegar essas informações do site do fabricante, Amazon, ou outro site relevante.:
    Informações adicionais: ${JSON.stringify(additionalProductData)}
    Produto: ${JSON.stringify(productData)}`;

    const generationConfig = {
        temperature: 1,
        topP: 0.95,
        topK: 64,
        maxOutputTokens: 8192,
        responseMimeType: "text/plain",
    };

    try {
        const chatSession = model.startChat({
            generationConfig,
            history: [],
        });

        const result = await chatSession.sendMessage(prompt);
        const generatedInfo = result.response.text().trim();
        console.log('Generated product info:', generatedInfo);
        return NextResponse.json({ generatedInfo }, { status: 200 });
    } catch (error) {
        console.error('Error generating product info with Gemini:', error);
        return NextResponse.json({ error: 'Failed to generate product info' }, { status: 500 });
    }
}