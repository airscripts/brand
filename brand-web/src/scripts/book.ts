import { copyText } from "./copy";

/** The parts of the book that answer: colors that can be taken, and words in each font. */
export function startBook() {
  for (const swatch of document.querySelectorAll<HTMLButtonElement>("[data-color]")) {
    const code = swatch.querySelector("code")!;
    const value = swatch.dataset.color!;

    swatch.addEventListener("click", async () => {
      document.dispatchEvent(new CustomEvent("dye", { detail: value }));

      try {
        await copyText(value);
      } catch {
        // The browser refuses, so the value is chosen for whoever copies it by hand.
        getSelection()?.selectAllChildren(code);

        return;
      }

      code.textContent = "Copied";
      setTimeout(() => (code.textContent = value), 1400);
    });
  }

  const field = document.querySelector<HTMLInputElement>("#words");

  field?.addEventListener("input", () => {
    for (const sample of document.querySelectorAll("[data-words]")) {
      sample.textContent = field.value || field.placeholder;
    }
  });
}

declare global {
  interface DocumentEventMap {
    /** Somebody took a color. */
    dye: CustomEvent<string>;
  }
}
