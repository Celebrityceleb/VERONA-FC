(() => {
"use strict";
const DB_NAME="verona_fc_gallery";
const STORE="photos";
const CATEGORIES=["Match Day","Training","Team Events","Behind the Scenes","Club Activities"];
let dbPromise=null,photos=[],currentIndex=0,activeFilter="All";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function openDB(){
 if(dbPromise)return dbPromise;
 dbPromise=new Promise((resolve,reject)=>{
  if(!("indexedDB" in window)){reject(new Error("This browser does not support local photo storage."));return;}
  const req=indexedDB.open(DB_NAME,1);
  req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains(STORE)){const s=d.createObjectStore(STORE,{keyPath:"id"});s.createIndex("createdAt","createdAt");}};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error("Gallery storage could not be opened."));
 });
 return dbPromise;
}
async function allPhotos(){const d=await openDB();return new Promise((resolve,reject)=>{const r=d.transaction(STORE,"readonly").objectStore(STORE).getAll();r.onsuccess=()=>resolve((r.result||[]).sort((a,b)=>b.createdAt-a.createdAt));r.onerror=()=>reject(r.error);});}
async function putPhoto(photo){const d=await openDB();return new Promise((resolve,reject)=>{const tx=d.transaction(STORE,"readwrite");tx.objectStore(STORE).put(photo);tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error||new Error("Photo could not be saved."));tx.onabort=()=>reject(tx.error||new Error("Photo save was cancelled."));});}
async function deletePhoto(id){const d=await openDB();return new Promise((resolve,reject)=>{const tx=d.transaction(STORE,"readwrite");tx.objectStore(STORE).delete(id);tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error);});}
function notify(message){const n=document.createElement("div");n.className="toast-note";n.textContent=message;document.body.appendChild(n);setTimeout(()=>n.remove(),3200);}
function managementPage(){
 return '<button class="module-back" data-go="dashboard">← BACK TO DASHBOARD</button><div class="welcome-heading"><div><p class="management-eyebrow">DIRECTOR’S OFFICE · CLUB MANAGEMENT</p><h1>Gallery Management</h1><p class="welcome-sub">Build and maintain the club’s official photo archive.</p></div></div><div class="module-toolbar"><div><h2>Photo archive</h2><p>Upload club moments, organise them and control what appears publicly.</p></div></div><section class="module-card gallery-upload-card"><div class="gallery-admin-heading"><div><span class="panel-kicker">ADD TO THE ARCHIVE</span><h3>Upload photographs</h3><p>Choose several photos at once. Each photo can have its own title, caption and category.</p></div><label class="gallery-upload-button">＋ SELECT PHOTOS<input id="galleryFiles" type="file" accept="image/jpeg,image/png,image/webp" multiple></label></div><div class="gallery-upload-hint">JPG, PNG or WebP · Up to 10 MB per photo · Original image files are stored separately from club records.</div><div id="galleryUploadQueue" class="gallery-upload-queue"></div></section><section class="module-card"><div class="module-toolbar"><div><h3>Published photographs <span id="galleryPhotoCount"></span></h3><p>These photographs are visible in the public website gallery on this device.</p></div><select id="galleryAdminFilter" class="gallery-filter"><option>All</option>'+CATEGORIES.map(c=>'<option>'+c+'</option>').join("")+'</select></div><div id="galleryAdminGrid" class="gallery-admin-grid"><div class="no-records">Loading photo archive…</div></div></section>';
}
function photoCard(p){
 const url=URL.createObjectURL(p.blob);
 return '<article class="gallery-admin-card" data-gallery-card="'+esc(p.id)+'"><img src="'+url+'" alt="'+esc(p.title||"Verona FC photograph")+'"><div class="gallery-admin-card-copy"><span class="gallery-category-tag">'+esc(p.category)+'</span><h4>'+esc(p.title||"Untitled photograph")+'</h4><p>'+esc(p.caption||"No caption added.")+'</p><div class="gallery-card-actions"><button class="mini-btn" data-gallery-edit="'+esc(p.id)+'">EDIT DETAILS</button><button class="mini-btn danger" data-gallery-delete="'+esc(p.id)+'">DELETE</button></div></div></article>';
}
function revokeAdminUrls(){document.querySelectorAll("#galleryAdminGrid img").forEach(img=>{if(img.src.startsWith("blob:"))URL.revokeObjectURL(img.src);});}
async function refreshAdmin(){
 const grid=document.getElementById("galleryAdminGrid");if(!grid)return;
 try{photos=await allPhotos();const filter=document.getElementById("galleryAdminFilter")?.value||"All";const shown=filter==="All"?photos:photos.filter(p=>p.category===filter);document.getElementById("galleryPhotoCount").textContent="· "+photos.length;
 revokeAdminUrls();grid.innerHTML=shown.length?shown.map(photoCard).join(""):'<div class="no-records gallery-no-photos"><b>No photographs in this category.</b>Upload club photos to start building the archive.</div>';
 }catch(e){grid.innerHTML='<div class="no-records">Gallery storage is unavailable: '+esc(e.message)+'</div>';}
}
function editForm(p){
 const old=document.getElementById("galleryEditPanel");old?.remove();
 const panel=document.createElement("section");panel.className="module-card gallery-edit-panel";panel.id="galleryEditPanel";
 panel.innerHTML='<h3>Edit photograph details</h3><form id="galleryEditForm" data-id="'+esc(p.id)+'"><div class="field"><label>PHOTO TITLE</label><input name="title" maxlength="90" required value="'+esc(p.title||"")+'"></div><div class="field"><label>CATEGORY</label><select name="category">'+CATEGORIES.map(c=>'<option '+(p.category===c?"selected":"")+'>'+c+'</option>').join("")+'</select></div><div class="field full"><label>CAPTION</label><textarea name="caption" maxlength="280" rows="3">'+esc(p.caption||"")+'</textarea></div><div class="form-actions"><button type="button" class="secondary-action" data-gallery-cancel-edit>CANCEL</button><button class="module-action" type="submit">SAVE DETAILS</button></div></form>';
 document.getElementById("galleryAdminGrid")?.before(panel);panel.scrollIntoView({behavior:"smooth",block:"center"});
}
async function uploadFiles(files){
 const queue=document.getElementById("galleryUploadQueue");if(!queue)return;
 const valid=[...files];if(!valid.length)return;
 queue.innerHTML='<p class="gallery-queue-status">Preparing '+valid.length+' photograph(s)…</p>';
 let saved=0,failed=[];
 for(let i=0;i<valid.length;i++){
  const file=valid[i];
  try{
   if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Unsupported format");
   if(file.size>10*1024*1024)throw new Error("File exceeds 10 MB");
   const blob=await compressImage(file);
   const record={id:"gallery_"+Date.now()+"_"+Math.random().toString(36).slice(2,8),title:file.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," "),caption:"",category:"Match Day",createdAt:Date.now()+i,blob};
   await putPhoto(record);saved++;
  }catch(e){failed.push(file.name+": "+e.message);}
 }
 queue.innerHTML='<p class="gallery-queue-status">'+saved+' photograph(s) added.'+(failed.length?' '+failed.length+' could not be uploaded.':'')+'</p>'+(failed.length?'<small>'+failed.map(esc).join("<br>")+'</small>':"");
 await refreshAdmin();await refreshPublic();
}
function compressImage(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onerror=()=>reject(new Error("Could not read file."));
  reader.onload=()=>{const img=new Image();img.onerror=()=>reject(new Error("Invalid image."));
   img.onload=()=>{const max=1800,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));const ctx=canvas.getContext("2d");if(!ctx){reject(new Error("Image processing is unavailable."));return;}ctx.drawImage(img,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Image compression failed.")),"image/jpeg",.84);};
   img.src=reader.result;
  };reader.readAsDataURL(file);
 });
}
function publicCard(p,index){
 const url=URL.createObjectURL(p.blob);
 return '<button class="gallery-public-card" type="button" data-gallery-open="'+index+'" aria-label="Open '+esc(p.title||"Verona FC photo")+'"><img src="'+url+'" alt="'+esc(p.title||"Verona FC photo")+'"><span class="gallery-public-overlay"><b>'+esc(p.title||"Verona FC")+'</b><small>'+esc(p.category)+'</small></span></button>';
}
function revokePublicUrls(){document.querySelectorAll("#galleryPublicGrid img").forEach(img=>{if(img.src.startsWith("blob:"))URL.revokeObjectURL(img.src);});}
async function refreshPublic(){
 const grid=document.getElementById("galleryPublicGrid");if(!grid)return;
 try{const list=await allPhotos();photos=list;revokePublicUrls();grid.innerHTML=list.length?list.map(publicCard).join(""):'<div class="gallery-empty gallery-grid-empty"><span>VFC</span><strong>OUR PHOTOS WILL APPEAR HERE.</strong><p>Club photographs will be added from the management area.</p></div>';}
 catch(e){grid.innerHTML='<div class="gallery-empty gallery-grid-empty"><span>VFC</span><strong>PHOTO ARCHIVE UNAVAILABLE.</strong><p>'+esc(e.message)+'</p></div>';}
}
function ensureViewer(){
 let v=document.getElementById("galleryLightbox");if(v)return v;
 v=document.createElement("div");v.id="galleryLightbox";v.className="gallery-lightbox";v.hidden=true;
 v.innerHTML='<button class="gallery-lightbox-close" type="button" data-gallery-close aria-label="Close viewer">×</button><button class="gallery-lightbox-arrow prev" type="button" data-gallery-prev aria-label="Previous photo">‹</button><figure><img id="galleryLightboxImage" alt=""><figcaption><strong id="galleryLightboxTitle"></strong><span id="galleryLightboxCaption"></span><small id="galleryLightboxCounter"></small></figcaption></figure><button class="gallery-lightbox-arrow next" type="button" data-gallery-next aria-label="Next photo">›</button>';
 document.body.appendChild(v);return v;
}
function showViewer(index){
 if(!photos.length)return;currentIndex=(index+photos.length)%photos.length;const v=ensureViewer(),p=photos[currentIndex],img=document.getElementById("galleryLightboxImage");
 if(img.dataset.objectUrl)URL.revokeObjectURL(img.dataset.objectUrl);
 const url=URL.createObjectURL(p.blob);img.src=url;img.dataset.objectUrl=url;img.alt=p.title||"Verona FC photograph";
 document.getElementById("galleryLightboxTitle").textContent=p.title||"Verona FC";document.getElementById("galleryLightboxCaption").textContent=p.caption||p.category;document.getElementById("galleryLightboxCounter").textContent=(currentIndex+1)+" / "+photos.length;
 v.hidden=false;document.body.classList.add("gallery-viewer-open");
}
function closeViewer(){const v=document.getElementById("galleryLightbox");if(v)v.hidden=true;document.body.classList.remove("gallery-viewer-open");const img=document.getElementById("galleryLightboxImage");if(img?.dataset.objectUrl){URL.revokeObjectURL(img.dataset.objectUrl);img.removeAttribute("src");delete img.dataset.objectUrl;}}
function moveViewer(step){showViewer(currentIndex+step);}
document.addEventListener("change",async e=>{
 if(e.target.id==="galleryFiles"){await uploadFiles(e.target.files);e.target.value="";}
 if(e.target.id==="galleryAdminFilter")refreshAdmin();
});
document.addEventListener("submit",async e=>{
 if(e.target.id!=="galleryEditForm")return;e.preventDefault();
 const p=photos.find(x=>x.id===e.target.dataset.id);if(!p)return;
 const data=new FormData(e.target);p.title=String(data.get("title")||"").trim();p.category=String(data.get("category")||"Match Day");p.caption=String(data.get("caption")||"").trim();
 try{await putPhoto(p);document.getElementById("galleryEditPanel")?.remove();await refreshAdmin();await refreshPublic();notify("Photo details updated.");}catch(err){alert("Could not update photo: "+err.message);}
});
document.addEventListener("click",async e=>{
 const edit=e.target.closest("[data-gallery-edit]");if(edit){const p=photos.find(x=>x.id===edit.dataset.galleryEdit);if(p)editForm(p);return;}
 const del=e.target.closest("[data-gallery-delete]");if(del){const p=photos.find(x=>x.id===del.dataset.galleryDelete);if(!p)return;if(!confirm('Delete "'+(p.title||"this photograph")+'" from the club gallery?'))return;try{await deletePhoto(p.id);await refreshAdmin();await refreshPublic();notify("Photograph deleted.");}catch(err){alert("Could not delete photo: "+err.message);}return;}
 if(e.target.closest("[data-gallery-cancel-edit]")){document.getElementById("galleryEditPanel")?.remove();return;}
 const open=e.target.closest("[data-gallery-open]");if(open){await refreshPublic();showViewer(Number(open.dataset.galleryOpen));return;}
 if(e.target.closest("[data-gallery-prev]")){moveViewer(-1);return;}
 if(e.target.closest("[data-gallery-next]")){moveViewer(1);return;}
 if(e.target.closest("[data-gallery-close]")||e.target.classList.contains("gallery-lightbox")){closeViewer();return;}
});
document.addEventListener("keydown",e=>{if(document.getElementById("galleryLightbox")?.hidden===false){if(e.key==="Escape")closeViewer();if(e.key==="ArrowLeft")moveViewer(-1);if(e.key==="ArrowRight")moveViewer(1);}});
window.VeronaGallery={managementPage,refreshAdmin,refreshPublic};
document.addEventListener("DOMContentLoaded",()=>{if(document.getElementById("galleryPublicGrid"))refreshPublic();});
})();