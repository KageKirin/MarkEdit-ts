const editor = document.querySelector<HTMLTextAreaElement>('#editor')!;
const preview = document.querySelector<HTMLElement>('#preview')!;

function update(): void {
  preview.textContent = editor.value;
}

editor.addEventListener('input', update);
update();
