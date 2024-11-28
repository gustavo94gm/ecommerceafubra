import { NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';
import zlib from 'zlib';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300; // 5 minutos em segundos

async function optimizePDF(pdfDoc) {
  // Remove metadados desnecessários para reduzir tamanho
  pdfDoc.setTitle('');
  pdfDoc.setAuthor('');
  pdfDoc.setSubject('');
  pdfDoc.setKeywords([]);
  pdfDoc.setProducer('');
  pdfDoc.setCreator('');

  // Salva com configurações máximas de compressão
  return await pdfDoc.save({
    useObjectStreams: false,
    addDefaultPage: false,
    compress: true,
    objectsPerTick: 20,
    updateFieldAppearances: false,
    useCompression: true
  });
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('pdf');
    
    if (!file) {
      return NextResponse.json(
        { error: 'Nenhum arquivo PDF fornecido' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Carrega o PDF
    const pdfDoc = await PDFDocument.load(buffer, {
      updateMetadata: false,
    });

    // Otimiza o PDF
    const compressedPdfBytes = await optimizePDF(pdfDoc);

    // Compressão adicional com zlib no nível máximo
    const zlibCompressed = zlib.deflateSync(compressedPdfBytes, {
      level: zlib.constants.Z_BEST_COMPRESSION
    });

    // Converte para base64 para envio
    const base64PDF = zlibCompressed.toString('base64');

    // Calcula taxas de compressão
    const originalSize = buffer.length;
    const compressedSize = zlibCompressed.length;
    const compressionRate = ((1 - (compressedSize / originalSize)) * 100).toFixed(2);

    console.log(`Tamanho original: ${(originalSize / 1024 / 1024).toFixed(2)}MB`);
    console.log(`Tamanho comprimido: ${(compressedSize / 1024 / 1024).toFixed(2)}MB`);
    console.log(`Taxa de compressão: ${compressionRate}%`);

    return NextResponse.json({ 
      success: true,
      compressedPDF: base64PDF,
      originalSize,
      compressedSize,
      compressionRate
    });

  } catch (error) {
    console.error('Erro ao comprimir PDF:', error);
    return NextResponse.json(
      { error: 'Erro ao processar o PDF' },
      { status: 500 }
    );
  }
}