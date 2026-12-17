// Apply the preferred appearance before CSS loads, including on a deep link.
(() => {
  const root = document.documentElement;
  const key = "clipflow.appearance";
  const offline = location.protocol === "file:";
  const directory = new URL(".", location.href).href;
  const valid = value => value === "light" || value === "dark";
  let preference, stored;

  function readTheme() {
    const carried = new URL(location.href).searchParams.get("theme");
    try { stored = localStorage.getItem(key); } catch { stored = null; }
    // Some browsers isolate local files or block storage entirely.
    preference = valid(stored) && !(offline && valid(carried)) ? stored : carried;
  }

  function carryTheme() {
    if (!valid(preference) || (!offline && stored === preference)) return;
    const url = new URL(location.href);
    url.searchParams.set("theme", preference);
    if (url.href !== location.href) {
      try { history.replaceState(history.state, "", url); } catch { /* Local file restrictions */ }
    }
    // Keep fragments, external URLs and the App Store download links intact.
    for (const link of document.querySelectorAll('a[href]:not([href^="#"])')) {
      if (!link.href.startsWith(directory)) continue;
      if (!/^(index|support|privacy)(-zh)?\.html([?#]|$)/.test(link.href.slice(directory.length))) continue;
      const params = new URLSearchParams(link.search);
      params.set("theme", preference);
      link.search = params;
    }
  }

  function applyTheme() {
    const theme = preference === "dark" ? "dark" : "light";
    root.dataset.theme = theme;
    const button = document.querySelector(".theme");
    if (!button) return;
    const label = theme === "dark" ? button.dataset.light : button.dataset.dark;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.hidden = false;
    carryTheme();
    for (const image of document.querySelectorAll("img[data-themed][src]")) {
      const src = image.getAttribute("src");
      const next = src.replace(/-(light|dark)(?=\.|-demo)/, "-" + theme);
      if (next !== src) image.setAttribute("src", next);
    }
  }
  readTheme();
  applyTheme();
  window.addEventListener("storage", event => {
    if (!offline && (event.key === key || event.key === null)) {
      stored = preference = event.newValue;
      applyTheme();
    }
  });
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    readTheme();
    applyTheme();
  });

  root.classList.add("scripted");
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelector(".theme").addEventListener("click", () => {
      preference = root.dataset.theme === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(key, preference);
        stored = localStorage.getItem(key);
      } catch { stored = null; }
      applyTheme();
    });
    applyTheme();
  });

  document.addEventListener("DOMContentLoaded", () => {
    const videos = [...document.querySelectorAll("video")];
    const visible = "IntersectionObserver" in window && new IntersectionObserver(entries => {
      for (const entry of entries) if (!entry.isIntersecting) entry.target.pause();
    });
    for (const video of videos) {
      if (visible) visible.observe(video);
      video.addEventListener("play", () => {
        for (const other of videos) if (other !== video) other.pause();
      });
      const steps = video.nextElementSibling;
      if (!steps?.matches("figcaption")) continue;
      steps.hidden = false;
      const buttons = steps.querySelectorAll("button");
      for (const step of buttons) {
        step.addEventListener("click", () => {
          video.pause();
          video.preload = "auto";
          video.currentTime = Number(step.dataset.time);
        });
      }
      video.addEventListener("timeupdate", () => {
        for (const step of buttons) {
          const active = Math.abs(video.currentTime - Number(step.dataset.time)) < 0.26;
          step.setAttribute("aria-pressed", String(active));
        }
      });
    }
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
