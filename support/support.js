// Build the local search index from the same text that appears on the page.
const lookup = document.querySelector(".lookup");
const input = lookup.querySelector("input");
const matches = document.getElementById("matches");
const hits = matches.querySelector(".hits");
const statusLabel = lookup.querySelector('[role="status"]');
const normalize = text => text.normalize("NFKC").toLowerCase();
const entries = [...document.querySelectorAll("details")].map(section => {
  const guide = section.matches(".lesson");
  const title = section.querySelector(guide ? "summary b" : "summary").textContent;
  const category = document.querySelector(guide ? "#guides-title" : "#faq-title").textContent;
  const body = [...section.querySelectorAll("p")].map(p => p.textContent).join(" ");
  const text = normalize([title, section.querySelector("small")?.textContent || "", body, section.dataset.keywords || ""].join(" "));
  return { id: section.id, title, category, text };
});

function hideResults() {
  matches.hidden = true;
  statusLabel.textContent = "";
}

function showResults() {
  const query = input.value.trim();
  if (!query) return hideResults();
  const terms = query.split(/\s+/).map(normalize);
  const results = entries.filter(entry => terms.every(term => entry.text.includes(term)));
  const inTitle = entry => terms.every(term => normalize(entry.title).includes(term));
  results.sort((a, b) => Number(inTitle(b)) - Number(inTitle(a)));

  hits.replaceChildren(...results.map(entry => {
    const link = document.createElement("a");
    link.href = "#" + entry.id;
    const category = document.createElement("small");
    category.textContent = entry.category;
    link.append(category, entry.title);
    return link;
  }));
  const empty = matches.querySelector("p");
  empty.hidden = results.length > 0;
  matches.hidden = false;
  matches.scrollTop = 0;
  statusLabel.textContent = results.length ? statusLabel.dataset.label + " " + results.length : empty.textContent;
}

input.addEventListener("input", showResults);
input.addEventListener("focus", showResults);
input.addEventListener("click", showResults);
lookup.querySelector("form").addEventListener("submit", event => {
  event.preventDefault();
  showResults();
  hits.firstElementChild?.click();
});
lookup.addEventListener("keydown", event => {
  if (event.isComposing || matches.hidden) return;
  if (event.key === "Escape") {
    event.preventDefault();
    input.focus();
    hideResults();
  } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const links = [input, ...matches.querySelectorAll("a")];
    const step = event.key === "ArrowDown" ? 1 : -1;
    links[(links.indexOf(event.target) + step + links.length) % links.length].focus();
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "/" && event.target !== input && !event.metaKey && !event.ctrlKey && !event.altKey) {
    event.preventDefault();
    input.focus();
    input.select();
  }
});
document.addEventListener("focusin", event => {
  if (!lookup.contains(event.target)) hideResults();
});
document.addEventListener("click", event => {
  if (!lookup.contains(event.target) || event.target.closest("a")) hideResults();
  // A second click on the same fragment won't dispatch hashchange.
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash) revealAnswer();
});

for (const lesson of document.querySelectorAll(".lesson")) {
  lesson.addEventListener("toggle", () => {
    if (!lesson.open) lesson.querySelector("video").pause();
    else lesson.scrollIntoView({ block: "start" });
  });
}

function revealAnswer() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target?.matches("details")) return;
  target.open = true;
  target.querySelector("summary").focus({ preventScroll: true });
  target.scrollIntoView({ block: "start" });
}

lookup.hidden = false;
window.addEventListener("hashchange", revealAnswer);
revealAnswer();
