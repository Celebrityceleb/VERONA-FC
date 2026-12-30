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

  let publicEventTicker = null;
  renderPublicEvents();
  window.addEventListener("storage", event => {
    if (event.key === "verona_fc_management_preview_v4") renderPublicEvents();
  });
  window.addEventListener("pageshow", renderPublicEvents);

  function renderPublicEvents() {
    const host = document.getElementById("publicEventsList");
    if (!host) return;
    try {
      const data = JSON.parse(localStorage.getItem("verona_fc_management_preview_v4") || "{}");
      const events = (Array.isArray(data.events) ? data.events : [])
        .filter(e => e && e.visibility === "Public" && e.title && e.datetime && !Number.isNaN(new Date(e.datetime).getTime()) && new Date(e.datetime).getTime() >= Date.now())
        .sort((a, b) => new Date(a.datetime) - new Date(b.datetime));
      if (!events.length) {
        host.innerHTML = '<div class="fixture-empty"><div class="empty-ball">V</div><div><span class="small-label">CLUB CALENDAR</span><h3>No public events have been announced.</h3><p>Confirmed club events will appear here.</p></div></div>';
        if (publicEventTicker) { clearInterval(publicEventTicker); publicEventTicker = null; }
        return;
      }
      host.innerHTML = events.map(e => {
        const date = new Date(e.datetime);
        return '<article class="public-event-card"><span class="small-label">UPCOMING CLUB EVENT</span><h3>' + escapeText(e.title) + '</h3><p>' + escapeText(e.description || '') + '</p><strong>' + escapeText(date.toLocaleString()) + '</strong><span class="public-event-countdown" data-public-countdown="' + escapeText(date.toISOString()) + '"></span></article>';
      }).join('');
      const tick = () => {
        host.querySelectorAll("[data-public-countdown]").forEach(node => {
          let seconds = Math.max(0, Math.floor((new Date(node.dataset.publicCountdown).getTime() - Date.now()) / 1000));
          const days = Math.floor(seconds / 86400); seconds %= 86400;
          const hours = Math.floor(seconds / 3600); seconds %= 3600;
          const minutes = Math.floor(seconds / 60); const secs = seconds % 60;
          node.textContent = days + "d " + hours + "h " + minutes + "m " + secs + "s remaining";
        });
      };
      tick();
      if (publicEventTicker) clearInterval(publicEventTicker);
      publicEventTicker = setInterval(() => {
        tick();
        const expired = events.some(e => new Date(e.datetime).getTime() < Date.now());
        if (expired) renderPublicEvents();
      }, 1000);
    } catch (error) {
      console.warn("Public event preview unavailable:", error);
      host.innerHTML = '<div class="fixture-empty"><div class="empty-ball">V</div><div><span class="small-label">CLUB CALENDAR</span><h3>Club events are temporarily unavailable.</h3><p>Please check again shortly.</p></div></div>';
    }
  }
  function escapeText(value) { return String(value ?? "").replace(/[&<>"\']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","\'":"&#39;"}[c])); }

  // The controls are ready for management-fed collections.
  // Empty states remain visible until the club publishes player and gallery records.
  ["playerPrev", "playerNext", "galleryPrev", "galleryNext"].forEach(id => {
    document.getElementById(id)?.addEventListener("click", () => {});
  });
})();