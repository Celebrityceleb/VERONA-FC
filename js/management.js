(() => {
"use strict";

const KEY = "verona_fc_management_preview_v2";
const DB_NAME = "verona_fc_preview_media";
const DB_STORE = "photos";
const DEFAULT = {
  players: [], coaches: [], fixtures: [],
  lineups: [], currentLineupId: null,
  events: [], matchClock: { phase: "Not started", elapsed: 0, running: false, updatedAt: null }
};
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));
let db = loadDB(), editing = null, activePage = "dashboard", clockInterval = null;

function loadDB() {
  try {
    const current = localStorage.getItem(KEY);
    const legacy = current ? null : localStorage.getItem("verona_fc_management_preview_v1");
    const saved = JSON.parse(current || legacy || "{}");
    return { ...DEFAULT, ...saved };
  } catch (error) {
    console.error("Verona preview data could not be read:", error);
    return structuredClone(DEFAULT);
  }
}
function saveDB() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    return true;
  } catch (error) {
    console.error("Verona preview save failed:", error);
    toast("Browser storage is full or unavailable. Record was not saved.");
    return false;
  }
}
function mediaDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(DB_STORE)) database.createObjectStore(DB_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function storePhoto(key, file) {
  const database = await mediaDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(DB_STORE, "readwrite");
    tx.objectStore(DB_STORE).put(file, key);
    tx.oncomplete = () => { database.close(); resolve(key); };
    tx.onerror = () => { database.close(); reject(tx.error); };
    tx.onabort = () => { database.close(); reject(tx.error); };
  });
}
async function readPhoto(key) {
  if (!key) return "";
  try {
    const database = await mediaDB();
    return await new Promise((resolve, reject) => {
      const tx = database.transaction(DB_STORE, "readonly");
      const request = tx.objectStore(DB_STORE).get(key);
      request.onsuccess = () => {
        const file = request.result;
        if (!file) return resolve("");
        const url = URL.createObjectURL(file);
        resolve(url);
      };
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => database.close();
    });
  } catch (error) {
    console.warn("Photo could not be loaded:", error);
    return "";
  }
}
async function deletePhoto(key) {
  if (!key) return;
  try {
    const database = await mediaDB();
    await new Promise((resolve, reject) => {
      const tx = database.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).delete(key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    database.close();
  } catch (error) { console.warn(error); }
}
function toast(message) {
  const node = document.createElement("div");
  node.className = "toast-note";
  node.textContent = message;
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 3000);
}
const navTitles = {
  dashboard:"Dashboard", players:"Player Management", coaches:"Coach Management",
  squad:"Squad Management", fixtures:"Fixtures & Results", match:"Match Centre",
  performance:"Player Performance", statistics:"Club Statistics", time:"Time Management",
  gallery:"Gallery Management", announcements:"Announcements", settings:"Club Settings",
  activity:"Activity Logs"
};
function hiddenId(id) { return '<input type="hidden" name="id" value="' + esc(id || "") + '">'; }
function field(label, name, type = "text", options = [], value = "", required = true) {
  let control;
  if (type === "select") {
    control = '<select name="' + name + '" ' + (required ? "required" : "") + '>' +
      options.map(option => '<option value="' + esc(option) + '" ' + (String(value) === option ? "selected" : "") + '>' + esc(option) + '</option>').join("") +
      '</select>';
  } else {
    control = '<input name="' + name + '" type="' + type + '" value="' + esc(value) + '" ' +
      (required ? "required" : "") + ' ' + (type === "number" ? 'min="1" max="99"' : "") + '>';
  }
  return '<div class="field"><label>' + label + (required ? ' <span class="required-mark">*</span>' : "") +
    '</label>' + control + '</div>';
}
function photoField(record, kind) {
  const label = kind === "player" ? "PLAYER PHOTOGRAPH" : "COACH PHOTOGRAPH";
  const note = kind === "player"
    ? "The Director may use the Verona FC crest for an account created on a player's behalf. The player can replace it later."
    : "A photograph is required for every coach profile.";
  return '<div class="field full photo-upload-field"><label>' + label + (kind === "coach" ? ' <span class="required-mark">*</span>' : "") +
    '</label><div class="photo-upload-row"><div class="photo-preview" data-photo-preview>' +
    (record.photoUrl ? '<img src="' + esc(record.photoUrl) + '" alt="Current profile photo">' : '<img src="assets/verona-fc-crest.png" alt="Verona FC crest">' ) +
    '</div><div class="photo-upload-controls"><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" ' +
    (kind === "coach" && !record.photoKey ? "required" : "") + '><small>' + note +
    '</small><small>JPG, PNG or WebP · Maximum 5 MB</small></div></div></div>';
}
function shell(page, description, action) {
  const actionLabel = action === "player-form" ? "ADD PLAYER" : action === "coach-form" ? "ADD COACH" : action === "fixture-form" ? "ADD FIXTURE" : "";
  return '<button class="module-back" data-go="dashboard">← BACK TO DASHBOARD</button>' +
    '<div class="welcome-heading"><div><p class="management-eyebrow">DIRECTOR\'S OFFICE · CLUB MANAGEMENT</p><h1>' +
    navTitles[page] + '</h1><p class="welcome-sub">' + description + '</p></div></div>' +
    '<div class="module-toolbar"><div><h2>Club records</h2><p>Manage and review information held in this browser preview.</p></div>' +
    (action ? '<button class="module-action" data-action="' + action + '">＋ ' + actionLabel + '</button>' : "") + '</div>';
}
function playerForm(player = {}) {
  const p = player;
  return '<section class="module-card" id="entryForm"><h3>' + (p.id ? "Edit player profile" : "New player profile") +
    '</h3><form class="record-form" id="playerEntry">' + hiddenId(p.id) +
    field("FULL NAME","name","text",[],p.name || "") +
    field("PLAYING POSITION","position","select",["Goalkeeper","Centre Back","Full Back","Wing Back","Defensive Midfielder","Central Midfielder","Attacking Midfielder","Winger","Striker","Forward","Other"],p.position || "Goalkeeper") +
    field("NATIONALITY","nationality","text",[],p.nationality || "") +
    field("PREFERRED FOOT","preferredFoot","select",["Right","Left","Both"],p.preferredFoot || "Right") +
    field("JERSEY NUMBER · DIRECTOR ASSIGNED","number","number",[],p.number || "") +
    field("EMAIL","email","email",[],p.email || "",false) +
    field("PHONE","phone","tel",[],p.phone || "",false) +
    field("STATUS","status","select",["Active","Inactive","Unavailable"],p.status || "Active") +
    photoField(p,"player") +
    '<p class="form-hint full">As Director, you may save a player profile without uploading a personal photograph. The Verona FC crest will be used until the player uploads their own image. Self-registration will require a personal photograph when player accounts are connected.</p>' +
    '<div class="form-actions"><button type="button" class="secondary-action" data-cancel>Cancel</button><button class="module-action">SAVE PLAYER</button></div></form></section>';
}
function coachForm(coach = {}) {
  const c = coach;
  return '<section class="module-card" id="entryForm"><h3>' + (c.id ? "Edit coach profile" : "New coach profile") +
    '</h3><form class="record-form" id="coachEntry">' + hiddenId(c.id) +
    field("FULL NAME","name","text",[],c.name || "") +
    field("COACHING ROLE","role","select",["Head Coach","Assistant Coach","Goalkeeper Coach","Fitness Coach","Team Manager","Other"],c.role || "Head Coach") +
    field("EMAIL","email","email",[],c.email || "",false) +
    field("PHONE","phone","tel",[],c.phone || "",false) +
    field("STATUS","status","select",["Active","Inactive"],c.status || "Active") +
    photoField(c,"coach") +
    '<div class="form-actions"><button type="button" class="secondary-action" data-cancel>Cancel</button><button class="module-action">SAVE COACH</button></div></form></section>';
}
function fixtureForm(f = {}) {
  return '<section class="module-card" id="entryForm"><h3>' + (f.id ? "Edit fixture" : "Schedule a match") +
    '</h3><form class="record-form" id="fixtureEntry">' + hiddenId(f.id) +
    field("OPPONENT / TEAM","opponent","text",[],f.opponent || "") +
    field("COMPETITION","competition","text",[],f.competition || "") +
    field("MATCH DATE","date","date",[],f.date || "") +
    field("KICK-OFF TIME","time","time",[],f.time || "") +
    field("VENUE","venue","text",[],f.venue || "") +
    field("HOME OR AWAY","side","select",["Home","Away","Neutral"],f.side || "Home") +
    '<div class="form-actions"><button type="button" class="secondary-action" data-cancel>Cancel</button><button class="module-action">SAVE FIXTURE</button></div></form></section>';
}
function table(headers, rows) {
  return '<div class="records-table-wrap"><table class="records-table"><thead><tr>' +
    headers.map(header => '<th>' + header + '</th>').join("") +
    '</tr></thead><tbody>' + rows + '</tbody></table></div>';
}
function avatarMarkup(record, fallback = "VFC") {
  return '<span class="record-avatar">' + (record.photoKey ? '<img data-photo-key="' + esc(record.photoKey) + '" alt="">' : '<img src="assets/verona-fc-crest.png" alt="Verona FC crest">') + '</span>';
}
function playersPage() {
  const rows = db.players.map(p => '<tr><td><div class="person-cell">' + avatarMarkup(p) +
    '<span><b class="record-name">' + esc(p.name) + '</b><small class="record-sub">#' + esc(p.number || "Not assigned") + '</small></span></div></td>' +
    '<td>' + esc(p.position) + '</td><td>' + esc(p.nationality || "—") + '</td><td>' + esc(p.preferredFoot || "—") +
    '</td><td><span class="status-tag ' + (p.status !== "Active" ? "inactive" : "") + '">' + esc(p.status) +
    '</span></td><td><div class="row-actions"><button class="mini-btn" data-edit-player="' + esc(p.id) + '">EDIT</button>' +
    '<button class="mini-btn danger" data-delete-player="' + esc(p.id) + '">DELETE</button></div></td></tr>').join("");
  return shell("players","Manage player profiles, photographs, playing details and squad numbers.","player-form") +
    (editing?.type === "player" ? playerForm(editing.item) : "") +
    '<section class="module-card"><h3>Player register <span class="records-count">' + db.players.length + ' PLAYERS</span></h3>' +
    (rows ? table(["PLAYER","POSITION","NATIONALITY","PREFERRED FOOT","STATUS","ACTIONS"],rows) :
    '<div class="no-records"><b>No players have been registered.</b>Add the club’s first player profile using the button above.</div>') +
    '</section><p class="module-disclaimer">Preview data and photographs are saved in this browser only. Individual secure player accounts and shared cloud photo storage require the backend stage.</p>';
}
function coachesPage() {
  const rows = db.coaches.map(c => '<tr><td><div class="person-cell">' + avatarMarkup(c) +
    '<span><b class="record-name">' + esc(c.name) + '</b></span></div></td><td>' + esc(c.role) +
    '</td><td>' + esc(c.email || "—") + '</td><td>' + esc(c.phone || "—") + '</td><td><span class="status-tag ' +
    (c.status === "Inactive" ? "inactive" : "") + '">' + esc(c.status) + '</span></td><td><div class="row-actions">' +
    '<button class="mini-btn" data-edit-coach="' + esc(c.id) + '">EDIT</button><button class="mini-btn danger" data-delete-coach="' +
    esc(c.id) + '">DELETE</button></div></td></tr>').join("");
  return shell("coaches","Manage coaching staff, photographs, responsibilities and contact information.","coach-form") +
    (editing?.type === "coach" ? coachForm(editing.item) : "") +
    '<section class="module-card"><h3>Coaching staff <span class="records-count">' + db.coaches.length + ' COACHES</span></h3>' +
    (rows ? table(["COACH","RESPONSIBILITY","EMAIL","PHONE","STATUS","ACTIONS"],rows) :
    '<div class="no-records"><b>No coaches have been added.</b>Add coaching staff profiles here.</div>') +
    '</section><p class="module-disclaimer">Coach access and Director-assigned permissions will be connected during backend integration. Coaches will not receive live match-event recording permission.</p>';
}
function fixturePage() {
  const upcoming = db.fixtures.filter(f => f.status === "Upcoming");
  const played = db.fixtures.filter(f => f.status === "Played");
  const card = f => '<article class="fixture-item"><div><strong>VERONA FC <span style="color:#b18f48">vs</span> ' + esc(f.opponent) +
    '</strong><p>' + esc(f.competition) + ' · ' + esc(f.date) + ' ' + esc(f.time || "") + ' · ' + esc(f.venue) +
    ' · ' + esc(f.side) + '</p>' + (f.status === "Played" ? '<span class="status-tag">RESULT: ' + f.homeGoals + ' – ' + f.awayGoals +
    '</span>' : '<span class="status-tag">UPCOMING</span>') + '</div><div class="fixture-actions">' +
    (f.status === "Upcoming" ? '<button class="mini-btn" data-result="' + esc(f.id) + '">RECORD RESULT</button>' : "") +
    '<button class="mini-btn" data-edit-fixture="' + esc(f.id) + '">EDIT</button><button class="mini-btn danger" data-delete-fixture="' +
    esc(f.id) + '">DELETE</button></div></article>';
  return shell("fixtures","Schedule upcoming matches and record completed results.","fixture-form") +
    (editing?.type === "fixture" ? fixtureForm(editing.item) : "") +
    '<div class="fixture-group"><h3>Upcoming matches · ' + upcoming.length + '</h3>' +
    (upcoming.map(card).join("") || '<div class="module-card no-records"><b>No upcoming matches.</b>Fixtures you add will appear here.</div>') +
    '</div><div class="fixture-group"><h3>Played matches · ' + played.length + '</h3>' +
    (played.map(card).join("") || '<div class="module-card no-records"><b>No match results recorded.</b>Completed matches will be listed here.</div>') +
    '</div>';
}
function squadPage() {
  return shell("squad","The interactive pitch builder is the next implementation stage. Your current saved records remain available.",null) +
    '<section class="module-card no-records"><b>Interactive lineup builder is being prepared.</b>The next version will support drag-and-drop and touch placement, circular player photographs, flexible squad sizes and multiple match-specific saved lineups.</section>';
}
function timePage() {
  return shell("time","Control the official match clock and manage public club-event countdowns.",null) +
    '<section class="module-card"><h3>Official match clock</h3><div class="clock-preview"><span class="clock-phase" id="clockPhase">' +
    esc(db.matchClock.phase) + '</span><strong id="clockDisplay">00:00</strong><p>Elapsed match time · visible in this browser preview</p>' +
    '<div class="clock-controls"><button class="module-action" data-clock="start">START / RESUME</button><button class="secondary-action" data-clock="pause">PAUSE</button><button class="secondary-action" data-clock="reset">RESET</button></div>' +
    '<div class="clock-controls phase-controls">' + ["First Half","Half-Time","Second Half","Extra Time","Full-Time"].map(phase =>
    '<button class="mini-btn" data-phase="' + phase + '">' + phase.toUpperCase() + '</button>').join("") + '</div>' +
    '<p class="form-hint">Clock controls and manually configured half-time/stoppage time will be completed in the Time Management stage. This is not yet a public synced clock.</p></div></section>' +
    '<section class="module-card"><h3>Club event countdowns</h3><div class="no-records"><b>Event countdown setup is next.</b>Approved public events will appear on the public Verona FC website.</div></section>';
}
function render(page) {
  activePage = page;
  let html;
  if (page === "players") html = playersPage();
  else if (page === "coaches") html = coachesPage();
  else if (page === "fixtures") html = fixturePage();
  else if (page === "squad") html = squadPage();
  else if (page === "time") html = timePage();
  else html = shell(page,"This management module will be built in the next development batch.",null) +
    '<section class="module-card no-records"><b>' + navTitles[page] + ' is next.</b>We are building the club management modules in stages.</section>';
  $("moduleWorkspace").innerHTML = html;
  hydratePhotos($("moduleWorkspace"));
}
async function hydratePhotos(root) {
  if (!root) return;
  const images = [...root.querySelectorAll("[data-photo-key]")];
  for (const image of images) {
    const url = await readPhoto(image.dataset.photoKey);
    if (url) image.src = url;
  }
}
function updateDashboard() {
  const cards = document.querySelectorAll(".overview-card>strong");
  if (cards.length >= 4) {
    cards[0].textContent = db.players.filter(p => p.status === "Active").length;
    cards[1].textContent = db.coaches.filter(c => c.status === "Active").length;
    cards[2].textContent = db.fixtures.filter(f => f.status === "Upcoming").length;
    cards[3].textContent = db.fixtures.filter(f => f.status === "Played").length;
  }
}
function showDashboard() {
  $("moduleWorkspace").hidden = true;
  document.querySelectorAll(".management-content> :not(#moduleWorkspace)").forEach(node => node.hidden = false);
  $("breadcrumbTitle").textContent = "Dashboard";
  document.querySelectorAll(".management-nav button").forEach(button => button.classList.toggle("active",button.dataset.page === "dashboard"));
  activePage = "dashboard";
  updateDashboard();
  window.scrollTo({top:0,behavior:"smooth"});
}
function go(page) {
  if (!navTitles[page]) return;
  if (page === "dashboard") { showDashboard(); return; }
  document.querySelectorAll(".management-content> :not(#moduleWorkspace)").forEach(node => node.hidden = true);
  $("moduleWorkspace").hidden = false;
  document.querySelectorAll(".management-nav button").forEach(button => button.classList.toggle("active",button.dataset.page === page));
  $("breadcrumbTitle").textContent = navTitles[page];
  editing = null;
  render(page);
  $("managementSidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}
function validatePhoto(file, required) {
  if (!file) {
    if (required) throw new Error("A photograph is required for this coach profile.");
    return;
  }
  if (!["image/jpeg","image/png","image/webp"].includes(file.type)) throw new Error("Use a JPG, PNG or WebP photograph.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Photographs must be 5 MB or smaller.");
}
async function savePerson(form, kind) {
  const data = Object.fromEntries(new FormData(form).entries());
  const collection = kind === "player" ? db.players : db.coaches;
  const existing = data.id ? collection.find(record => record.id === data.id) : null;
  const id = data.id || ("vfc_" + Date.now() + "_" + Math.random().toString(36).slice(2,8));
  const file = form.elements.photo.files[0] || null;
  validatePhoto(file, kind === "coach" && !existing?.photoKey);
    const record = {
    ...(existing || {}),
    id,
    name: String(data.name || "").trim(),
    status: data.status || "Active",
    photoKey: existing?.photoKey || "",
    photoSource: existing?.photoSource || (kind === "player" ? "club-crest" : "uploaded")
  };
  if (kind === "player") {
    Object.assign(record,{
      position:data.position, nationality:String(data.nationality || "").trim(),
      preferredFoot:data.preferredFoot, number:data.number ? Number(data.number) : "",
      email:String(data.email || "").trim(), phone:String(data.phone || "").trim()
    });
  } else {
    Object.assign(record,{
      role:data.role, email:String(data.email || "").trim(), phone:String(data.phone || "").trim()
    });
  }
  if (file) {
    await storePhoto(id,file);
    record.photoKey = id;
    record.photoSource = "uploaded";
  }
  const index = collection.findIndex(item => item.id === id);
  if (index >= 0) collection[index] = record; else collection.push(record);
  if (!saveDB()) {
    throw new Error("The browser could not save this record. Check available storage and try again.");
  }
  editing = null;
  render(kind === "player" ? "players" : "coaches");
  updateDashboard();
  toast(existing ? "Profile updated successfully" : "Profile saved successfully");
}
document.addEventListener("click", async event => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) { go(pageButton.dataset.page); return; }
  const back = event.target.closest("[data-go]");
  if (back) { showDashboard(); return; }
  if (event.target.closest("[data-cancel]")) { editing = null; render(activePage); return; }
  const add = event.target.closest("[data-action]");
  if (add) {
    editing = null;
    const page = activePage;
    if (page === "players") $("moduleWorkspace").innerHTML = shell("players","Create a player profile.","player-form") + playerForm();
    if (page === "coaches") $("moduleWorkspace").innerHTML = shell("coaches","Create a coach profile.","coach-form") + coachForm();
    if (page === "fixtures") $("moduleWorkspace").innerHTML = shell("fixtures","Schedule a match.","fixture-form") + fixtureForm();
    return;
  }
  for (const [attribute,type,collection] of [["data-edit-player","player","players"],["data-edit-coach","coach","coaches"],["data-edit-fixture","fixture","fixtures"]]) {
    const button = event.target.closest("[" + attribute + "]");
    if (!button) continue;
    const item = db[collection].find(record => record.id === button.getAttribute(attribute));
    if (item) {
      const copy = {...item};
      if (copy.photoKey) copy.photoUrl = await readPhoto(copy.photoKey);
      editing = {type,item:copy};
      render(type === "player" ? "players" : type === "coach" ? "coaches" : "fixtures");
      $("entryForm")?.scrollIntoView({behavior:"smooth"});
    }
    return;
  }
  for (const [attribute,collection,label,page] of [["data-delete-player","players","player","players"],["data-delete-coach","coaches","coach","coaches"],["data-delete-fixture","fixtures","fixture","fixtures"]]) {
    const button = event.target.closest("[" + attribute + "]");
    if (!button) continue;
    if (confirm("Delete this " + label + " record?")) {
      const item = db[collection].find(record => record.id === button.getAttribute(attribute));
      db[collection] = db[collection].filter(record => record.id !== button.getAttribute(attribute));
      if (item?.photoKey) await deletePhoto(item.photoKey);
      if (collection === "players") db.lineups = db.lineups.map(lineup => ({
        ...lineup, players:(lineup.players || []).filter(id => id !== item.id)
      }));
      saveDB(); render(page); updateDashboard(); toast(label + " deleted");
    }
    return;
  }
  const resultButton = event.target.closest("[data-result]");
  if (resultButton) {
    const fixture = db.fixtures.find(item => item.id === resultButton.dataset.result);
    const home = prompt("VERONA FC goals:","0");
    if (home === null) return;
    const away = prompt(fixture.opponent + " goals:","0");
    if (away === null) return;
    if (!/^\d+$/.test(home) || !/^\d+$/.test(away)) { alert("Enter whole-number scores."); return; }
    fixture.homeGoals = Number(home); fixture.awayGoals = Number(away); fixture.status = "Played";
    saveDB(); render("fixtures"); updateDashboard(); toast("Final result saved"); return;
  }
  const phase = event.target.closest("[data-phase]");
  if (phase) {
    db.matchClock.phase = phase.dataset.phase; db.matchClock.running = false;
    saveDB(); render("time"); return;
  }
  const clockButton = event.target.closest("[data-clock]");
  if (clockButton) {
    if (clockButton.dataset.clock === "start") {
      db.matchClock.running = true; db.matchClock.updatedAt = Date.now();
    } else if (clockButton.dataset.clock === "pause") {
      if (db.matchClock.running && db.matchClock.updatedAt) db.matchClock.elapsed += Math.floor((Date.now()-db.matchClock.updatedAt)/1000);
      db.matchClock.running = false; db.matchClock.updatedAt = null;
    } else {
      db.matchClock.elapsed = 0; db.matchClock.running = false; db.matchClock.updatedAt = null; db.matchClock.phase = "Not started";
    }
    saveDB(); render("time"); return;
  }
});
document.addEventListener("change", event => {
  if (event.target.matches('input[type="file"][name="photo"]')) {
    const file = event.target.files[0];
    const preview = event.target.closest(".photo-upload-field")?.querySelector("[data-photo-preview]");
    if (!preview || !file) return;
    try { validatePhoto(file,true); preview.innerHTML = '<img src="' + URL.createObjectURL(file) + '" alt="Selected profile photograph">'; }
    catch (error) { event.target.value = ""; alert(error.message); }
  }
});
document.addEventListener("submit", async event => {
  const form = event.target;
  if (["playerEntry","coachEntry"].includes(form.id)) {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"],button:not([type])');
    if (button) { button.disabled = true; button.textContent = "SAVING…"; }
    try { await savePerson(form,form.id === "playerEntry" ? "player" : "coach"); }
    catch (error) { alert(error.message || "The profile could not be saved."); if (button) { button.disabled = false; button.textContent = form.id === "playerEntry" ? "SAVE PLAYER" : "SAVE COACH"; } }
    return;
  }
  if (form.id === "fixtureEntry") {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const existing = data.id ? db.fixtures.find(item => item.id === data.id) : null;
    data.id = data.id || ("vfc_" + Date.now());
    data.status = existing?.status || "Upcoming";
    if (existing) Object.assign(existing,data); else db.fixtures.push(data);
    if (saveDB()) { editing = null; render("fixtures"); updateDashboard(); toast(existing ? "Fixture updated" : "Fixture saved"); }
    return;
  }
});
$("sidebarToggle")?.addEventListener("click",()=>$("managementSidebar").classList.toggle("open"));
const date = $("todayDate");
if (date) date.textContent = new Intl.DateTimeFormat("en-NG",{weekday:"short",day:"numeric",month:"short",year:"numeric"}).format(new Date()).toUpperCase();
updateDashboard();
})();