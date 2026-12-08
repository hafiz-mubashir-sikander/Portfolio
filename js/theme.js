(function () {
  "use strict";
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const colors = document.querySelectorAll('meta[name="theme-color"]');
  let animation;

  try {
    const saved = localStorage.getItem("th");
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch (error) {}

  const theme = () => root.dataset.theme || (system.matches ? "dark" : "light");
  const updateColor = () => {
    const background = getComputedStyle(root).backgroundColor;
    colors.forEach(color => { color.content = background; });
  };
  updateColor();
  system.addEventListener("change", updateColor);

  document.addEventListener("click", event => {
    if (!event.target.closest(".theme-btn")) return;
    const next = theme() === "dark" ? "light" : "dark";
    document.body.classList.add("theme-anim");
    root.dataset.theme = next;
    try { localStorage.setItem("th", next); } catch (error) {}
    updateColor();
    clearTimeout(animation);
    animation = setTimeout(() => document.body.classList.remove("theme-anim"), 450);
  });
})();
