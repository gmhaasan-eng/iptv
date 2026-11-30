const directory = document.getElementById("channel-directory");
const selector = document.getElementById("channel-group");
const search = document.getElementById("channel-search");
const status = document.getElementById("channel-result");
const format = new Intl.NumberFormat(document.documentElement.lang === "bn" ? "bn-BD" : "en");
const groups = Array.from(directory.querySelectorAll("[data-channel-group]"), section => ({
  section,
  rows: Array.from(section.querySelectorAll("li"), row => ({
    row,
    text: Array.from(row.querySelectorAll("[data-channel-name], small"), element => element.textContent)
      .join(" ").replace(/\s+/g, " ").trim().toLocaleLowerCase()
  }))
}));

const requested = new URLSearchParams(location.search).get("list");
if (groups.some(({section}) => section.dataset.channelGroup === requested)) selector.value = requested;

function render() {
  const query = search.value.trim().toLocaleLowerCase();
  let count = 0;
  for (const {section, rows} of groups) {
    const active = section.dataset.channelGroup === selector.value;
    section.hidden = !active;
    if (!active) continue;
    for (const {row, text} of rows) {
      const matches = text.includes(query);
      row.hidden = !matches;
      if (matches) count++;
    }
  }
  status.textContent = count ? format.format(count) + " " + directory.dataset.resultLabel : directory.dataset.empty;
}

selector.closest(".catalog-controls").hidden = false;
selector.addEventListener("change", render);
search.addEventListener("input", render);
render();
