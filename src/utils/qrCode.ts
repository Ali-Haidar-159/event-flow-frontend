import QRCode from 'qrcode';

/**
 * Standard-compliant QR Code generator powered by 'qrcode' library.
 * Generates ISO/IEC 18004 compliant QR codes guaranteed to be scannable
 * by all smartphone cameras, barcode scanners, and optical readers.
 */
export function createQRCodeMatrix(text: string): boolean[][] {
  try {
    const qr = QRCode.create(text || 'EVENTFLOW', { errorCorrectionLevel: 'M' });
    const size = qr.modules.size;
    const matrix: boolean[][] = [];
    for (let y = 0; y < size; y++) {
      const row: boolean[] = [];
      for (let x = 0; x < size; x++) {
        row.push(Boolean(qr.modules.get(x, y)));
      }
      matrix.push(row);
    }
    return matrix;
  } catch (err) {
    console.error('Error generating QR matrix:', err);
    return [];
  }
}

/**
 * Generates high-res Data URL for image tag
 */
export async function generateQRCodeDataURL(text: string, options: QRCode.QRCodeToDataURLOptions = {}): Promise<string> {
  return QRCode.toDataURL(text, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 280,
    color: {
      dark: '#0f172a',
      light: '#ffffff'
    },
    ...options
  });
}

/**
 * Draws QR code directly on an existing canvas element
 */
export async function drawQRCodeOnCanvas(
  canvas: HTMLCanvasElement,
  text: string,
  options: QRCode.QRCodeRenderersOptions = {}
): Promise<void> {
  return QRCode.toCanvas(canvas, text, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: options.width || 220,
    color: {
      dark: '#0f172a',
      light: '#ffffff'
    },
    ...options
  });
}
