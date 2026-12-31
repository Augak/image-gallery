const DB_NAME="kastine-image-gallery";const STORE="photos";const DB_VERSION=1;
const $=selector=>document.querySelector(selector);
const grid=$("#grid"),status=$("#status"),search=$("#search"),summary=$("#summary");
let db,editingId=null;
function openDatabase(){return new Promise((resolve,reject)=>{const request=indexedDB.open(DB_NAME,DB_VERSION);request.onupgradeneeded=()=>{const database=request.result;if(!database.objectStoreNames.contains(STORE)){const store=database.createObjectStore(STORE,{keyPath:"id",autoIncrement:true});store.createIndex("createdAt","createdAt")}};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
function transaction(mode,work){return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,mode);const store=tx.objectStore(STORE);let result;try{result=work(store)}catch(error){reject(error);return}tx.oncomplete=()=>resolve(result?.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error("Storage transaction aborted"))})}
const allPhotos=()=>transaction("readonly",store=>store.getAll());
const savePhoto=photo=>transaction("readwrite",store=>store.add(photo));
const updatePhoto=photo=>transaction("readwrite",store=>store.put(photo));
const deletePhoto=id=>transaction("readwrite",store=>store.delete(id));
function say(message){status.textContent=message}
function formatBytes(bytes){if(bytes<1024)return bytes+" B";if(bytes<1048576)return (bytes/1024).toFixed(1)+" KB";return (bytes/1048576).toFixed(1)+" MB"}
async function render(){
 const photos=await allPhotos();const q=search.value.trim().toLocaleLowerCase();const visible=photos.filter(p=>(p.name+" "+(p.caption||"")).toLocaleLowerCase().includes(q));
 summary.textContent=photos.length+" photo"+(photos.length===1?"":"s");
 if(!photos.length){grid.innerHTML='<div class="empty">Your library is empty. Add photos from this device to get started.</div>';return}
 if(!visible.length){grid.innerHTML='<div class="empty">No photos match that search.</div>';return}
 grid.replaceChildren();
 for(const photo of visible){
  const card=document.createElement("article");card.className="photo";const img=document.createElement("img");const url=URL.createObjectURL(photo.blob);img.src=url;img.alt=photo.caption||photo.name;img.onload=()=>URL.revokeObjectURL(url);img.onerror=()=>URL.revokeObjectURL(url);
  const info=document.createElement("div");info.className="photo-info";const name=document.createElement("p");name.className="filename";name.textContent=photo.name+" · "+formatBytes(photo.blob.size);
  const caption=document.createElement("p");caption.className="caption-text";caption.textContent=photo.caption||"No caption";
  const actions=document.createElement("div");actions.className="photo-actions";
  const edit=document.createElement("button");edit.className="small";edit.type="button";edit.textContent="Edit caption";edit.addEventListener("click",()=>openCaption(photo));
  const remove=document.createElement("button");remove.className="small delete";remove.type="button";remove.textContent="Delete";remove.addEventListener("click",async()=>{if(!confirm("Delete this photo from this browser?"))return;await deletePhoto(photo.id);say("Photo deleted.");render()});
  actions.append(edit,remove);info.append(name,caption,actions);card.append(img,info);grid.append(card);
 }
}
function openCaption(photo){editingId=photo.id;$("#caption").value=photo.caption||"";$("#caption-dialog").showModal();$("#caption").focus()}
$("#caption-form").addEventListener("submit",async event=>{if(event.submitter?.value!=="save")return;event.preventDefault();const photos=await allPhotos();const photo=photos.find(p=>p.id===editingId);if(!photo)return;photo.caption=$("#caption").value.trim();await updatePhoto(photo);$("#caption-dialog").close();say("Caption saved.");render()});
$("#files").addEventListener("change",async event=>{const result=await GalleryFileImport.saveImageFiles(event.target.files,file=>savePhoto({name:file.name,type:file.type,blob:file,caption:"",createdAt:Date.now()}));event.target.value="";if(result.failed){const remaining=result.total-result.added;say(result.added?result.added+" photo(s) saved; "+remaining+" could not be saved. Storage may be full. Export a backup and try fewer files.":"No photos were saved. Storage may be full or a file could not be saved. Export a backup and try fewer files.")}else say(result.added?result.added+" photo(s) saved on this device.":"No image files were added.");render()});
search.addEventListener("input",render);
$("#backup").addEventListener("click",async()=>{const photos=await allPhotos();if(!photos.length){say("There are no photos to back up.");return}const encoded=[];for(const p of photos){const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(p.blob)});encoded.push({name:p.name,type:p.type,caption:p.caption,createdAt:p.createdAt,data})}const blob=new Blob([JSON.stringify({format:"kastine-image-gallery-backup",version:1,photos:encoded})],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="image-gallery-backup.json";a.click();URL.revokeObjectURL(url);say("Backup exported. Keep the file somewhere safe.")});
$("#restore").addEventListener("change",async event=>{const file=event.target.files[0];event.target.value="";if(!file)return;try{const backup=JSON.parse(await file.text());if(backup.format!=="kastine-image-gallery-backup"||backup.version!==1||!Array.isArray(backup.photos))throw new Error("Unsupported backup format");let restored=0;for(const item of backup.photos){if(typeof item.name!=="string"||typeof item.data!=="string"||!item.data.startsWith("data:image/"))continue;const response=await fetch(item.data);const blob=await response.blob();if(!blob.type.startsWith("image/"))continue;await savePhoto({name:item.name,type:blob.type,blob,caption:typeof item.caption==="string"?item.caption.slice(0,240):"",createdAt:Number(item.createdAt)||Date.now()});restored++}say(restored+" photo(s) restored. Existing photos were kept.");render()}catch(error){say("Could not import backup: "+error.message)}});
(async()=>{try{if(!("indexedDB" in window))throw new Error("This browser does not support IndexedDB");db=await openDatabase();await render();say("Local library ready. Photos stay in this browser.")}catch(error){say("The local photo library could not be opened: "+error.message);grid.innerHTML='<div class="empty">Storage is unavailable in this browser. Try a current browser with site storage enabled.</div>'}})();
