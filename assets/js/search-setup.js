(() => {
  const dialog = document.getElementById("site-search");
  const trigger = document.getElementById("search-toggle");
  const input = dialog.querySelector("input");
  const results = dialog.querySelector(".search-results");
  const status = dialog.querySelector('[role="status"]');
  const groups = [...results.children];
  const items = [...results.querySelectorAll("a, button")];
  const tokens = (text) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Mark}|[’']/gu, "")
      .replace(/\bc\+\+/g, "cpp")
      .match(/[\p{Letter}\d]+/gu) || [];

  const index = items.map((node) => {
    const title = tokens(node.textContent);
    return { node, title, words: [...title, ...tokens(node.dataset.keywords || "")] };
  });
  const vocabulary = new Set(index.flatMap((entry) => entry.words));

  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
  trigger.querySelector("span").textContent = shortcut;
  trigger.setAttribute("aria-label", "Search, " + shortcut);

  let matches = items;
  function filter() {
    const query = tokens(input.value);
    // Match whole words when possible, so SPAR doesn't also find "sparsity".
    const includesAll = (words) => query.every((term) => (vocabulary.has(term) ? words.includes(term) : words.some((word) => word.startsWith(term))));

    if (input.value.trim()) {
      const hits = query.length ? index.filter((entry) => includesAll(entry.words)) : [];
      hits.sort((a, b) => Number(includesAll(b.title)) - Number(includesAll(a.title)));
      matches = hits.map(({ node }) => node.cloneNode(true));
      results.replaceChildren(...matches);
    } else {
      results.replaceChildren(...groups);
      matches = items;
    }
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
