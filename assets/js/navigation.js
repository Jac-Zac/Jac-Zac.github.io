(() => {
  const navbar = document.getElementById("navbar");
  const toggle = navbar.querySelector(".navbar-toggler");
  const menu = document.getElementById("navbarNav");
  const setOpen = (open) => {
    menu.classList.toggle("show", open);
    toggle.classList.toggle("collapsed", !open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => setOpen(!menu.classList.contains("show")));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("show")) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (menu.classList.contains("show") && !toggle.contains(event.target) && !event.target.closest(".dropdown-toggle")) setOpen(false);
  });
  navbar.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !navbar.contains(event.relatedTarget)) setOpen(false);
  });

  const progress = document.getElementById("progress");
  const topLink = document.getElementById("back-to-top");
  if (!progress && !topLink) return;

  const onScroll = () => {
    if (progress) progress.value = window.scrollY;
    if (topLink) topLink.hidden = window.scrollY < window.innerHeight;
  };
  const onResize = () => {
    if (progress) progress.max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    onScroll();
  };
  new ResizeObserver(onResize).observe(document.body);
  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", onScroll, { passive: true });
  onResize();
})();
