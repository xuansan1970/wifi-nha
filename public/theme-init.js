(() => {
  try {
    const q = new URLSearchParams(location.search).get("theme");
    const t = (q === "light" || q === "dark") ? q : (localStorage.getItem("nm_theme") || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light"));
    document.documentElement.dataset.theme = t;
    if (window.parent !== window) document.documentElement.classList.add("embed");
    document.documentElement.style.colorScheme = t;
    localStorage.setItem("nm_theme", t);
    const m = document.getElementById("metaTheme");
    if (m) m.content = t === "dark" ? "#0F1422" : "#EEF1F5";
  } catch (e) {}
})();
