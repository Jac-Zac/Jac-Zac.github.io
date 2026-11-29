$(document).ready(function () {
  if (typeof mediumZoom !== "function") return;

  const zoom = mediumZoom("[data-zoomable]", {
    background: getComputedStyle(document.documentElement).getPropertyValue("--global-bg-color") + "ee",
  });
  window.medium_zoom = zoom;

  // The library keeps the transition running if Escape is pressed during opening.
  const closeZoom = () => zoom.close();
  zoom.on("open", ({ target }) => {
    const cancelOpening = ({ key }) => {
      if (key === "Escape") target.addEventListener("medium-zoom:opened", closeZoom, { once: true });
    };
    document.addEventListener("keyup", cancelOpening);
    target.addEventListener("medium-zoom:opened", () => document.removeEventListener("keyup", cancelOpening), { once: true });
  });

  document.querySelectorAll(".figure-zoom").forEach((link) => {
    const image = link.querySelector("[data-zoomable]");
    link.addEventListener("click", (event) => {
      event.stopPropagation();
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !image.complete || !image.naturalWidth) return;

      event.preventDefault();
      zoom.toggle({ target: image });
    });
  });
});
