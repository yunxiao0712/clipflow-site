// This playground only filters the sample cards in the document.
const library = document.querySelector(".library");
const filters = library.querySelector(".filters");
const search = library.querySelector("input");
const strip = library.querySelector(".examples");
const empty = library.querySelector(".no-clips");
const cards = [...strip.querySelectorAll(".clip")];
let filter = "";

function update() {
  const term = search.value.trim().toLowerCase();
  let count = 0;
  for (const button of filters.children) {
    button.setAttribute("aria-pressed", String(filter === button.dataset.filter));
  }
  for (const card of cards) {
    const tags = card.dataset.tags.split(" ");
    const text = card.textContent.toLowerCase();
    card.hidden = (filter && !tags.includes(filter)) || !text.includes(term);
    if (!card.hidden) count++;
  }
  empty.hidden = count > 0;
  strip.scrollLeft = 0;
}
filters.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  filter = button.dataset.filter;
  update();
});
search.addEventListener("input", update);
empty.querySelector("button").addEventListener("click", () => {
  filter = search.value = "";
  update();
  search.focus();
});
search.parentElement.hidden = filters.hidden = false;
update();

// Keep the full shelf and every tutorial usable without JavaScript.
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
for (const gallery of document.querySelectorAll(".gallery")) {
  const switcher = gallery.querySelector(".switcher");
  const buttons = [...switcher.children];
  function select(active, play) {
    for (const button of buttons) {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      const clip = panel.querySelector("video");
      const selected = button === active;
      panel.hidden = !selected;
      button.setAttribute("aria-pressed", String(selected));
      if (!selected) clip.pause();
      else if (play) {
        clip.currentTime = 0;
        clip.play().catch(() => {}); // The native controls remain available.
      }
    }
  }
  switcher.hidden = false;
  select(buttons[0], false);
  for (const button of buttons) {
    button.addEventListener("click", () => select(button, !reduceMotion.matches));
  }
  // Start only the first visible scene, once. Never restart after a manual pause or seek.
  if ("IntersectionObserver" in window && !navigator.connection?.saveData) {
    const clip = gallery.querySelector("video");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.6) return;
      observer.disconnect();
      if (!reduceMotion.matches && !document.hidden && clip.paused && !clip.currentTime)
        clip.play().catch(() => {});
    }, { threshold: 0.6 });
    observer.observe(clip);
    for (const action of ["play", "seeking"])
      clip.addEventListener(action, () => observer.disconnect(), { once: true });
    switcher.addEventListener("click", () => observer.disconnect(), { once: true });
  }
  if (gallery.closest("#showcase")) {
    document.querySelector(".watch").addEventListener("click", () => select(buttons[0], true));
  }
}
