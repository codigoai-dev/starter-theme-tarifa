/* Preview-only conveniences. This file is not required by a theme consumer. */
(() => {
  "use strict";
  const root = document.documentElement;
  const toggle = document.querySelector("[data-preview-theme]");
  const apply = (mode) => {
    root.dataset.theme = mode;
    root.dataset.caTheme = mode;
    root.style.colorScheme = mode;
    toggle?.setAttribute("aria-pressed", String(mode === "dark"));
    const title = mode === "dark" ? "Switch to light mode" : "Switch to dark mode";
    toggle?.setAttribute("aria-label", title);
    toggle?.setAttribute("title", title);
    if (toggle) toggle.innerHTML = mode === "dark"
      ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>'
      : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/></svg>';
  };
  try {
    apply(
      localStorage.getItem("codigoai-theme-preview-mode") === "dark"
        ? "dark"
        : "light",
    );
  } catch {
    apply("light");
  }
  toggle?.addEventListener("click", () => {
    const mode = root.dataset.caTheme === "dark" ? "light" : "dark";
    apply(mode);
    try {
      localStorage.setItem("codigoai-theme-preview-mode", mode);
    } catch {
      /* File previews may restrict storage. */
    }
  });
  const form = document.querySelector("[data-preview-form]");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    document.getElementById("form-feedback").textContent =
      "The sample passes browser validation. Nothing was sent or uploaded.";
  });
  document.querySelector("[data-preview-submit]")?.removeAttribute("disabled");
  document.querySelector("[data-preview-submit]")?.removeAttribute("disabled");
  form?.addEventListener("reset", () => {
    document.getElementById("form-feedback").textContent =
      "Sample fields reset.";
    const rangeOutput = document.getElementById("range-value");
    if (rangeOutput) rangeOutput.value = "8 of 10";
  });
  document
    .getElementById("satisfaction")
    ?.addEventListener("input", (event) => {
      const rangeOutput = document.getElementById("range-value");
      if (rangeOutput) rangeOutput.value = `${event.target.value} of 10`;
    });
  document.querySelector("#buttons")?.addEventListener("click", (event) => {
    if (event.target.closest("button"))
      if (document.getElementById("button-feedback")) document.getElementById("button-feedback").textContent =
        `“${event.target.textContent.trim()}” is a styling example. No data was changed.`;
  });
})();
