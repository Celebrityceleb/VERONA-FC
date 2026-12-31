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
  renderPublicFixtures();
  setInterval(renderPublicFixtures,1000);
  window.addEventListener("storage", event => {
    if (event.key === "verona_fc_management_preview_v4") renderPublicEvents();
  });
  window.addEventListener("pageshow", () => { renderPublicEvents(); renderPublicFixtures(); });
  window.addEventListener("storage", event => {
    if (event.key === "verona_fc_management_preview_v4") renderPublicFixtures();
  });
  window.addEventListener("verona:data-updated", renderPublicFixtures);


function renderPublicFixtures(){
 const host=document.getElementById("publicFixturesList");if(!host)return;
 try{
  const data=JSON.parse(localStorage.getItem("verona_fc_management_preview_v4")||"{}"),fixtures=Array.isArray(data.fixtures)?data.fixtures:[],matches=Array.isArray(data.matches)?data.matches:[],profiles=Array.isArray(data.timeProfiles)?data.timeProfiles:[];
  const live=matches.filter(m=>["LIVE","Half-Time","Awaiting Finalisation"].includes(m.status)),liveIds=new Set(live.map(m=>m.fixtureId));
  const upcoming=fixtures.filter(f=>f&&!liveIds.has(f.id)&&!["Played","Full-Time","Cancelled"].includes(f.status)).sort((a,b)=>new Date((a.date||"")+"T"+(a.time||"00:00"))-new Date((b.date||"")+"T"+(b.time||"00:00")));
  const played=fixtures.filter(f=>f&&f.status==="Played").sort((a,b)=>new Date((b.date||"")+"T"+(b.time||"00:00"))-new Date((a.date||"")+"T"+(a.time||"00:00"))).slice(0,5);
  const dateLabel=f=>{const d=new Date((f.date||"")+"T"+(f.time||"00:00"));return Number.isNaN(d.getTime())?escapeText(f.date||"Date to be confirmed"):escapeText(d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"}))+(f.time?" · "+escapeText(f.time):"");};
  const liveCard=m=>{const f=fixtures.find(x=>x.id===m.fixtureId);if(!f)return "";const c=m.clock||{},p=profiles.find(x=>x.id===m.timeProfileId),elapsed=Number(c.elapsed||0)+(c.running&&c.updatedAt?Math.floor((Date.now()-c.updatedAt)/1000):0),add=Number(p?.additionalTimeMinutes||0),base=c.phase==="Second Half"?Number(p?.firstHalfMinutes||45)+add:c.phase==="Extra Time"?Number(p?.firstHalfMinutes||45)+Number(p?.secondHalfMinutes||45)+2*add:0,minute=Math.max(1,Math.ceil(base+elapsed/60)),breakLeft=c.breakRemainingMs??(c.breakEndsAt?Math.max(0,c.breakEndsAt-Date.now()):0),label=c.phase==="Half-Time"?"HALF-TIME BREAK · "+Math.ceil(breakLeft/60000)+" MIN LEFT":c.phase.toUpperCase()+" · "+minute+"′";const events=(m.events||[]).slice().sort((x,y)=>x.createdAt-y.createdAt).map(e=>{const pl=(data.players||[]).find(x=>x.id===e.playerId),as=(data.players||[]).find(x=>x.id===e.assistPlayerId),off=(data.players||[]).find(x=>x.id===e.playerOffId),on=(data.players||[]).find(x=>x.id===e.playerOnId),ico=e.type==="Goal"?"⚽":e.type==="Yellow Card"?"🟨":e.type==="Red Card"?"🟥":e.type==="Substitution"?"🔄":"📝";return '<div class="public-live-event"><b>'+Number(e.minute||0)+'′</b><span>'+ico+'</span><div><strong>'+escapeText(e.type)+(pl?" · "+escapeText(pl.name):"")+(off||on?" · "+escapeText(off?.name||"")+" → "+escapeText(on?.name||""):"")+(e.team&&e.team!=="Verona FC"?" · "+escapeText(e.team):"")+'</strong>'+(as?'<small>👟 Assist · '+escapeText(as.name)+'</small>':"")+(e.notes?'<small>'+escapeText(e.notes)+'</small>':"")+'</div></div>';}).join("");const status=m.status==="Awaiting Finalisation"?"FULL TIME · RESULT PENDING":"● LIVE";return '<article class="public-fixture-card public-live-card"><div class="public-fixture-meta"><span class="public-live-pill">'+status+'</span><span>'+dateLabel(f)+'</span></div><div class="public-fixture-teams"><div class="public-fixture-team"><b>VERONA FC</b><small>VERONA</small></div><strong class="public-live-score">'+Number(m.veronaGoals||0)+' – '+Number(m.opponentGoals||0)+'</strong><div class="public-fixture-team"><b>'+escapeText(f.opponent)+'</b><small>OPPOSITION</small></div></div><div class="public-fixture-venue">'+escapeText(f.competition||"MATCH")+' · '+label+'</div><div class="public-live-timeline">'+(events||'<p class="public-no-events">Match events will appear here as they are recorded.</p>')+'</div></article>';};
  const card=f=>'<article class="public-fixture-card"><div class="public-fixture-meta"><span class="small-label">'+escapeText(f.competition||"CLUB FIXTURE")+'</span><span>'+dateLabel(f)+'</span></div><div class="public-fixture-teams"><div class="public-fixture-team '+(f.side==="Away"?"muted":"")+'"><b>'+(f.side==="Away"?escapeText(f.opponent):"VERONA FC")+'</b><small>'+(f.side==="Away"?"AWAY":"HOME")+'</small></div><span class="public-fixture-vs">VS</span><div class="public-fixture-team '+(f.side==="Away"?"":"muted")+'"><b>'+(f.side==="Away"?"VERONA FC":escapeText(f.opponent))+'</b><small>'+(f.side==="Away"?"HOME":"AWAY")+'</small></div></div><div class="public-fixture-venue">'+escapeText(f.venue||"Venue to be confirmed")+'</div></article>';
  const result=f=>'<article class="public-result-card"><div><span class="small-label">'+escapeText(f.competition||"MATCH RESULT")+'</span><p>'+dateLabel(f)+'</p></div><strong>VERONA FC <b>'+Number(f.veronaGoals!==undefined?f.veronaGoals:(f.side==="Away"?f.awayGoals:f.homeGoals)||0)+' – '+Number(f.opponentGoals!==undefined?f.opponentGoals:(f.side==="Away"?f.homeGoals:f.awayGoals)||0)+'</b> '+escapeText(f.opponent)+'</strong></article>';
  const empty='<div class="fixture-empty"><div class="empty-ball">V</div><div><span class="small-label">NO UPCOMING MATCHES</span><h3>Nothing on the fixture list just yet.</h3><p>When the next match is confirmed, the details will appear here.</p></div></div>';
  host.innerHTML=live.map(liveCard).join("")+upcoming.map(card).join("")+(!live.length&&!upcoming.length?empty:"");
  const formHost=document.querySelector(".form-track");if(formHost)formHost.innerHTML=played.length?played.map(result).join(""):'<div class="form-empty">No match results have been recorded yet.</div>';
 }catch(error){console.warn("Public fixture preview unavailable:",error);}
}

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