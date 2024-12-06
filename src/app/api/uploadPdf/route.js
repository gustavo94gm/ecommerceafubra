import { google } from 'googleapis';
import { NextResponse } from 'next/server';
import path from 'path';
import { Readable } from 'stream';

const SCOPES = ['https://www.googleapis.com/auth/drive.file'];

const auth = new google.auth.GoogleAuth({
  keyFile: path.join(process.cwd(), 'credentials.json'),
  scopes: SCOPES,
});

const drive = google.drive({ version: 'v3', auth });

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const fileName = formData.get('fileName');

    if (!file || !fileName) {
      return NextResponse.json(
        { error: 'Arquivo ou nome do arquivo não fornecido' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const stream = new Readable();
    stream.push(buffer);
    stream.push(null);

    const fileMetadata = {
      name: fileName,
      parents: [process.env.GOOGLE_DRIVE_FOLDER_ID],
    };

    const media = {
      mimeType: file.type,
      body: stream,
    };

    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id, webViewLink',
    });

    return NextResponse.json({
      fileId: response.data.id,
      webViewLink: response.data.webViewLink,
    });
  } catch (error) {
    console.error('Erro no upload para o Google Drive:', error);
    return NextResponse.json(
      { error: 'Falha ao fazer upload do arquivo' },
      { status: 500 }
    );
  }
} 