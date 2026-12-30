(() => {
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dots = [...document.querySelectorAll(".carousel-dots .dot")];
  const caption = document.getElementById("slideCaption");
  const captions = ["A CLUB WITH PURPOSE", "THE TEAM. THE COMMITMENT.", "THE NEXT CHAPTER"];
  let active = 0;
  let timer;

  function showSlide(index) {
    if (!slides.length) return;
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === active));
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === active);
      dot.setAttribute("aria-current", i === active ? "true" : "false");
    });
    if (caption) caption.textContent = captions[active];
  }
  function startTimer() {
    clearInterval(timer);
    if (slides.length > 1) timer = setInterval(() => showSlide(active + 1), 6500);
  }
  document.getElementById("prevSlide")?.addEventListener("click", () => { showSlide(active - 1); startTimer(); });
  document.getElementById("nextSlide")?.addEventListener("click", () => { showSlide(active + 1); startTimer(); });
  dots.forEach((dot, i) => dot.addEventListener("click", () => { showSlide(i); startTimer(); }));
  showSlide(0);
  startTimer();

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

  document.querySelectorAll("#year").forEach(el => el.textContent = new Date().getFullYear());
  document.getElementById("loginForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const message = document.getElementById("loginMessage");
    if (message) message.textContent = "LOGIN PREVIEW ONLY — AUTHENTICATION WILL BE ENABLED AFTER BACKEND INTEGRATION.";
  });
})();