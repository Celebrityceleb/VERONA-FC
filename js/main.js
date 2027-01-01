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
  renderPublicAnnouncements();
  setInterval(renderPublicFixtures,1000);
  window.addEventListener("storage", event => {
    if (event.key === "verona_fc_management_preview_v4" || event.key === "verona_fc_announcement_reads_v1") { renderPublicEvents(); renderPublicSquad(); renderPublicAnnouncements(); }
  });
  window.addEventListener("pageshow", () => { renderPublicEvents(); renderPublicFixtures(); renderPublicSquad(); renderPublicAnnouncements(); });
  window.addEventListener("storage", event => {
    if (event.key === "verona_fc_management_preview_v4") renderPublicFixtures();
  });
  window.addEventListener("verona:data-updated", () => { renderPublicFixtures(); renderPublicSquad(); });
  window.addEventListener("storage",event=>{if(event.key==="verona_fc_announcements_signal")renderPublicAnnouncements();});
  window.addEventListener("verona:announcements-updated",()=>renderPublicAnnouncements());



var squadAutoTimer=null,squadResumeTimer=null,squadDrag=null;
function renderPublicSquad(){
 const track=document.getElementById("playerTrack"),viewport=document.getElementById("playerViewport");
 if(!track||!viewport)return;
 try{
  const data=JSON.parse(localStorage.getItem("verona_fc_management_preview_v4")||"{}");
  const players=(Array.isArray(data.players)?data.players:[]).filter(p=>p&&String(p.status||"").toLowerCase()==="active");
  const coaches=(Array.isArray(data.coaches)?data.coaches:[]).filter(c=>c&&String(c.status||"").toLowerCase()==="active");
  const nigeriaFlag='<span class="squad-flag-ng" role="img" aria-label="Nigeria flag"><i></i><i></i><i></i></span>';

  const shortPosition=(value)=>{const v=String(value||"").trim().toLowerCase().replace(/[_-]+/g," ").replace(/\s+/g," ");const map={"gk":"GK","goalkeeper":"GK","goal keeper":"GK","keeper":"GK","df":"DF","defender":"DF","cb":"CB","centre back":"CB","center back":"CB","centre half":"CB","center half":"CB","lcb":"LCB","left centre back":"LCB","left center back":"LCB","rcb":"RCB","right centre back":"RCB","right center back":"RCB","lb":"LB","left back":"LB","left full back":"LB","left fullback":"LB","left full-back":"LB","rb":"RB","right back":"RB","right full back":"RB","right fullback":"RB","right full-back":"RB","fb":"FB","full back":"FB","fullback":"FB","lwb":"LWB","left wing back":"LWB","left wingback":"LWB","rwb":"RWB","right wing back":"RWB","right wingback":"RWB","wb":"WB","wing back":"WB","cm":"CM","central midfielder":"CM","central midfield":"CM","centre midfielder":"CM","center midfielder":"CM","dm":"DM","defensive midfielder":"DM","defensive midfield":"DM","am":"AM","attacking midfielder":"AM","attacking midfield":"AM","lm":"LM","left midfielder":"LM","rm":"RM","right midfielder":"RM","lw":"LW","left winger":"LW","left wing":"LW","left wing forward":"LWF","rw":"RW","right winger":"RW","right wing":"RW","right wing forward":"RWF","winger":"W","wing":"W","st":"ST","striker":"ST","cf":"CF","centre forward":"CF","center forward":"CF","fw":"FW","forward":"FW","ss":"SS","second striker":"SS","attacking forward":"AF","sweeper":"SW"};return map[v]||String(value||"PLAYER").toUpperCase();};

  const d=data.director||{};const director='<article class="squad-person-card director-card" role="button" tabindex="0" data-staff-profile="director" aria-label="View director profile"><div class="squad-card-shell"><div class="squad-person-photo director-photo">'+(d.photoData?'<img src="'+escapeText(d.photoData)+'" alt="'+escapeText(d.name||"Club Director")+'">' : '<span class="squad-crest">VFC</span>')+'<span class="squad-card-tag">CLUB LEADERSHIP</span></div><div class="squad-card-name"><span>DIRECTOR</span><h3>'+escapeText(d.name||"Club Director")+'</h3></div><div class="squad-card-details"><span class="squad-detail-chip">CLUB DIRECTOR ★</span></div></div></article>';
  const coachCards=coaches.map(c=>'<article class="squad-person-card coach-card" role="button" tabindex="0" data-staff-profile="coach" data-staff-id="'+escapeText(c.id)+'" aria-label="View coach profile: '+escapeText(c.name||"Coach")+'"><div class="squad-card-shell"><div class="squad-person-photo">'+(c.photoData?'<img src="'+escapeText(c.photoData)+'" alt="'+escapeText(c.name||"Coach")+'">':'<span class="squad-crest">VFC</span>')+'<span class="squad-card-tag">COACHING STAFF</span></div><div class="squad-card-name"><span>VERONA FC STAFF</span><h3>'+escapeText(c.name||"Coach")+'</h3></div><div class="squad-card-details"><span class="squad-detail-chip">'+escapeText(c.role||"COACH")+'</span></div></div></article>').join("");
  const playerCards=players.map(p=>'<article class="squad-person-card player-card" role="button" tabindex="0" data-player-profile="'+escapeText(p.id)+'" aria-label="View player profile: '+escapeText(p.name||"Player")+(p.isCaptain?", Team Captain":"")+'"><div class="squad-card-shell"><div class="squad-person-photo">'+(p.photoData?'<img src="'+escapeText(p.photoData)+'" alt="'+escapeText(p.name||"Player")+'">':'<span class="squad-crest">VFC</span>')+'<span class="squad-card-tag">FIRST TEAM</span>'+(p.isCaptain?'<span class="squad-captain-mark" aria-label="Team Captain" title="Team Captain">C</span>':"")+'</div><div class="squad-card-name"><span>'+(p.isCaptain?'TEAM CAPTAIN':'FIRST TEAM')+'</span><h3>'+escapeText(p.name||"Player")+(p.number!==""&&p.number!==null&&p.number!==undefined?' <b class="squad-name-number" aria-label="Jersey number '+escapeText(p.number)+'">'+escapeText(p.number)+'</b>':"")+'</h3></div><div class="squad-card-details"><span class="squad-flag-wrap">'+nigeriaFlag+'</span><span class="squad-detail-chip squad-position-chip">'+escapeText(shortPosition(p.position))+'</span>'+'</div></div></article>').join("");
  if(!coaches.length&&!players.length){track.innerHTML='<div class="player-empty"><div class="player-empty-mark">V</div><h3>THE VERONA FAMILY.</h3><p>Club leadership, coaches and active player profiles will appear here as they are added.</p><a class="text-link" href="login.html">GO TO MEMBERS LOGIN ↗</a>';stopSquadCarousel();return;}
  track.innerHTML=director+coachCards+playerCards;
  bindPublicPlayerCards(track);
  const first=track.querySelector(".squad-person-card");if(first)viewport.scrollLeft=first.offsetLeft-(viewport.clientWidth-first.offsetWidth)/2;
  startSquadCarousel(viewport,track);
 }catch(error){console.warn("Public squad preview unavailable:",error);}
}

