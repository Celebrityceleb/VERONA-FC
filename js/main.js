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
  renderPublicSquad();
  setInterval(renderPublicFixtures,1000);
  window.addEventListener("storage", event => {
    if (event.key === "verona_fc_management_preview_v4") { renderPublicEvents(); renderPublicSquad(); }
  });
  window.addEventListener("pageshow", () => { renderPublicEvents(); renderPublicFixtures(); renderPublicSquad(); });
  window.addEventListener("storage", event => {
    if (event.key === "verona_fc_management_preview_v4") renderPublicFixtures();
  });
  window.addEventListener("verona:data-updated", () => { renderPublicFixtures(); renderPublicSquad(); });



let squadAutoTimer=null,squadResumeTimer=null,squadDrag=null;
function renderPublicSquad(){
 const track=document.getElementById("playerTrack"),viewport=document.getElementById("playerViewport");
 if(!track||!viewport)return;
 try{
  const data=JSON.parse(localStorage.getItem("verona_fc_management_preview_v4")||"{}");
  const players=(Array.isArray(data.players)?data.players:[]).filter(p=>p&&String(p.status||"").toLowerCase()==="active");
  const coaches=(Array.isArray(data.coaches)?data.coaches:[]).filter(c=>c&&String(c.status||"").toLowerCase()==="active");
  const nigeriaFlag='<span class="squad-flag-ng" role="img" aria-label="Nigeria flag"><i></i><i></i><i></i></span>';

  const shortPosition=(value)=>{const v=String(value||"").trim().toLowerCase().replace(/[_-]+/g," ").replace(/\s+/g," ");const map={"gk":"GK","goalkeeper":"GK","goal keeper":"GK","keeper":"GK","df":"DF","defender":"DF","cb":"CB","centre back":"CB","center back":"CB","centre half":"CB","center half":"CB","lcb":"LCB","left centre back":"LCB","left center back":"LCB","rcb":"RCB","right centre back":"RCB","right center back":"RCB","lb":"LB","left back":"LB","left full back":"LB","left fullback":"LB","left full-back":"LB","rb":"RB","right back":"RB","right full back":"RB","right fullback":"RB","right full-back":"RB","fb":"FB","full back":"FB","fullback":"FB","lwb":"LWB","left wing back":"LWB","left wingback":"LWB","rwb":"RWB","right wing back":"RWB","right wingback":"RWB","wb":"WB","wing back":"WB","cm":"CM","central midfielder":"CM","central midfield":"CM","centre midfielder":"CM","center midfielder":"CM","dm":"DM","defensive midfielder":"DM","defensive midfield":"DM","am":"AM","attacking midfielder":"AM","attacking midfield":"AM","lm":"LM","left midfielder":"LM","rm":"RM","right midfielder":"RM","lw":"LW","left winger":"LW","left wing":"LW","left wing forward":"LWF","rw":"RW","right winger":"RW","right wing":"RW","right wing forward":"RWF","winger":"W","wing":"W","st":"ST","striker":"ST","cf":"CF","centre forward":"CF","center forward":"CF","fw":"FW","forward":"FW","ss":"SS","second striker":"SS","attacking forward":"AF","sweeper":"SW"};return map[v]||String(value||"PLAYER").toUpperCase();};

  const director='<article class="squad-person-card director-card"><div class="squad-card-shell"><div class="squad-person-photo director-photo"><span class="squad-crest">VFC</span><span class="squad-card-tag">CLUB LEADERSHIP</span></div><div class="squad-card-name"><span>DIRECTOR</span><h3>Club Director</h3></div><div class="squad-card-details"><span class="squad-detail-chip">CLUB MANAGER ★</span></div></div></article>';
  const coachCards=coaches.map(c=>'<article class="squad-person-card coach-card"><div class="squad-card-shell"><div class="squad-person-photo">'+(c.photoData?'<img src="'+escapeText(c.photoData)+'" alt="'+escapeText(c.name||"Coach")+'">':'<span class="squad-crest">VFC</span>')+'<span class="squad-card-tag">COACHING STAFF</span></div><div class="squad-card-name"><span>VERONA FC STAFF</span><h3>'+escapeText(c.name||"Coach")+'</h3></div><div class="squad-card-details"><span class="squad-detail-chip">'+escapeText(c.role||"COACH")+'</span></div></div></article>').join("");
  const playerCards=players.map(p=>'<article class="squad-person-card player-card"><div class="squad-card-shell"><div class="squad-person-photo">'+(p.photoData?'<img src="'+escapeText(p.photoData)+'" alt="'+escapeText(p.name||"Player")+'">':'<span class="squad-crest">VFC</span>')+'<span class="squad-card-tag">FIRST TEAM</span></div><div class="squad-card-name"><span>FIRST TEAM</span><h3>'+escapeText(p.name||"Player")+(p.number!==""&&p.number!==null&&p.number!==undefined?' <b class="squad-name-number" aria-label="Jersey number '+escapeText(p.number)+'">'+escapeText(p.number)+'</b>':"")+'</h3></div><div class="squad-card-details"><span class="squad-flag-wrap">'+nigeriaFlag+'</span><span class="squad-detail-chip squad-position-chip">'+escapeText(shortPosition(p.position))+'</span>'+'</div></div></article>').join("");
  if(!coaches.length&&!players.length){track.innerHTML='<div class="player-empty"><div class="player-empty-mark">V</div><h3>THE VERONA FAMILY.</h3><p>Club leadership, coaches and active player profiles will appear here as they are added.</p><a class="text-link" href="login.html">GO TO MEMBERS LOGIN ↗</a>';stopSquadCarousel();return;}
  track.innerHTML=director+coachCards+playerCards;
  const first=track.querySelector(".squad-person-card");if(first)viewport.scrollLeft=first.offsetLeft-(viewport.clientWidth-first.offsetWidth)/2;
  startSquadCarousel(viewport,track);
 }catch(error){console.warn("Public squad preview unavailable:",error);}
}
function stopSquadCarousel(){if(squadAutoTimer)clearInterval(squadAutoTimer);if(squadResumeTimer)clearTimeout(squadResumeTimer);squadAutoTimer=null;squadResumeTimer=null;}
function startSquadCarousel(viewport,track){
 stopSquadCarousel();
 if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 let paused=false;
 const pause=()=>{paused=true;if(squadResumeTimer)clearTimeout(squadResumeTimer);squadResumeTimer=setTimeout(()=>{paused=false;},5500);};
 viewport.onmouseenter=()=>{paused=true;};viewport.onmouseleave=()=>{paused=false;};
 viewport.onfocus=()=>{paused=true;};viewport.onblur=()=>{paused=false;};
 viewport.ontouchstart=pause;viewport.onwheel=pause;
 viewport.onpointerdown=e=>{if(e.pointerType==="mouse"){squadDrag={x:e.clientX,left:viewport.scrollLeft};viewport.classList.add("is-dragging");}};
 viewport.onpointermove=e=>{if(!squadDrag)return;viewport.scrollLeft=squadDrag.left-(e.clientX-squadDrag.x);};
 const release=()=>{if(squadDrag){squadDrag=null;viewport.classList.remove("is-dragging");pause();}};
 viewport.onpointerup=release;viewport.onpointercancel=release;
 const originalFirst=track.querySelector(".squad-person-card");
 if(!originalFirst)return;
 const loopCard=originalFirst.cloneNode(true);
 loopCard.classList.add("squad-loop-clone");
 loopCard.setAttribute("aria-hidden","true");
 loopCard.querySelectorAll("[id]").forEach(el=>el.removeAttribute("id"));
 track.appendChild(loopCard);
 squadAutoTimer=setInterval(()=>{
  if(paused||squadDrag||document.hidden)return;
  const cards=[...track.querySelectorAll(".squad-person-card")];
  const centre=viewport.scrollLeft+viewport.clientWidth/2;
  let current=0,best=Infinity;
  cards.forEach((card,index)=>{const d=Math.abs(card.offsetLeft+card.offsetWidth/2-centre);if(d<best){best=d;current=index;}});
  if(cards[current]===loopCard){
   viewport.style.scrollBehavior="auto";
   viewport.scrollLeft=originalFirst.offsetLeft-(viewport.clientWidth-originalFirst.offsetWidth)/2;
   requestAnimationFrame(()=>{viewport.style.scrollBehavior="";});
   return;
  }
  const next=cards[current+1]||loopCard;
  viewport.scrollTo({left:next.offsetLeft-(viewport.clientWidth-next.offsetWidth)/2,behavior:"smooth"});
 },3500);
}

