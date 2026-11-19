import qrcode from 'qrcode-generator';

/**
 * Renders `text` as a QR code SVG into `el`.
 * Falls back to a short note when the text exceeds QR capacity.
 */
export function renderQr(el: HTMLElement, text: string): void {
  try {
    const qr = qrcode(0, 'L'); // auto size, lowest error correction = max capacity
    qr.addData(text, 'Byte');
    qr.make();
    el.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    el.title = 'Scan to open this document';
  } catch {
    el.innerHTML = '<p class="qr-note">Document too large for a QR code; share the URL instead.</p>';
    el.title = '';
  }
}