function publicPlayerStats(data,player){
 const matches=(Array.isArray(data.matches)?data.matches:[]).filter(m=>{
  const fixture=(data.fixtures||[]).find(f=>f.id===m.fixtureId);
  return m&&(m.status==="Full-Time"||fixture?.status==="Played");
 }).sort((a,b)=>{
  const fa=(data.fixtures||[]).find(f=>f.id===a.fixtureId),fb=(data.fixtures||[]).find(f=>f.id===b.fixtureId);
  return new Date((fa?.date||"")+"T"+(fa?.time||"00:00"))-new Date((fb?.date||"")+"T"+(fb?.time||"00:00"));
 });
 let appearances=0,starts=0,substituteAppearances=0,goals=0,assists=0,yellowCards=0,redCards=0;
 const history=[];
 matches.forEach(m=>{
  const events=Array.isArray(m.events)?m.events:[];
  const lineup=(data.lineups||[]).find(l=>l.id===m.lineupId);
  const starterIds=Array.isArray(m.startingPlayerIds)?m.startingPlayerIds:(lineup?.placements||[]).map(x=>x.playerId);
  const starters=new Set(starterIds);
  const cameOn=new Set(events.filter(e=>e.type==="Substitution"&&e.team==="Verona FC"&&e.playerOnId).map(e=>e.playerOnId));
  const appeared=starters.has(player.id)||cameOn.has(player.id);
  const g=events.filter(e=>e.type==="Goal"&&e.team==="Verona FC"&&e.playerId===player.id).length;
  const a=events.filter(e=>e.type==="Goal"&&e.team==="Verona FC"&&e.assistPlayerId===player.id).length;
  const y=events.filter(e=>e.type==="Yellow Card"&&e.team==="Verona FC"&&e.playerId===player.id).length;
  const r=events.filter(e=>e.type==="Red Card"&&e.team==="Verona FC"&&e.playerId===player.id).length;
  goals+=g;assists+=a;yellowCards+=y;redCards+=r;
  if(appeared){
   appearances++;if(starters.has(player.id))starts++;if(cameOn.has(player.id)&&!starters.has(player.id))substituteAppearances++;
  }
  if(appeared||g||a||y||r){
   const fixture=(data.fixtures||[]).find(f=>f.id===m.fixtureId)||{};
   const actions=[];
   if(starters.has(player.id))actions.push("Started");
   else if(cameOn.has(player.id))actions.push("Substitute appearance");
   if(g)actions.push(g+" goal"+(g===1?"":"s"));
   if(a)actions.push(a+" assist"+(a===1?"":"s"));
   if(y)actions.push("Yellow card");
   if(r)actions.push("Red card");
   events.filter(e=>e.type==="Substitution"&&e.team==="Verona FC").forEach(e=>{
    if(e.playerOnId===player.id)actions.push("Came on · "+Number(e.minute||0)+"′");
    if(e.playerOffId===player.id)actions.push("Went off · "+Number(e.minute||0)+"′");
   });
   history.push({fixture,match:m,actions});
  }
 });
 return {appearances,starts,substituteAppearances,goals,assists,yellowCards,redCards,history:history.reverse()};
}
function openPublicPlayerProfile(playerId){
 const data=JSON.parse(localStorage.getItem("verona_fc_management_preview_v4")||"{}");
 const player=(data.players||[]).find(p=>p&&p.id===playerId&&String(p.status||"").toLowerCase()==="active");
 if(!player)return;
 const stats=publicPlayerStats(data,player);
 let modal=document.getElementById("publicPlayerModal");
 if(!modal){modal=document.createElement("div");modal.id="publicPlayerModal";modal.className="public-player-modal";modal.innerHTML='<div class="public-player-backdrop" data-close-player-profile></div><section class="public-player-dialog" role="dialog" aria-modal="true" aria-labelledby="publicPlayerName"><button type="button" class="public-player-close" data-close-player-profile aria-label="Close player profile">×</button><div class="public-player-profile-content"></div></section>';document.body.appendChild(modal);}
 const position=String(player.position||"Player").replace(/[_-]+/g," ");
  const captainTag=player.isCaptain?'<span class="captain-profile-tag">★ TEAM CAPTAIN</span>':"";
 const history=stats.history.length?stats.history.slice(0,6).map(item=>'<article class="public-player-match"><div><b>VERONA FC vs '+escapeText(item.fixture.opponent||"Opponent")+'</b><small>'+escapeText(item.fixture.date||"Date unavailable")+' · '+escapeText(item.fixture.competition||"Club fixture")+'</small></div><strong>'+Number(item.match.veronaGoals||0)+'–'+Number(item.match.opponentGoals||0)+'</strong><p>'+item.actions.map(escapeText).join(" · ")+'</p></article>').join(""):'<p class="public-player-no-history">No individual match records have been recorded for this player yet.</p>';
 modal.querySelector(".public-player-profile-content").innerHTML='<div class="public-player-hero"><div class="public-player-photo">'+(player.photoData?'<img src="'+escapeText(player.photoData)+'" alt="'+escapeText(player.name||"Player")+'">':'<span>VFC</span>')+'</div><div class="public-player-heading"><span>VERONA FC · FIRST TEAM</span><h2 id="publicPlayerName">'+escapeText(player.name||"Player")+'</h2><p>'+(player.number!==""&&player.number!==null&&player.number!==undefined?'#'+escapeText(player.number)+' · ':'')+escapeText(position)+'</p><div class="public-player-tags">'+captainTag+(player.nationality?'<span>'+escapeText(player.nationality)+'</span>':'')+(player.preferredFoot?'<span>'+escapeText(player.preferredFoot)+' foot</span>':'')+'</div></div></div><div class="public-player-stat-grid"><div><b>'+stats.appearances+'</b><span>APPEARANCES</span></div><div><b>'+stats.starts+'</b><span>STARTS</span></div><div><b>'+stats.substituteAppearances+'</b><span>SUB APPS</span></div><div><b>'+stats.goals+'</b><span>GOALS</span></div><div><b>'+stats.assists+'</b><span>ASSISTS</span></div><div><b>'+stats.yellowCards+'</b><span>YELLOW</span></div><div><b>'+stats.redCards+'</b><span>RED</span></div></div><div class="public-player-history"><div class="public-player-section-title"><span>PLAYER RECORD</span><h3>Recent match activity</h3></div>'+history+'</div><p class="public-player-footnote">Statistics are calculated from completed official match reports. Substitute appearances count only when a recorded substitution brings the player onto the pitch.</p>';
 modal.classList.add("is-open");document.body.classList.add("player-profile-open");
 const close=modal.querySelector(".public-player-close");close?.focus();
}
function closePublicPlayerProfile(){
 const modal=document.getElementById("publicPlayerModal");if(modal)modal.classList.remove("is-open");document.body.classList.remove("player-profile-open");
}
function openPublicStaffProfile(type,staffId){
 const data=JSON.parse(localStorage.getItem("verona_fc_management_preview_v4")||"{}");
 const person=type==="director"?(data.director||{name:"Club Director",role:"Club Director"}):(data.coaches||[]).find(c=>c&&c.id===staffId&&String(c.status||"").toLowerCase()==="active");
 if(!person)return;
 let modal=document.getElementById("publicPlayerModal");
 if(!modal){modal=document.createElement("div");modal.id="publicPlayerModal";modal.className="public-player-modal";modal.innerHTML='<div class="public-player-backdrop" data-close-player-profile></div><section class="public-player-dialog" role="dialog" aria-modal="true" aria-labelledby="publicPlayerName"><button type="button" class="public-player-close" data-close-player-profile aria-label="Close profile">×</button><div class="public-player-profile-content"></div></section>';document.body.appendChild(modal);}
 const role=type==="director"?"CLUB DIRECTOR":String(person.role||"COACH").toUpperCase();
 const facts=[person.nationality,person.appointmentDate?("Appointed "+person.appointmentDate):""].filter(Boolean).map(x=>'<span>'+escapeText(x)+'</span>').join("");
 const bio=person.biography?'<section class="public-staff-copy"><h3>About</h3><p>'+escapeText(person.biography)+'</p></section>':"";
 const duties=person.responsibilities?'<section class="public-staff-copy"><h3>Responsibilities</h3><p>'+escapeText(person.responsibilities)+'</p></section>':"";
 modal.querySelector(".public-player-profile-content").innerHTML='<div class="public-player-hero"><div class="public-player-photo">'+(person.photoData?'<img src="'+escapeText(person.photoData)+'" alt="'+escapeText(person.name||role)+'">':'<span>VFC</span>')+'</div><div class="public-player-heading"><span>VERONA FC · '+role+'</span><h2 id="publicPlayerName">'+escapeText(person.name||role)+'</h2><p>'+role+'</p><div class="public-player-tags">'+facts+'</div></div></div><div class="public-staff-details">'+(bio||'<p class="public-player-no-history">No biography has been added yet.</p>')+duties+'</div><p class="public-player-footnote">Official Verona FC club profile.</p>';
 modal.classList.add("is-open");document.body.classList.add("player-profile-open");modal.querySelector(".public-player-close")?.focus();
}
function bindPublicPlayerCards(track){
 track.onclick=e=>{
  if(e.target.closest("[data-close-player-profile]")){closePublicPlayerProfile();return;}
  const player=e.target.closest("[data-player-profile]");
  if(player&&!player.classList.contains("squad-loop-clone")){openPublicPlayerProfile(player.dataset.playerProfile);return;}
  const staff=e.target.closest("[data-staff-profile]");
  if(staff&&!staff.classList.contains("squad-loop-clone"))openPublicStaffProfile(staff.dataset.staffProfile,staff.dataset.staffId);
 };
 track.onkeydown=e=>{
  const card=e.target.closest("[data-player-profile],[data-staff-profile]");
  if(card&&!card.classList.contains("squad-loop-clone")&&(e.key==="Enter"||e.key===" ")){e.preventDefault();if(card.dataset.playerProfile)openPublicPlayerProfile(card.dataset.playerProfile);else openPublicStaffProfile(card.dataset.staffProfile,card.dataset.staffId);}
 };
 document.addEventListener("click",e=>{if(e.target.closest("[data-close-player-profile]"))closePublicPlayerProfile();});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")closePublicPlayerProfile();});
}

