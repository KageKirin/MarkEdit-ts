import { renderMarkdown } from './render';

const editor = document.querySelector<HTMLTextAreaElement>('#editor')!;
const preview = document.querySelector<HTMLElement>('#preview')!;

function update(): void {
  preview.innerHTML = renderMarkdown(editor.value);
}

editor.addEventListener('input', update);
update();
