for (const block of document.querySelectorAll("pre")) {
  const code = block.querySelector("pre:not(.lineno)") || block.querySelector("code");
  if (!code || block.closest("pre pre") || /language-(chartjs|diff2html|echarts|geojson|mermaid|plotly|vega_lite)/.test(code.className)) continue;

  const wrapper = document.createElement("div");
  wrapper.className = "code-display-wrapper";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy";
  const label = block.classList.contains("bibtex") ? "Copy BibTeX" : "Copy code";
  button.textContent = label;
  button.setAttribute("aria-live", "polite");

  let reset;
  button.addEventListener("click", async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
      button.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = "Selected for copying";
    }
    reset = setTimeout(() => (button.textContent = label), 2500);
  });

  block.before(wrapper);
  wrapper.append(block, button);
}
