(() => {
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");
  menuToggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  }));
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Empty states stay in place until management supplies actual player, match and photo records.
  // The navigation controls are retained for the future dynamic collections.
  ["playerPrev", "playerNext", "galleryPrev", "galleryNext"].forEach(id => {
    document.getElementById(id)?.addEventListener("click", () => {});
  });
})();