import { decode, encode } from './codec';
import { renderQr } from './qr';
import { renderMarkdown } from './render';

const PARAM = 'md';
const DEBOUNCE_MS = 300;

const WELCOME = `# Welcome to MarkEdit

Type Markdown on the left; the rendered result appears here.

- Nothing is stored on any server: the whole document lives in the **URL**.
- Share the URL (or scan the QR code) to share the document.
- Every edit updates the URL automatically.
`;

const editor = document.querySelector<HTMLTextAreaElement>('#editor')!;
const preview = document.querySelector<HTMLElement>('#preview')!;
const status = document.querySelector<HTMLElement>('#status')!;
const qr = document.querySelector<HTMLElement>('#qr')!;

function setStatus(text: string, isError = false): void {
  status.textContent = text;
  status.classList.toggle('error', isError);
}

function render(): void {
  preview.innerHTML = renderMarkdown(editor.value);
}

// Encoding is async; a sequence number ensures only the latest edit wins.
let seq = 0;
async function syncUrl(): Promise<void> {
  const mine = ++seq;
  const md = editor.value;
  const url = new URL(location.href);
  if (md) url.searchParams.set(PARAM, await encode(md));
  else url.searchParams.delete(PARAM);
  if (mine !== seq) return;
  history.replaceState(null, '', url);
  renderQr(qr, url.href);
  setStatus(md ? `URL length: ${url.href.length.toLocaleString()} chars` : '');
}

let timer: number | undefined;
editor.addEventListener('input', () => {
  render();
  clearTimeout(timer);
  timer = window.setTimeout(() => void syncUrl(), DEBOUNCE_MS);
});

async function init(): Promise<void> {
  const encoded = new URLSearchParams(location.search).get(PARAM);
  if (encoded === null) {
    editor.value = WELCOME;
  } else {
    try {
      editor.value = await decode(encoded);
    } catch (err) {
      console.error(err);
      editor.value = '';
      setStatus('Could not read the document in this URL (corrupt or truncated link).', true);
    }
  }
  render();
  renderQr(qr, location.href);
}

void init();

if (__PROD__ && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('./sw.js');
}
