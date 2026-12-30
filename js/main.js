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

  renderPublicEvents();

  function renderPublicEvents() {
    const host = document.getElementById("publicEventsList");
    if (!host) return;
    try {
      const data = JSON.parse(localStorage.getItem("verona_fc_management_preview_v3") || "{}");
      const events = (data.events || []).filter(e => e.visibility === "Public" && new Date(e.datetime).getTime() >= Date.now()).sort((a,b) => new Date(a.datetime)-new Date(b.datetime));
      if (!events.length) return;
      host.innerHTML = events.map(e => `<article class="public-event-card"><span class="small-label">UPCOMING CLUB EVENT</span><h3>${escapeText(e.title)}</h3><p>${escapeText(e.description || "")}</p><strong>${new Date(e.datetime).toLocaleString()}</strong><span class="public-event-countdown" data-public-countdown="${escapeText(e.datetime)}"></span></article>`).join("");
      const tick = () => host.querySelectorAll("[data-public-countdown]").forEach(n => { let s=Math.max(0,Math.floor((new Date(n.dataset.publicCountdown).getTime()-Date.now())/1000)); const d=Math.floor(s/86400);s%=86400;const h=Math.floor(s/3600);s%=3600;const m=Math.floor(s/60);const sec=s%60;n.textContent = d+"d "+h+"h "+m+"m "+sec+"s remaining"; });
      tick(); setInterval(tick,1000);
    } catch (error) { console.warn("Public event preview unavailable", error); }
  }
  function escapeText(value) { return String(value ?? "").replace(/[&<>"\']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","\'":"&#39;"}[c])); }

  // The controls are ready for management-fed collections.
  // Empty states remain visible until the club publishes player and gallery records.
  ["playerPrev", "playerNext", "galleryPrev", "galleryNext"].forEach(id => {
    document.getElementById(id)?.addEventListener("click", () => {});
  });
})();