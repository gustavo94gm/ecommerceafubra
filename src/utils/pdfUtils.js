import zlib from 'zlib';
import { promisify } from 'util';

const deflate = promisify(zlib.deflate);
const inflate = promisify(zlib.inflate);

export const compressPDFForDB = async (base64PDF) => {
  const buffer = Buffer.from(base64PDF, 'base64');
  const compressed = await deflate(buffer);
  return compressed;
};

export const decompressPDFFromDB = async (compressedBuffer) => {
  const decompressed = await inflate(compressedBuffer);
  return decompressed.toString('base64');
};