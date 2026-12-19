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

// Each story is visible without scripting. Play at most once, only when in view.
if ("IntersectionObserver" in window && !navigator.connection?.saveData) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const observer = new IntersectionObserver(entries => {
    for (const { target: clip, intersectionRatio } of entries) {
      if (intersectionRatio < 0.65 || reduceMotion.matches || document.hidden) continue;
      observer.unobserve(clip);
      if (clip.paused && !clip.currentTime && !document.fullscreenElement)
        clip.play().catch(() => {}); // Native controls work if autoplay is blocked.
    }
  }, { threshold: 0.65 });
  for (const clip of document.querySelectorAll(".scene video")) {
    observer.observe(clip);
    for (const event of ["play", "seeking", "pointerdown", "keydown"])
      clip.addEventListener(event, () => observer.unobserve(clip), { once: true });
  }
}