function renderPublicFixtures(){
 const host=document.getElementById("publicFixturesList");if(!host)return;
 try{
  const data=JSON.parse(localStorage.getItem("verona_fc_management_preview_v4")||"{}"),fixtures=Array.isArray(data.fixtures)?data.fixtures:[],matches=Array.isArray(data.matches)?data.matches:[],profiles=Array.isArray(data.timeProfiles)?data.timeProfiles:[];
  const live=matches.filter(m=>["LIVE","Half-Time","Awaiting Finalisation"].includes(m.status)),recentlyFinished=matches.filter(m=>m.status==="Full-Time"&&m.finalisedAt&&Date.now()-Number(m.finalisedAt)<=600000),displayLive=[...live,...recentlyFinished.filter(m=>!live.some(x=>x.id===m.id))],liveIds=new Set(displayLive.map(m=>m.fixtureId));
  const upcoming=fixtures.filter(f=>f&&!liveIds.has(f.id)&&!["Played","Full-Time","Cancelled"].includes(f.status)).sort((a,b)=>new Date((a.date||"")+"T"+(a.time||"00:00"))-new Date((b.date||"")+"T"+(b.time||"00:00")));
  const played=fixtures.filter(f=>f&&f.status==="Played").sort((a,b)=>new Date((b.date||"")+"T"+(b.time||"00:00"))-new Date((a.date||"")+"T"+(a.time||"00:00"))).slice(0,5);
  const dateLabel=f=>{const d=new Date((f.date||"")+"T"+(f.time||"00:00"));return Number.isNaN(d.getTime())?escapeText(f.date||"Date to be confirmed"):escapeText(d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"}))+(f.time?" · "+escapeText(f.time):"");};
  const liveCard=m=>{const f=fixtures.find(x=>x.id===m.fixtureId);if(!f)return "";const c=m.clock||{},phase=c.phase||"First Half",profile=profiles.find(x=>x.id===m.timeProfileId),elapsed=Math.max(0,Number(c.elapsed||0)+(c.running&&c.updatedAt?Math.floor((Date.now()-c.updatedAt)/1000):0)),breakLeft=c.breakRemainingMs??(c.breakEndsAt?Math.max(0,c.breakEndsAt-Date.now()):0),clockValue=phase==="Half-Time"?Math.ceil(breakLeft/1000):elapsed,clockText=String(Math.floor(clockValue/60)).padStart(2,"0")+":"+String(clockValue%60).padStart(2,"0"),phaseLabel=phase==="First Half"?"1ST HALF":phase==="Second Half"?"2ND HALF":phase==="Extra Time"?"EXTRA TIME":phase==="Half-Time"?"HALF-TIME":phase==="Full-Time"?"FULL TIME":phase.toUpperCase(),status=(m.status==="Awaiting Finalisation"||m.status==="Full-Time")?"FULL TIME":"LIVE",events=(m.events||[]).slice().sort((a,b)=>Number(a.minute||0)-Number(b.minute||0)||Number(a.createdAt||0)-Number(b.createdAt||0)).map(e=>{const player=(data.players||[]).find(x=>x.id===e.playerId),assist=(data.players||[]).find(x=>x.id===e.assistPlayerId),off=(data.players||[]).find(x=>x.id===e.playerOffId),on=(data.players||[]).find(x=>x.id===e.playerOnId),verona=e.team==="Verona FC",side=verona?"verona":"opponent";let icon="",headline="",detail="";if(e.type==="Goal"){icon="⚽";headline=escapeText(player?.name||"Goal scorer");detail=assist?"<small>👟 "+escapeText(assist.name)+"</small>":"";}else if(e.type==="Yellow Card"){icon="🟨";headline=escapeText(player?.name||"Player")+" · Yellow card";}else if(e.type==="Red Card"){icon="🟥";headline=escapeText(player?.name||"Player")+" · Red card";}else if(e.type==="Substitution"){icon="🔄";headline=(on?"<span class=\"sub-on\">↑ "+escapeText(on.name)+"</span>":"")+(off?"<small class=\"sub-off\">↓ "+escapeText(off.name)+"</small>":"");}else if(e.type==="Match Note"){icon="◆";headline=escapeText(e.notes||"Match update");}else{icon="•";headline=escapeText(e.notes||e.type||"Match update");}return '<div class="classic-event '+side+'"><div class="classic-event-content"><span class="classic-event-icon">'+icon+'</span><div class="classic-event-copy"><strong>'+headline+'</strong>'+detail+'</div></div><span class="classic-event-minute">'+Number(e.minute||0)+'′</span><span class="classic-event-spacer"></span></div>';}).join("");const teamHome='<div class="classic-team"><span class="classic-team-mark">V</span><b>VERONA FC</b></div>',teamAway='<div class="classic-team opponent"><span class="classic-team-mark">FC</span><b>'+escapeText(f.opponent)+'</b></div>';return '<article class="public-fixture-card public-live-card classic-live-card"><div class="classic-live-top"><span class="public-live-pill">'+(status==="LIVE"?"● LIVE":"FULL TIME")+'</span><span class="classic-live-competition">'+escapeText(f.competition||"CLUB FIXTURE")+'</span><span class="classic-live-date">'+dateLabel(f)+'</span></div><div class="classic-scoreboard">'+teamHome+'<div class="classic-score-centre"><strong>'+Number(m.veronaGoals||0)+' <i>–</i> '+Number(m.opponentGoals||0)+'</strong><span class="classic-match-clock '+(c.running?"is-running":"")+'">'+(c.running?'<i></i>':"")+' '+clockText+'</span><small>'+phaseLabel+(phase==="Half-Time"?" · BREAK COUNTDOWN":m.status==="Awaiting Finalisation"?" · RESULT PENDING":"")+'</small></div>'+teamAway+'</div><div class="classic-timeline-heading"><span>MATCH COMMENTARY</span></div><div class="classic-timeline"><div class="classic-timeline-spine"></div>'+(events||'<p class="public-no-events">The match is underway. Live events will appear here.</p>')+'</div></article>';};
  const card=f=>'<article class="public-fixture-card"><div class="public-fixture-meta"><span class="small-label">'+escapeText(f.competition||"CLUB FIXTURE")+'</span><span>'+dateLabel(f)+'</span></div><div class="public-fixture-teams"><div class="public-fixture-team '+(f.side==="Away"?"muted":"")+'"><b>'+(f.side==="Away"?escapeText(f.opponent):"VERONA FC")+'</b><small>'+(f.side==="Away"?"AWAY":"HOME")+'</small></div><span class="public-fixture-vs">VS</span><div class="public-fixture-team '+(f.side==="Away"?"":"muted")+'"><b>'+(f.side==="Away"?"VERONA FC":escapeText(f.opponent))+'</b><small>'+(f.side==="Away"?"HOME":"AWAY")+'</small></div></div><div class="public-fixture-venue">'+escapeText(f.venue||"Venue to be confirmed")+'</div></article>';
  const result=f=>'<article class="public-result-card"><div><span class="small-label">'+escapeText(f.competition||"MATCH RESULT")+'</span><p>'+dateLabel(f)+'</p></div><strong>VERONA FC <b>'+Number(f.veronaGoals!==undefined?f.veronaGoals:(f.side==="Away"?f.awayGoals:f.homeGoals)||0)+' – '+Number(f.opponentGoals!==undefined?f.opponentGoals:(f.side==="Away"?f.homeGoals:f.awayGoals)||0)+'</b> '+escapeText(f.opponent)+'</strong></article>';
  const empty='<div class="fixture-empty"><div class="empty-ball">V</div><div><span class="small-label">NO UPCOMING MATCHES</span><h3>Nothing on the fixture list just yet.</h3><p>When the next match is confirmed, the details will appear here.</p></div></div>';
  
  const playedArchive=fixtures.filter(f=>f&&f.status==="Played").sort((a,b)=>new Date((b.date||"")+"T"+(b.time||"00:00"))-new Date((a.date||"")+"T"+(a.time||"00:00")));
  const archiveMarkup=playedArchive.length?'<section class="public-match-archive"><div class="public-match-archive-heading"><span class="small-label">VERONA FC MATCH ARCHIVE</span><h3>PAST MATCH COMMENTARY</h3><p>Open a completed match to read its full event timeline.</p></div><div class="public-match-archive-grid">'+playedArchive.map(f=>'<article class="public-archive-match"><div><span class="small-label">'+escapeText(f.competition||"MATCH")+'</span><p>'+dateLabel(f)+'</p><strong>VERONA FC <b>'+Number(f.veronaGoals ?? ((f.side==="Away"?f.awayGoals:f.homeGoals) || 0))+' – '+Number(f.opponentGoals ?? ((f.side==="Away"?f.homeGoals:f.awayGoals) || 0))+'</b> '+escapeText(f.opponent)+'</strong></div><button type="button" class="public-archive-button" data-open-commentary="'+escapeText(f.id)+'">VIEW COMMENTARY ↗</button></article>').join("")+'</div></section>':"";
  host.innerHTML=displayLive.map(liveCard).join("")+upcoming.map(card).join("")+(!displayLive.length&&!upcoming.length?empty:"")+archiveMarkup;
  const formHost=document.querySelector(".form-track");if(formHost)formHost.innerHTML=played.length?played.map(result).join(""):'<div class="form-empty">No match results have been recorded yet.</div>';
 }catch(error){console.warn("Public fixture preview unavailable:",error);}
}


function openPublicMatchCommentary(fixtureId){
 try{
  const data=JSON.parse(localStorage.getItem("verona_fc_management_preview_v4")||"{}"),fixture=(data.fixtures||[]).find(f=>f.id===fixtureId),match=(data.matches||[]).find(m=>m.fixtureId===fixtureId);
  if(!fixture||!match)return;
  const events=(match.events||[]).slice().sort((a,b)=>Number(a.minute||0)-Number(b.minute||0)||Number(a.createdAt||0)-Number(b.createdAt||0)).map(e=>{
   const player=(data.players||[]).find(x=>x.id===e.playerId),assist=(data.players||[]).find(x=>x.id===e.assistPlayerId),off=(data.players||[]).find(x=>x.id===e.playerOffId),on=(data.players||[]).find(x=>x.id===e.playerOnId),side=e.team==="Verona FC"?"verona":"opponent";
   let icon="•",headline=escapeText(e.notes||e.type||"Match update"),detail="";
   if(e.type==="Goal"){icon="⚽";headline=escapeText(player?.name||"Goal scorer");detail=assist?"<small>👟 "+escapeText(assist.name)+"</small>":"";}
   else if(e.type==="Yellow Card"){icon="🟨";headline=escapeText(player?.name||"Player")+" · Yellow card";}
   else if(e.type==="Red Card"){icon="🟥";headline=escapeText(player?.name||"Player")+" · Red card";}
   else if(e.type==="Substitution"){icon="🔄";headline=(on?"<span class=\"sub-on\">↑ "+escapeText(on.name)+"</span>":"")+(off?"<small class=\"sub-off\">↓ "+escapeText(off.name)+"</small>":"");}
   else if(e.type==="Match Note"){icon="◆";headline=escapeText(e.notes||"Match update");}
   return '<div class="classic-event '+side+'"><div class="classic-event-content"><span class="classic-event-icon">'+icon+'</span><div class="classic-event-copy"><strong>'+headline+'</strong>'+detail+'</div></div><span class="classic-event-minute">'+Number(e.minute||0)+'′</span><span class="classic-event-spacer"></span></div>';
  }).join("");
  const date=new Date((fixture.date||"")+"T"+(fixture.time||"00:00")),dateText=Number.isNaN(date.getTime())?escapeText(fixture.date||""):escapeText(date.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"}));
  const modal=document.createElement("div");modal.className="public-commentary-modal";modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.setAttribute("aria-label","Match commentary archive");
  modal.innerHTML='<div class="public-commentary-dialog"><div class="public-commentary-modal-head"><div><span class="small-label">VERONA FC · MATCH ARCHIVE</span><h2>VERONA FC vs '+escapeText(fixture.opponent)+'</h2><p>'+escapeText(fixture.competition||"Club fixture")+' · '+dateText+'</p></div><button type="button" class="public-commentary-close" aria-label="Close commentary">×</button></div><div class="public-commentary-score">VERONA FC <strong>'+Number(match.veronaGoals||0)+' – '+Number(match.opponentGoals||0)+'</strong> '+escapeText(fixture.opponent)+'</div><div class="classic-timeline-heading"><span>FULL MATCH COMMENTARY</span><span>FULL TIME</span></div><div class="classic-timeline"><div class="classic-timeline-spine"></div>'+(events||'<p class="public-no-events">No individual commentary was recorded for this match.</p>')+'</div></div>';
  document.body.appendChild(modal);document.body.classList.add("commentary-modal-open");
  const close=()=>{modal.remove();document.body.classList.remove("commentary-modal-open");};
  modal.addEventListener("click",e=>{if(e.target===modal||e.target.closest(".public-commentary-close"))close();});
  const key=e=>{if(e.key==="Escape"){close();document.removeEventListener("keydown",key);}};document.addEventListener("keydown",key);
 }catch(error){console.warn("Could not open match commentary:",error);}
}
document.addEventListener("click",event=>{const button=event.target.closest("[data-open-commentary]");if(button){event.preventDefault();openPublicMatchCommentary(button.dataset.openCommentary);}});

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

  // Gallery navigation remains reserved for the gallery viewer; squad navigation is swipe/drag only.
})();