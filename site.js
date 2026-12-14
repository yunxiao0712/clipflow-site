// Apply the preferred appearance before CSS loads, including on a deep link.
(() => {
  const root = document.documentElement;
  const key = "clipflow.appearance";
  const system = matchMedia("(prefers-color-scheme: dark)");
  let preference;
  try { preference = localStorage.getItem(key); } catch { /* Private browsing */ }

  function applyTheme() {
    const theme = preference === "light" || preference === "dark" ? preference
      : system.matches ? "dark" : "light";
    root.dataset.theme = theme;
    const button = document.querySelector(".theme");
    if (!button) return;
    const label = theme === "dark" ? button.dataset.light : button.dataset.dark;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.hidden = false;
    for (const image of document.querySelectorAll("[data-themed]")) {
      const src = image.getAttribute("src");
      const next = src.replace(/-(light|dark)(?=\.|-demo)/, "-" + theme);
      if (next !== src) image.setAttribute("src", next);
    }
  }
  applyTheme();
  system.addEventListener("change", applyTheme);
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) {
      preference = event.newValue;
      applyTheme();
    }
  });
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    try { preference = localStorage.getItem(key); } catch { /* Keep the current choice. */ }
    applyTheme();
  });

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme();
    document.querySelector(".theme").addEventListener("click", () => {
      preference = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme();
      try { localStorage.setItem(key, preference); } catch { /* Storage is optional. */ }
    });
    const menu = document.querySelector(".menu");
    const sections = document.querySelector(".sections");
    const setMenu = open => {
      menu.setAttribute("aria-expanded", String(open));
      sections.classList.toggle("visible", open);
    };
    menu.hidden = false;
    menu.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") !== "true";
      setMenu(open);
      if (open) sections.querySelector("a").focus();
    });
    document.addEventListener("click", event => {
      if (!menu.contains(event.target)) setMenu(false);
    });
    document.addEventListener("focusin", event => {
      if (!sections.contains(event.target) && !menu.contains(event.target)) setMenu(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && sections.classList.contains("visible")) {
        setMenu(false);
        menu.focus();
      }
    });
    const header = document.querySelector("header");
    const language = document.querySelector(".locale");
    function localizeAnchor() {
      language.hash = document.getElementById(location.hash.slice(1)) ? location.hash : "";
    }
    localizeAnchor();
    window.addEventListener("hashchange", localizeAnchor);

    const links = [...document.querySelectorAll(".contents a")];
    const chapters = [...document.querySelectorAll(".policy section")];
    let current;
    function onScroll() {
      header.classList.toggle("scrolled", scrollY > 16);
      if (!chapters.length) return;
      let index = 0;
      chapters.forEach((chapter, i) => {
        if (chapter.getBoundingClientRect().top <= 128) index = i;
      });
      if (innerHeight + scrollY >= root.scrollHeight - 2) index = chapters.length - 1;
      if (current !== links[index]) {
        current?.removeAttribute("aria-current");
        current = links[index];
        current.setAttribute("aria-current", "location");
      }
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  });
})();
