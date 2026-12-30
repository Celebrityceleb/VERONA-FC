(() => {
const titles={dashboard:"Dashboard",players:"Player Management",coaches:"Coach Management",squad:"Squad Management",fixtures:"Fixtures & Results",match:"Match Centre",performance:"Player Performance",statistics:"Club Statistics",time:"Time Management",gallery:"Gallery Management",announcements:"Announcements",settings:"Club Settings",activity:"Activity Logs"};
const info={
players:["SQUAD & PEOPLE","Manage the players who represent Verona FC.","PLAYER REGISTER","Player profiles","♙","No player profiles yet","When players are registered, their photographs, squad numbers, positions and account details will appear here."],
coaches:["SQUAD & PEOPLE","Manage the club's coaching staff and their responsibilities.","COACHING STAFF","Coaches","♟","No coaches have been added","Coach profiles and access details will appear here once they are created."],
squad:["TEAM ORGANISATION","Organise the squad, formations and matchday lineups.","SQUAD & LINEUPS","Squad records","♧","The squad is not set up yet","Add players first, then arrange positions, formations, the Starting XI and substitutes."],
fixtures:["FOOTBALL OPERATIONS","Schedule upcoming matches and maintain the club's results.","MATCH SCHEDULE","Fixtures and results","▣","No fixtures have been added","Upcoming fixtures will appear here. Completed matches can be recorded and moved into results."],
match:["FOOTBALL OPERATIONS","Record match events and keep the official match record.","LIVE MATCH DESK","Match records","◉","No matches have been recorded","Start a match to record goals, assists, substitutions and other match events."],
performance:["FOOTBALL OPERATIONS","Review individual player contributions and match ratings.","PLAYER DATA","Performance records","↗","No performance data yet","Appearances, goals, assists and player ratings will be available after match records are entered."],
statistics:["FOOTBALL OPERATIONS","Follow the club's results and overall performance.","CLUB RECORD","Team statistics","▥","Statistics are not available yet","Wins, draws, losses, goals, clean sheets and recent form will be calculated from recorded results."],
time:["CLUB OPERATIONS","Manage live match timing and important club countdowns.","TIME TOOLS","Time management","◷","No timers are active","This area contains live match recording and event countdowns."],
gallery:["CLUB & WEBSITE","Manage the photographs displayed in the public club gallery.","PHOTO ARCHIVE","Gallery photographs","▧","The gallery is empty","Upload club photographs here when gallery management is connected."],
announcements:["CLUB & WEBSITE","Share official information with players and club members.","CLUB COMMUNICATION","Announcements","▤","No announcements yet","Published club notices will be listed here and made available to members."],
settings:["ADMINISTRATION","Maintain club information and management access.","CLUB CONFIGURATION","Settings","⚙","Club settings are not configured","Club identity details, management accounts and permissions will be managed here."],
activity:["ADMINISTRATION","Review actions performed in the management workspace.","AUDIT TRAIL","Activity history","≡","No activity has been recorded","Important management actions and changes will be listed here with the responsible account."]
};
const sidebar=document.getElementById("managementSidebar");
function openPage(page){
if(!titles[page])return;
document.querySelectorAll(".management-nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
document.getElementById("breadcrumbTitle").textContent=titles[page];
document.querySelectorAll(".manager-page-view").forEach(v=>v.classList.remove("active"));
if(page==="dashboard"){document.getElementById("page-dashboard").classList.add("active");}
else{
const d=info[page];document.getElementById("page-module").classList.add("active");
document.getElementById("moduleKicker").textContent=d[0];document.getElementById("moduleTitle").textContent=titles[page];document.getElementById("moduleDescription").textContent=d[1];document.getElementById("modulePanelKicker").textContent=d[2];document.getElementById("modulePanelTitle").textContent=d[3];document.getElementById("moduleEmptyIcon").textContent=d[4];document.getElementById("moduleEmptyTitle").textContent=d[5];document.getElementById("moduleEmptyText").textContent=d[6];document.getElementById("moduleAction").textContent=page==="time"?"OPEN TIME TOOLS":page==="settings"?"CONFIGURE CLUB":"＋ ADD NEW";document.getElementById("moduleSummary").innerHTML="<article><span>RECORDS</span><b>—</b></article><article><span>STATUS</span><b>Awaiting setup</b></article><article><span>ACCESS</span><b>Director</b></article>";
}
sidebar.classList.remove("open");window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-page],[data-open]").forEach(b=>b.addEventListener("click",()=>openPage(b.dataset.page||b.dataset.open)));
document.getElementById("sidebarToggle")?.addEventListener("click",()=>sidebar.classList.toggle("open"));
const date=document.getElementById("todayDate");if(date)date.textContent=new Intl.DateTimeFormat("en-NG",{weekday:"short",day:"numeric",month:"short",year:"numeric"}).format(new Date()).toUpperCase();
document.getElementById("moduleAction")?.addEventListener("click",()=>alert("This management action will be enabled when the backend is connected."));
})();