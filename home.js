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

const features = [...document.querySelectorAll(".feature")];
function showFeature(selected) {
  for (const feature of features) {
    const button = feature.querySelector("button");
    const active = feature === selected;
    button.hidden = false;
    button.setAttribute("aria-pressed", String(active));
    document.getElementById(button.getAttribute("aria-controls")).hidden = !active;
    feature.querySelector("p").hidden = !active;
  }
}
for (const feature of features) {
  feature.querySelector("button").addEventListener("click", () => showFeature(feature));
}
showFeature(features[0]);
