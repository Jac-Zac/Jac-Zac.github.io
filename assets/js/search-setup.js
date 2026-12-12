(() => {
  const dialog = document.getElementById("site-search");
  const trigger = document.getElementById("search-toggle");
  const input = dialog.querySelector("input");
  const results = dialog.querySelector(".search-results");
  const status = dialog.querySelector('[role="status"]');
  const groups = [...results.querySelectorAll("section")];
  const items = [...results.querySelectorAll("a, button")];
  const normalize = (text) =>
    text
      .toLowerCase()
      .replace(/[’']/g, "")
      .replace(/[^\p{Letter}\d]+/gu, " ")
      .trim();
  const labels = items.map((item) => normalize(item.textContent));
  const terms = items.map((item, i) => labels[i] + " " + normalize(item.dataset.keywords || ""));

  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
  trigger.querySelector("span").textContent = shortcut;
  trigger.setAttribute("aria-label", "Search, " + shortcut);

  let matches = items;
  function filter() {
    const words = normalize(input.value).split(" ");
    const includesAll = (text) => words.every((word) => text.includes(word));
    const index = labels.some(includesAll) ? labels : terms;
    matches = items.filter((item, i) => {
      item.hidden = !includesAll(index[i]);
      return !item.hidden;
    });
    for (const group of groups) group.hidden = !group.querySelector("a:not([hidden]), button:not([hidden])");
    results.scrollTop = 0;
    status.textContent = matches.length ? "" : "No results. Try a project name or topic.";
  }

  function open() {
    if (document.querySelector("dialog[open]")) return;
    input.value = "";
    dialog.showModal();
    filter();
    input.focus();
  }

  trigger.addEventListener("click", open);
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" && !event.isComposing) {
      event.preventDefault();
      if (!event.repeat) dialog.open ? dialog.close() : open();
    }
  });

  input.addEventListener("input", filter);
  dialog.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    } else if (event.key === "Enter" && event.target === input && input.value.trim()) {
      event.preventDefault();
      matches[0]?.click();
    } else if (["ArrowDown", "ArrowUp"].includes(event.key) && matches.length) {
      event.preventDefault();
      const index = matches.indexOf(event.target);
      const next = index + (event.key === "ArrowDown" ? 1 : -1);
      if (index === -1 && next < 0) matches.at(-1).focus();
      else (matches[next] || input).focus();
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.closest("a, button")) dialog.close();
    const theme = event.target.dataset.themeChoice;
    if (theme) setThemeSetting(theme);
  });
})();
