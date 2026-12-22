"use strict";
(()=>{
const data=window.MANUALS_DATA, $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const catById=new Map(data.categories.map(c=>[c.id,c])),byId=new Map(data.manuals.map(m=>[m.id,m]));
const state={category:"",query:"",role:"",manual:""};const systems=data.systems;
const paths={
 all:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
 file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6"/>',
 box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 15h2M14 15h2"/>',
 map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 4 5 14 0 18M12 3c-5 4-5 14 0 18"/>',
 game:'<path d="M8 7h8c2 0 3 2 4 5l1 3c1 4-2 5-4 3l-3-3h-4l-3 3c-2 2-5 1-4-3l1-3c1-3 2-5 4-5zM7 9v5M4.5 11.5h5M16 10h.01M18 13h.01"/>',
 spark:'<path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z"/>',
 settings:'<path d="M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z"/><circle cx="12" cy="12" r="3"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[name]||paths.file)+'</svg>';
const urlFor=id=>'?manual='+encodeURIComponent(id);
function categoryTitle(id){return catById.get(id)?.title||"คู่มือทั้งหมด"}
function role(m){return '<span class="meta-category">'+esc(categoryTitle(m.category))+'</span><span class="meta-role">· '+esc(m.role)+'</span>'}
function card(m){return '<article class="manual-card"><div class="manual-meta">'+role(m)+(m.status==="limited"?'<span class="limited">รอตรวจขั้นตอนภายใน</span>':'')+'</div><h3><a href="'+urlFor(m.id)+'" data-manual="'+esc(m.id)+'">'+esc(m.title)+'</a></h3><p>'+esc(m.summary)+'</p><div class="card-actions"><a class="read-link" data-manual="'+esc(m.id)+'" href="'+urlFor(m.id)+'">อ่านคู่มือ</a><a class="system-link" href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer">เข้าสู่ระบบ ↗</a></div></article>'}
function showCategories(){ $("categories").innerHTML=systems.map(c=>'<button type="button" class="category'+(state.category===c.id?' active':'')+'" data-cat="'+esc(c.id)+'" aria-pressed="'+String(state.category===c.id)+'"><span class="cat-icon">'+icon(c.id==='ai'?'spark':c.id==='assets'?'box':c.id==='games'?'game':c.id==='event'?'calendar':'file')+'</span><span class="cat-text">'+esc(c.title)+'</span></button>').join("");}
const normalize=s=>String(s||"").toLowerCase().normalize("NFKC").replace(/\s+/g," ").trim();
const hay=new Map(data.manuals.map(m=>[m.id,normalize([m.title,m.summary,m.role,categoryTitle(m.category),...m.sections.flatMap(s=>[s.title,...s.steps]),...m.problems].join(" "))]));
function renderList(){const q=normalize(state.query),sys=systems.find(x=>x.id===state.category);$("systemsHome").hidden=!sys&&!q;$("resultTitle").textContent=sys?sys.title:q?"ผลการค้นหา":"เลือกระบบงานด้านบน";if(!sys&&!q){$("resultCount").textContent="กดเลือกระบบเพื่อดูบริการและคู่มือ";$("manualList").innerHTML="";return}const list=data.manuals.filter(m=>(!sys||sys.manuals.includes(m.id))&&(!state.role||state.role===m.role)&&(!q||q.split(" ").every(word=>hay.get(m.id).includes(word))));$("resultCount").textContent=list.length+" รายการ";$("manualList").innerHTML=list.length?list.map(card).join(""):'<div class="empty">ไม่พบรายการ</div>';}
function navigate(id,push=true){
 id=({"festival-tracking":"activity-board","khomjiw-committee":"khomjiw"})[id]||id;if(id&&!byId.has(id)){id="";toast("ไม่พบคู่มือที่ระบุ");push=false}
 if(push)history.pushState({manual:id},"",id?urlFor(id):location.pathname);
 state.manual=id;
 if(!id){$("detail").hidden=true;$("home").hidden=false;document.title="คู่มือการใช้งานระบบ | สมาคมปึงเถ่ากงม่าขอนแก่น";showCategories();renderList();window.scrollTo(0,0);return}
 const m=byId.get(id);state.category=systems.find(x=>x.manuals.includes(id))?.id||"";
 $("home").hidden=true;$("detail").hidden=false;
 document.title=m.title+" | ศูนย์รวมคู่มือการใช้งานระบบ";
 const sections=m.sections.map((s,i)=>'<section class="manual-section" id="step-'+i+'"><h2>'+esc(s.title)+'</h2><ol class="steps">'+s.steps.map(t=>'<li><span>'+esc(t)+'</span></li>').join("")+'</ol></section>').join("");
 const overview='<div class="overview"><p class="overview-title">ขั้นตอนการใช้งาน</p><div class="flow">'+m.sections.map((s,i)=>(i?'<span class="arrow" aria-hidden="true">→</span>':'')+'<a href="#step-'+i+'" data-step="'+i+'">'+esc(s.title)+'</a>').join("")+'</div></div>';
 $("article").innerHTML='<header class="article-head"><div class="manual-meta">'+role(m)+'</div><h1 tabindex="-1">'+esc(m.title)+'</h1><p class="lede">'+esc(m.summary)+'</p><a class="main-open" href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer">เข้าสู่ระบบ ↗</a>'+(m.existing?'<a class="secondary-open" href="'+esc(m.existing)+'" target="_blank" rel="noopener noreferrer">ดูคู่มือเดิม</a>':'')+'<div class="article-date">คู่มือ v'+esc(data.version)+' · '+esc(data.updated)+'</div></header>'+(m.status==="limited"?'<div class="callout"><strong>คู่มือเบื้องต้น — รอยืนยันขั้นตอนภายใน</strong><p>แสดงเฉพาะวิธีเข้าถึงระบบและแนวทางที่ยืนยันได้ ไม่ถือเป็นขั้นตอนที่ผ่านการทดสอบจริง</p></div>':'')+overview+sections+'<section class="manual-section"><h2>ปัญหาที่พบบ่อยและวิธีแก้ไข</h2><ul class="problems">'+m.problems.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></section>'+(m.caution?'<aside class="callout"><strong>ข้อควรทราบ</strong><p>'+esc(m.caution)+'</p></aside>':'');
 const rel=m.related.map(id=>byId.get(id)).filter(Boolean);
 $("related").innerHTML=rel.length?'<h2 class="related-head">คู่มือที่เกี่ยวข้อง</h2><div class="related-grid">'+rel.map(card).join("")+'</div>':"";
 window.scrollTo(0,0);$("article").querySelector("h1").focus({preventScroll:true});
}
let timer;
function toast(msg){let t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(timer);timer=setTimeout(()=>t.classList.remove("show"),3500)}
async function copy(){const url=new URL(urlFor(state.manual),location.href).href;try{await navigator.clipboard.writeText(url);toast("คัดลอกลิงก์คู่มือแล้ว")}catch{const input=document.createElement("textarea");input.value=url;input.style.position="fixed";input.style.opacity="0";document.body.append(input);input.select();let ok=false;try{ok=document.execCommand("copy")}catch{}input.remove();if(ok)toast("คัดลอกลิงก์คู่มือแล้ว");else window.prompt("คัดลอกลิงก์คู่มือนี้",url)}}
document.addEventListener("click",e=>{
 const a=e.target.closest("[data-manual]");if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();navigate(a.dataset.manual);return}
 const c=e.target.closest("[data-cat]");if(c){state.category=c.dataset.cat;showCategories();renderList();$("resultTitle").scrollIntoView({block:"nearest"});return}
 const step=e.target.closest("[data-step]");if(step){e.preventDefault();document.getElementById("step-"+step.dataset.step)?.scrollIntoView({block:"start"})}
});
$("search").addEventListener("input",e=>{state.query=e.target.value;renderList()});
$("role").addEventListener("change",e=>{state.role=e.target.value;renderList()});
$("back").addEventListener("click",()=>navigate(""));function resetHome(){state.category="";state.query="";state.role="";$("search").value="";$("role").value="";navigate("")}$("homeButton").addEventListener("click",resetHome);$("systemsHome").addEventListener("click",resetHome);
$("share").addEventListener("click",copy);
$("print").addEventListener("click",()=>window.print());
window.addEventListener("popstate",()=>navigate(new URLSearchParams(location.search).get("manual")||"",false));
$("version").textContent="v"+data.version;$("totalCount").textContent=systems.length;$("updated").textContent="ปรับปรุง "+data.updated;
$("pendingList").innerHTML=data.pending.map(x=>'<li><strong>'+esc(x.title)+'</strong> — '+esc(x.note)+'</li>').join("");
showCategories();renderList();navigate(new URLSearchParams(location.search).get("manual")||"",false);
})();