function stopSquadCarousel(){if(squadAutoTimer)clearInterval(squadAutoTimer);if(squadResumeTimer)clearTimeout(squadResumeTimer);squadAutoTimer=null;squadResumeTimer=null;}
function startSquadCarousel(viewport,track){
 stopSquadCarousel();
 let paused=false,moving=false;
 const pause=()=>{paused=true;if(squadResumeTimer)clearTimeout(squadResumeTimer);squadResumeTimer=setTimeout(()=>paused=false,4500);};
 viewport.onmouseenter=()=>paused=true;viewport.onmouseleave=()=>paused=false;viewport.onfocusin=()=>paused=true;viewport.onfocusout=()=>paused=false;viewport.ontouchstart=pause;viewport.onwheel=pause;
 viewport.onpointerdown=e=>{if(e.pointerType==="mouse"){squadDrag={x:e.clientX,left:viewport.scrollLeft};viewport.classList.add("is-dragging");}};
 viewport.onpointermove=e=>{if(squadDrag)viewport.scrollLeft=squadDrag.left-(e.clientX-squadDrag.x);};
 const release=()=>{if(squadDrag){squadDrag=null;viewport.classList.remove("is-dragging");pause();}};viewport.onpointerup=release;viewport.onpointercancel=release;
 track.querySelectorAll(".squad-loop-clone").forEach(card=>card.remove());const first=track.querySelector(".squad-person-card");if(!first)return;
 const clone=first.cloneNode(true);clone.classList.add("squad-loop-clone");clone.setAttribute("aria-hidden","true");clone.querySelectorAll("[id]").forEach(el=>el.removeAttribute("id"));track.appendChild(clone);
 clone.style.marginRight=Math.max(0,(viewport.clientWidth-clone.getBoundingClientRect().width)/2-15)+"px";
 const target=card=>{const v=viewport.getBoundingClientRect(),r=card.getBoundingClientRect();return viewport.scrollLeft+r.left-v.left-(viewport.clientWidth-r.width)/2;};
 const centred=()=>{const mid=viewport.getBoundingClientRect().left+viewport.clientWidth/2;let found=null,best=Infinity;track.querySelectorAll(".squad-person-card").forEach(card=>{const r=card.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-mid);if(d<best){best=d;found=card;}});return found;};
 squadAutoTimer=setInterval(()=>{if(paused||squadDrag||moving||document.hidden)return;const cards=[...track.querySelectorAll(".squad-person-card")],current=centred();if(!current)return;if(current===clone){moving=true;viewport.style.scrollBehavior="auto";viewport.scrollLeft=target(first);requestAnimationFrame(()=>{viewport.style.scrollBehavior="";moving=false;});return;}const next=cards[cards.indexOf(current)+1]||clone;moving=true;viewport.scrollTo({left:target(next),behavior:"smooth"});setTimeout(()=>moving=false,850);},3000);
}
function publicClockState(m,profile,now=Date.now()){
 const c=m.clock||{},first=Math.max(0,Number(profile?.firstHalfMinutes||0))*60,second=Math.max(0,Number(profile?.secondHalfMinutes||0))*60,extra=Math.max(0,Number(profile?.extraTimeMinutes||0))*60,add=Math.max(0,Number(profile?.additionalTimeMinutes||0))*60,breakMs=Math.max(0,Number(profile?.halfTimeMinutes||0))*60000;
 const result=(phase,elapsed=0,breakLeft=0,running=false,addedTime=0)=>({phase,elapsed:Math.max(0,Math.floor(elapsed)),breakLeft:Math.max(0,Math.ceil(breakLeft/1000)),running,addedTime});
 if(m.status==="Full-Time"||m.status==="Awaiting Finalisation"||c.phase==="Full-Time")return result("Full-Time",c.elapsed||0,0,false);
 const current=()=>Math.max(0,Number(c.elapsed||0)+(c.running&&c.updatedAt?Math.floor((now-Number(c.updatedAt))/1000):0));
 const extraAt=start=>{const sec=Math.max(0,Math.floor((now-start)/1000)),limit=extra+add;if(sec<limit)return result("Extra Time",sec,0,true,sec>extra?add:0);return result("Full-Time",limit,0,false);};
 const secondAt=start=>{const sec=Math.max(0,Math.floor((now-start)/1000)),limit=second+add;if(sec<limit)return result("Second Half",sec,0,true,sec>second?add:0);const end=start+limit*1000;if(extra>0&&Number(m.veronaGoals||0)===Number(m.opponentGoals||0))return extraAt(end);return result("Full-Time",limit,0,false);};
 if(c.phase==="Half-Time"){if(c.breakEndsAt){const end=Number(c.breakEndsAt);if(now>=end)return secondAt(end);return result("Half-Time",0,end-now,true);}return result("Half-Time",0,Number(c.breakRemainingMs||0),false);}
 if(c.phase==="First Half"){const sec=current(),limit=first+add;if(!c.running)return result("First Half",sec,0,false);if(sec<limit)return result("First Half",sec,0,true,sec>first?add:0);const start=Number(c.updatedAt||now)-Number(c.elapsed||0)*1000,halfEnd=start+limit*1000+breakMs;if(now<halfEnd)return result("Half-Time",0,halfEnd-now,true);return secondAt(halfEnd);}
 if(c.phase==="Second Half"){const sec=current(),limit=second+add;if(!c.running)return result("Second Half",sec,0,false);if(sec<limit)return result("Second Half",sec,0,true,sec>second?add:0);const start=Number(c.updatedAt||now)-Number(c.elapsed||0)*1000,end=start+limit*1000;if(extra>0&&Number(m.veronaGoals||0)===Number(m.opponentGoals||0))return extraAt(end);return result("Full-Time",limit,0,false);}
 if(c.phase==="Extra Time"){const sec=current(),limit=extra+add;if(!c.running)return result("Extra Time",sec,0,false,sec>extra?add:0);if(sec<limit)return result("Extra Time",sec,0,true,sec>extra?add:0);return result("Full-Time",limit,0,false);}
 return result(c.phase||"Not started",current(),0,!!c.running);
}
function publicPhaseEvents(m,profile,clock){
 const source=Array.isArray(m.events)?m.events:[],events=source.filter(e=>e.type!=="Match Phase"||["Kick-off","Half-Time","Second Half","Extra Time","Full-Time"].includes(e.phase)).slice(),has=phase=>events.some(e=>e.type==="Match Phase"&&e.phase===phase),add=(phase,minute)=>{if(!has(phase))events.push({id:"public-phase-"+phase,type:"Match Phase",phase,team:"Neutral",minute,createdAt:0});};
 const p=clock.phase,first=Number(profile?.firstHalfMinutes||0),second=Number(profile?.secondHalfMinutes||0),extra=Number(profile?.extraTimeMinutes||0),a=Number(profile?.additionalTimeMinutes||0),firstEnd=first+a,secondEnd=firstEnd+second+a,extraEnd=secondEnd+extra+a;
 if(p!=="Not started")add("Kick-off",0);
 if(["Half-Time","Second Half","Extra Time","Full-Time"].includes(p))add("Half-Time",firstEnd);
 if(["Second Half","Extra Time","Full-Time"].includes(p))add("Second Half",firstEnd);
 if((p==="Extra Time"||p==="Full-Time")&&extra>0&&events.some(e=>e.type==="Match Phase"&&e.phase==="Extra Time"))add("Extra Time",secondEnd);
 if(p==="Full-Time")add("Full-Time",events.some(e=>e.type==="Match Phase"&&e.phase==="Extra Time")?extraEnd:secondEnd);
 const phaseRank={"Kick-off":0,"Half-Time":2,"Second Half":3,"Extra Time":5,"Full-Time":7},periodRank={"First Half":1,"Second Half":4,"Extra Time":6};
 const periodFor=e=>{
  if(["First Half","Second Half","Extra Time"].includes(e.period))return e.period;
  const minute=Number(e.minute||0);
  if(minute<=firstEnd)return "First Half";
  if(minute<=secondEnd||extra<=0)return "Second Half";
  return "Extra Time";
 };
 const rank=e=>e.type==="Match Phase"?(phaseRank[e.phase]??99):(periodRank[periodFor(e)]??99);
 return events.sort((x,y)=>{
  const difference=rank(x)-rank(y);if(difference)return difference;
  if(x.type==="Match Phase"||y.type==="Match Phase")return x.type==="Match Phase"?1:-1;
  const minute=Number(x.minute||0)-Number(y.minute||0);if(minute)return minute;
  return Number(x.createdAt||0)-Number(y.createdAt||0);
 });
}
function renderPublicFixtures(){
 const host=document.getElementById("publicFixturesList");if(!host)return;
 try{
  const data=JSON.parse(localStorage.getItem("verona_fc_management_preview_v4")||"{}"),fixtures=Array.isArray(data.fixtures)?data.fixtures:[],matches=Array.isArray(data.matches)?data.matches:[],profiles=Array.isArray(data.timeProfiles)?data.timeProfiles:[];
  const live=matches.filter(m=>["LIVE","Half-Time","Awaiting Finalisation"].includes(m.status));
  const liveFixtureIds=new Set(live.map(m=>String(m.fixtureId)));const upcoming=fixtures.filter(f=>f&&!["Played","Full-Time","Cancelled","LIVE"].includes(f.status)&&!liveFixtureIds.has(String(f.id))).sort((a,b)=>new Date((a.date||"")+"T"+(a.time||"00:00"))-new Date((b.date||"")+"T"+(b.time||"00:00")));
  const recentlyFinished=upcoming.length?[]:matches.filter(m=>m.status==="Full-Time"&&m.finalisedAt&&Date.now()-Number(m.finalisedAt)<=600000);
  const displayLive=[...live,...recentlyFinished.filter(m=>!live.some(x=>x.id===m.id))],liveIds=new Set(displayLive.map(m=>m.fixtureId));
  const completedByFixture=new Map(matches.filter(m=>m&&m.fixtureId&&(m.status==="Full-Time"||fixtures.some(f=>f.id===m.fixtureId&&f.status==="Played"))).map(m=>[m.fixtureId,m]));
  const played=fixtures.filter(f=>f&&(f.status==="Played"||completedByFixture.has(f.id))).sort((a,b)=>{
   const ma=completedByFixture.get(a.id),mb=completedByFixture.get(b.id);
   const ta=Number(ma?.finalisedAt)||new Date((a.date||"")+"T"+(a.time||"00:00")).getTime()||0;
   const tb=Number(mb?.finalisedAt)||new Date((b.date||"")+"T"+(b.time||"00:00")).getTime()||0;
   return tb-ta;
  });
  const dateLabel=f=>{const d=new Date((f.date||"")+"T"+(f.time||"00:00"));return Number.isNaN(d.getTime())?escapeText(f.date||"Date to be confirmed"):escapeText(d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"}))+(f.time?" · "+escapeText(f.time):"");};
  const liveCard=m=>{
   const f=fixtures.find(x=>x.id===m.fixtureId);if(!f)return "";
   const profile=profiles.find(x=>x.id===m.timeProfileId),clock=publicClockState(m,profile),phase=clock.phase;
   const value=phase==="Half-Time"?clock.breakLeft:clock.elapsed,clockText=String(Math.floor(value/60)).padStart(2,"0")+":"+String(value%60).padStart(2,"0")+(clock.addedTime>0?" +"+clock.addedTime/60:"");
   const phaseLabel=phase==="First Half"?"FIRST HALF":phase==="Second Half"?"SECOND HALF":phase==="Extra Time"?"EXTRA TIME":phase==="Half-Time"?"HALF TIME":phase==="Full-Time"?"FULL TIME":phase.toUpperCase();
   const status=phase==="Full-Time"?"FULL TIME":"LIVE";
   const events=publicPhaseEvents(m,profile,clock).map(e=>{
    if(e.type==="Match Phase")return '<div class="classic-event classic-event-phase"><div class="classic-phase-announcement"><strong>'+escapeText(e.notes||e.phase||"MATCH UPDATE")+'</strong></div></div>';
    const player=(data.players||[]).find(x=>x.id===e.playerId),assist=(data.players||[]).find(x=>x.id===e.assistPlayerId),off=(data.players||[]).find(x=>x.id===e.playerOffId),on=(data.players||[]).find(x=>x.id===e.playerOnId),side=e.team==="Verona FC"?"verona":"opponent";let icon="",headline="",detail="";
    if(e.type==="Goal"){icon="⚽";headline=(e.goalType==="Penalty"?"PEN · ":"")+escapeText(player?.name||"Goal scorer");detail=assist?"<small>👟 "+escapeText(assist.name)+"</small>":"";}
    else if(e.type==="Yellow Card"){icon="🟨";headline=escapeText(player?.name||"Player")+" · Yellow card";}
    else if(e.type==="Red Card"){icon="🟥";headline=escapeText(player?.name||"Player")+" · Red card";}
    else if(e.type==="Substitution"){icon="🔄";headline=(on?'<span class="sub-on">↑ '+escapeText(on.name)+'</span>':"")+(off?'<small class="sub-off">↓ '+escapeText(off.name)+'</small>':"")||escapeText(e.notes||"Substitution");}
    else if(e.type==="Match Note"){icon="◆";headline=escapeText(e.notes||"Match update");}
    else{icon="•";headline=escapeText(e.notes||e.type||"Match update");}
    return '<div class="classic-event '+side+'"><div class="classic-event-content"><span class="classic-event-icon">'+icon+'</span><div class="classic-event-copy"><strong>'+headline+'</strong>'+detail+'</div></div><span class="classic-event-minute">'+Number(e.minute||0)+'′</span><span class="classic-event-spacer"></span></div>';
   }).join("");
   const goalLine=team=>{const goals=(Array.isArray(m.events)?m.events:[]).filter(e=>e.type==="Goal"&&e.team===team).sort((x,y)=>Number(x.minute||0)-Number(y.minute||0)||Number(x.createdAt||0)-Number(y.createdAt||0));return goals.length?'<div class="classic-team-scorers">'+goals.map(e=>{const p=(data.players||[]).find(x=>x.id===e.playerId),name=team==="Verona FC"?(p?.name||e.scorerName||"Goal scorer"):(e.scorerName||p?.name||"Goal scorer");return '<span><b>'+escapeText(name)+(e.goalType==="Penalty"?" (PEN)":"")+'</b><time>'+Number(e.minute||0)+'′</time></span>';}).join("")+'</div>':"";};const home='<div class="classic-team"><span class="classic-team-mark">V</span><b>VERONA FC</b>'+goalLine("Verona FC")+'</div>',away='<div class="classic-team opponent"><span class="classic-team-mark">FC</span><b>'+escapeText(f.opponent)+'</b>'+goalLine(f.opponent)+'</div>';
   return '<article class="public-fixture-card public-live-card classic-live-card"><div class="classic-live-top"><span class="public-live-pill">'+(status==="LIVE"?"● LIVE":"FULL TIME")+'</span><span class="classic-live-competition">'+escapeText(f.competition||"CLUB FIXTURE")+'</span><span class="classic-live-date">'+dateLabel(f)+'</span></div><div class="classic-scoreboard">'+home+'<div class="classic-score-centre"><strong>'+Number(m.veronaGoals||0)+' <i>–</i> '+Number(m.opponentGoals||0)+'</strong><span class="classic-match-clock '+(clock.running?"is-running":"")+'">'+(clock.running?'<i></i>':"")+' '+clockText+'</span><small>'+phaseLabel+(phase==="Half-Time"?" · BREAK COUNTDOWN":phase==="Full-Time"?" · MATCH ENDED":"")+'</small></div>'+away+'</div><div class="classic-timeline-heading"><span>MATCH COMMENTARY</span></div><div class="classic-timeline"><div class="classic-timeline-spine"></div>'+(events||'<p class="public-no-events">The match is underway. Live events will appear here.</p>')+'</div></article>';
  };
  const card=f=>'<article class="public-fixture-card"><div class="public-fixture-meta"><span class="small-label">'+escapeText(f.competition||"CLUB FIXTURE")+'</span><span>'+dateLabel(f)+'</span></div><div class="public-fixture-teams"><div class="public-fixture-team '+(f.side==="Away"?"muted":"")+'"><b>'+(f.side==="Away"?escapeText(f.opponent):"VERONA FC")+'</b><small>'+(f.side==="Away"?"AWAY":"HOME")+'</small></div><span class="public-fixture-vs">VS</span><div class="public-fixture-team '+(f.side==="Away"?"":"muted")+'"><b>'+(f.side==="Away"?"VERONA FC":escapeText(f.opponent))+'</b><small>'+(f.side==="Away"?"HOME":"AWAY")+'</small></div></div><div class="public-fixture-venue">'+escapeText(f.venue||"Venue to be confirmed")+'</div></article>';
  const result=f=>{const match=completedByFixture.get(f.id),v=Number(match?.veronaGoals??f.veronaGoals??(f.side==="Away"?f.awayGoals:f.homeGoals)??0),o=Number(match?.opponentGoals??f.opponentGoals??(f.side==="Away"?f.homeGoals:f.awayGoals)??0),outcome=v>o?"W":v<o?"L":"D",kind=v>o?"win":v<o?"loss":"draw";return '<button type="button" class="form-result '+kind+'" data-open-commentary="'+escapeText(f.id)+'" aria-label="View '+(outcome==="W"?"win":outcome==="L"?"loss":"draw")+' against '+escapeText(f.opponent)+' commentary">'+outcome+'</button>';};
  const empty='<div class="fixture-empty"><div class="empty-ball">V</div><div><span class="small-label">NO UPCOMING MATCHES</span><h3>Nothing on the fixture list just yet.</h3><p>When the next match is confirmed, the details will appear here.</p></div></div>';
  
  host.innerHTML=displayLive.map(liveCard).join("")+upcoming.map(card).join("")+(!displayLive.length&&!upcoming.length?empty:"");
  const formHost=document.querySelector(".form-track");if(formHost)formHost.innerHTML=played.length?played.slice(0,5).reverse().map(result).join(""):'<div class="form-empty">No match results have been recorded yet.</div>';const archiveHost=document.getElementById("formCommentaryArchive"),archiveSignature=played.map(f=>String(f.id)).join("|");if(archiveHost&&archiveHost.dataset.signature!==archiveSignature){const selectedId=document.getElementById("formCommentarySelect")?.value||"";archiveHost.innerHTML=played.length?'<label for="formCommentarySelect">SELECT A PREVIOUS MATCH</label><div class="form-archive-controls"><select id="formCommentarySelect" aria-label="Select a previous match"><option value="">Choose a played match</option>'+played.map(f=>'<option value="'+escapeText(f.id)+'">VERONA FC vs '+escapeText(f.opponent)+' · '+dateLabel(f)+'</option>').join("")+'</select><button type="button" class="public-archive-button" data-open-selected-commentary disabled>VIEW COMMENTARY ↗</button></div>':'<p class="form-archive-empty">Match commentary will be available here after a match has been played and recorded.</p>';archiveHost.dataset.signature=archiveSignature;const picker=document.getElementById("formCommentarySelect");if(picker&&selectedId&&played.some(f=>String(f.id)===selectedId)){picker.value=selectedId;const button=archiveHost.querySelector("[data-open-selected-commentary]");if(button)button.disabled=false;}}
 }catch(error){console.warn("Public fixture preview unavailable:",error);}
}


function openPublicMatchCommentary(fixtureId){
 try{
  const data=JSON.parse(localStorage.getItem("verona_fc_management_preview_v4")||"{}"),fixture=(data.fixtures||[]).find(f=>f.id===fixtureId),match=(data.matches||[]).find(m=>m.fixtureId===fixtureId)||null;
  if(!fixture||(fixture.status!=="Played"&&match?.status!=="Full-Time"))return;
  const record=match||{veronaGoals:fixture.veronaGoals??(fixture.side==="Away"?fixture.awayGoals:fixture.homeGoals)??0,opponentGoals:fixture.opponentGoals??(fixture.side==="Away"?fixture.homeGoals:fixture.awayGoals)??0,events:[]};
  const archiveProfile=(data.timeProfiles||[]).find(p=>p.id===match?.timeProfileId),archiveClock=match?.clock||{phase:"Full-Time"},events=publicPhaseEvents(record,archiveProfile,archiveClock).filter(e=>e.type!=="Match Phase"||["Kick-off","Half-Time","Second Half","Extra Time","Full-Time"].includes(e.phase)).map(e=>{
   if(e.type==="Match Phase"){const label={"Kick-off":"KICK OFF","Half-Time":"HALF TIME","Second Half":"SECOND HALF","Extra Time":"EXTRA TIME","Full-Time":"FULL TIME"}[e.phase]||"";return '<div class="classic-event classic-event-phase"><div class="classic-phase-announcement"><strong>'+label+'</strong></div></div>';}
   const player=(data.players||[]).find(x=>x.id===e.playerId),assist=(data.players||[]).find(x=>x.id===e.assistPlayerId),off=(data.players||[]).find(x=>x.id===e.playerOffId),on=(data.players||[]).find(x=>x.id===e.playerOnId),side=e.team==="Verona FC"?"verona":"opponent";
   let icon="•",headline=escapeText(e.notes||e.type||"Match update"),detail="";
   if(e.type==="Goal"){icon="⚽";headline=(e.goalType==="Penalty"?"PEN · ":"")+escapeText(player?.name||"Goal scorer");detail=assist?"<small>👟 "+escapeText(assist.name)+"</small>":"";}
   else if(e.type==="Yellow Card"){icon="🟨";headline=escapeText(player?.name||"Player")+" · Yellow card";}
   else if(e.type==="Red Card"){icon="🟥";headline=escapeText(player?.name||"Player")+" · Red card";}
   else if(e.type==="Substitution"){icon="🔄";headline=(on?"<span class=\"sub-on\">↑ "+escapeText(on.name)+"</span>":"")+(off?"<small class=\"sub-off\">↓ "+escapeText(off.name)+"</small>":"")||escapeText(e.notes||"Substitution");}
   else if(e.type==="Match Note"){icon="◆";headline=escapeText(e.notes||"Match update");}
   return '<div class="classic-event '+side+'"><div class="classic-event-content"><span class="classic-event-icon">'+icon+'</span><div class="classic-event-copy"><strong>'+headline+'</strong>'+detail+'</div></div><span class="classic-event-minute">'+Number(e.minute||0)+'′</span><span class="classic-event-spacer"></span></div>';
  }).join("");
  const archiveGoalLine=team=>{const goals=(Array.isArray(record.events)?record.events:[]).filter(e=>e.type==="Goal"&&e.team===team).sort((x,y)=>Number(x.minute||0)-Number(y.minute||0)||Number(x.createdAt||0)-Number(y.createdAt||0));return goals.length?'<div class="classic-team-scorers">'+goals.map(e=>{const p=(data.players||[]).find(x=>x.id===e.playerId),name=team==="Verona FC"?(p?.name||e.scorerName||"Goal scorer"):(e.scorerName||p?.name||"Goal scorer");return '<span><b>'+escapeText(name)+(e.goalType==="Penalty"?" (PEN)":"")+'</b><time>'+Number(e.minute||0)+'′</time></span>';}).join("")+'</div>':"";};
  const date=new Date((fixture.date||"")+"T"+(fixture.time||"00:00")),dateText=Number.isNaN(date.getTime())?escapeText(fixture.date||""):escapeText(date.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",year:"numeric"}));
  const modal=document.createElement("div");modal.className="public-commentary-modal";modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.setAttribute("aria-label","Match commentary archive");
  modal.innerHTML='<div class="public-commentary-dialog"><div class="public-commentary-modal-head"><div><span class="small-label">VERONA FC · MATCH ARCHIVE</span><h2>VERONA FC vs '+escapeText(fixture.opponent)+'</h2><p>'+escapeText(fixture.competition||"Club fixture")+' · '+dateText+'</p></div><button type="button" class="public-commentary-close" aria-label="Close commentary">×</button></div><div class="classic-scoreboard public-archive-scoreboard"><div class="classic-team"><span class="classic-team-mark">V</span><b>VERONA FC</b>'+archiveGoalLine("Verona FC")+'</div><div class="classic-score-centre"><strong>'+Number(record.veronaGoals||0)+' <i>–</i> '+Number(record.opponentGoals||0)+'</strong></div><div class="classic-team opponent"><span class="classic-team-mark">FC</span><b>'+escapeText(fixture.opponent)+'</b>'+archiveGoalLine(fixture.opponent)+'</div></div><div class="classic-timeline-heading"><span>FULL MATCH COMMENTARY</span><span>FULL TIME</span></div><div class="classic-timeline"><div class="classic-timeline-spine"></div>'+(events||'<p class="public-no-events">No individual commentary was recorded for this match.</p>')+'</div></div>';
  document.body.appendChild(modal);document.body.classList.add("commentary-modal-open");
  const close=()=>{modal.remove();document.body.classList.remove("commentary-modal-open");};
  modal.addEventListener("click",e=>{if(e.target===modal||e.target.closest(".public-commentary-close"))close();});
  const key=e=>{if(e.key==="Escape"){close();document.removeEventListener("keydown",key);}};document.addEventListener("keydown",key);
 }catch(error){console.warn("Could not open match commentary:",error);}
}
document.addEventListener("change",event=>{if(event.target?.id==="formCommentarySelect"){const button=document.querySelector("[data-open-selected-commentary]");if(button)button.disabled=!event.target.value;}});
document.addEventListener("click",event=>{const button=event.target.closest("[data-open-commentary]");if(button){event.preventDefault();openPublicMatchCommentary(button.dataset.openCommentary);return;}const selected=event.target.closest("[data-open-selected-commentary]");if(selected){event.preventDefault();const picker=document.getElementById("formCommentarySelect");if(picker?.value)openPublicMatchCommentary(picker.value);else alert("Select a played match first.");}});


  const ANNOUNCEMENT_READ_KEY="verona_fc_announcement_reads_v1";

  const ANNOUNCEMENT_DB_NAME="verona_fc_announcement_store";
  const ANNOUNCEMENT_STORE_NAME="records";
  function openPublicAnnouncementStore(){return new Promise((resolve,reject)=>{if(!("indexedDB" in window)){reject(new Error("IndexedDB unavailable"));return;}const request=indexedDB.open(ANNOUNCEMENT_DB_NAME,1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(ANNOUNCEMENT_STORE_NAME))request.result.createObjectStore(ANNOUNCEMENT_STORE_NAME,{keyPath:"id"});};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
  async function readPublicAnnouncementRecords(){try{const d=await openPublicAnnouncementStore();return await new Promise((resolve,reject)=>{const tx=d.transaction(ANNOUNCEMENT_STORE_NAME,"readonly"),q=tx.objectStore(ANNOUNCEMENT_STORE_NAME).get("all");q.onsuccess=()=>resolve(Array.isArray(q.result?.items)?q.result.items:[]);q.onerror=()=>reject(q.error);});}catch(error){console.warn("Public announcement storage fallback:",error);try{const raw=localStorage.getItem("verona_fc_announcements_v1"),items=raw?JSON.parse(raw):[];return Array.isArray(items)?items:[];}catch{return [];}}}
  async function getPublicAnnouncements(){const items=await readPublicAnnouncementRecords();return items.filter(a=>a&&a.status==="Published"&&["Public","Both"].includes(a.audience||"Both")&&a.title&&a.message).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||new Date(b.publishedAt||b.createdAt||0)-new Date(a.publishedAt||a.createdAt||0));}
  function getReadAnnouncements(){try{const value=JSON.parse(localStorage.getItem(ANNOUNCEMENT_READ_KEY)||"[]");return Array.isArray(value)?value:[];}catch(e){return [];}}
  async function renderPublicAnnouncements(){
    const bell=document.getElementById("announcementBell"),count=document.getElementById("announcementUnreadCount"),list=document.getElementById("publicAnnouncementList"),detail=document.getElementById("publicAnnouncementDetail"),panel=document.getElementById("publicAnnouncementPanel");
    if(!bell||!count||!list||!panel)return;
    const items=await getPublicAnnouncements(),read=getReadAnnouncements(),unread=items.filter(a=>!read.includes(a.id)).length;
    count.textContent=String(unread);count.classList.toggle("has-unread",unread>0);bell.setAttribute("aria-label","Announcements, "+unread+" unread");
    const selected=detail?.dataset.announcementId;
    list.innerHTML=items.length?items.map(a=>'<button type="button" class="public-announcement-item '+(!read.includes(a.id)?"is-unread ":"")+(a.pinned?"is-pinned":"")+'" data-public-announcement="'+escapeText(a.id)+'"><span class="public-announcement-item-top"><small>'+escapeText(a.category||"General")+'</small>'+(a.pinned?'<b>PINNED</b>':"")+'</span><strong>'+escapeText(a.title)+'</strong><time>'+escapeText(a.publishedAt?new Date(a.publishedAt).toLocaleDateString():"")+'</time></button>').join(""):'<div class="public-announcement-empty"><span>VFC</span><strong>No announcements yet.</strong><p>Club updates will appear here when they are published.</p></div>';
    if(selected){const item=items.find(a=>a.id===selected);if(!item){detail.hidden=true;detail.innerHTML="";delete detail.dataset.announcementId;}}
  }
  async function openPublicAnnouncement(id){
    const item=(await getPublicAnnouncements()).find(a=>a.id===id);if(!item)return;
    const detail=document.getElementById("publicAnnouncementDetail");if(!detail)return;
    const read=getReadAnnouncements();if(!read.includes(id)){read.push(id);localStorage.setItem(ANNOUNCEMENT_READ_KEY,JSON.stringify(read));}
    detail.dataset.announcementId=id;detail.hidden=false;
    detail.innerHTML='<button type="button" class="public-announcement-back" id="announcementBack">← ALL ANNOUNCEMENTS</button><span class="public-announcement-detail-category">'+escapeText(item.category||"General")+(item.pinned?" · IMPORTANT NOTICE":"")+'</span><h3>'+escapeText(item.title)+'</h3><time>'+(item.publishedAt?new Date(item.publishedAt).toLocaleString():"")+'</time><div class="public-announcement-message">'+escapeText(item.message)+'</div>';
    renderPublicAnnouncements();document.getElementById("publicAnnouncementDetail").hidden=false;
  }
  document.getElementById("announcementBell")?.addEventListener("click",()=>{
    const panel=document.getElementById("publicAnnouncementPanel"),bell=document.getElementById("announcementBell");if(!panel)return;
    const opening=panel.hidden;panel.hidden=!opening;bell.setAttribute("aria-expanded",String(opening));if(opening){renderPublicAnnouncements();panel.scrollIntoView({behavior:"smooth",block:"nearest"});}
  });
  document.getElementById("closeAnnouncementPanel")?.addEventListener("click",()=>{const p=document.getElementById("publicAnnouncementPanel");if(p)p.hidden=true;document.getElementById("announcementBell")?.setAttribute("aria-expanded","false");});
  document.getElementById("publicAnnouncementList")?.addEventListener("click",ev=>{const item=ev.target.closest("[data-public-announcement]");if(item)openPublicAnnouncement(item.dataset.publicAnnouncement).catch(console.error);});
  document.getElementById("publicAnnouncementDetail")?.addEventListener("click",ev=>{if(ev.target.closest("#announcementBack")){const d=document.getElementById("publicAnnouncementDetail");d.hidden=true;delete d.dataset.announcementId;}});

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