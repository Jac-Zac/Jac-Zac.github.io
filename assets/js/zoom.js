(() => {
  const viewer = document.getElementById("figure-viewer");
  if (!viewer?.showModal) return;
  const frame = viewer.querySelector(".viewer-frame");
  const size = viewer.querySelector(".viewer-size");
  const original = document.createElement("a");
  original.textContent = "Open image";
  original.target = "_blank";
  original.rel = "noopener";

  function setSize(actual) {
    const image = frame.querySelector("img");
    if (!image) return;
    size.hidden = image.naturalWidth <= frame.clientWidth && image.naturalHeight <= frame.clientHeight;
    if (size.hidden) actual = false;
    frame.classList.toggle("actual-size", actual);
    size.textContent = actual ? "Fit to screen" : "Actual size";
    frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2;
    frame.scrollTop = (frame.scrollHeight - frame.clientHeight) / 2;
  }

  for (const link of document.querySelectorAll(".figure-zoom")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const thumbnail = link.querySelector("img");
      const image = new Image();
      image.alt = thumbnail.alt;
      image.src = thumbnail.currentSrc || thumbnail.src;
      frame.replaceChildren(image);
      original.href = link.href;
      size.after(original);
      viewer.showModal();
      setSize(false);

      // Keep the thumbnail visible until the original has decoded.
      const full = new Image();
      full.alt = image.alt;
      full.src = link.href;
      full
        .decode()
        .then(() => {
          if (image.parentElement !== frame) return;
          image.replaceWith(full);
          setSize(frame.classList.contains("actual-size"));
        })
        .catch(() => {
          // The displayed preview and direct link are still usable.
        });
    });
  }

  size.addEventListener("click", () => setSize(!frame.classList.contains("actual-size")));
  frame.addEventListener("click", (event) => {
    if (event.target === frame) viewer.close();
    else size.click();
  });
  new ResizeObserver(() => setSize(frame.classList.contains("actual-size"))).observe(frame);
  viewer.addEventListener("close", () => {
    if (!viewer.open) frame.replaceChildren();
  });
})();
