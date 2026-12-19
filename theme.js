// Light by default; the switch flips to dark and remembers the choice in this browser.
(() => {
  const root = document.documentElement;
  const button = document.querySelector(".theme-toggle");
  if (!button) return;
  function show() {
    const dark = root.dataset.theme === "dark";
    button.setAttribute("aria-pressed", String(dark));
    button.innerHTML = dark ? '<span aria-hidden="true">☀</span> Light' : '<span aria-hidden="true">☾</span> Dark';
    button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }
  button.addEventListener("click", () => {
    const dark = root.dataset.theme !== "dark";
    if (dark) root.dataset.theme = "dark"; else delete root.dataset.theme;
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
    show();
    window.dispatchEvent(new Event("themechange"));
  });
  show();
})();
