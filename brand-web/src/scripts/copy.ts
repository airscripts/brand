/** Browsers offer the clipboard only over https, and older ones not at all. */
export async function copyText(text: string) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);

  const field = document.createElement("textarea");
  const before = document.activeElement;

  field.value = text;
  field.style.position = "fixed";
  document.body.append(field);
  field.select();
  document.execCommand("copy");
  field.remove();
  (before as HTMLElement | null)?.focus();
}
