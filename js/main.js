(() => {
 const c=window.FALCON||{},$=s=>document.querySelector(s),toast=$("#toast");
 const java=c.javaPort?`${c.javaHost}:${c.javaPort}`:c.javaHost;
 $("#javaIp")?.replaceChildren(document.createTextNode(java));
 $("#bedrockIp")?.replaceChildren(document.createTextNode(c.bedrockHost||c.javaHost));
 $("#bedrockPort") && ($("#bedrockPort").textContent=c.bedrockPort||"Ask server host");
 $("#year") && ($("#year").textContent=new Date().getFullYear());
 function note(t){if(!toast)return;toast.textContent=t;toast.classList.add("show");clearTimeout(note.t);note.t=setTimeout(()=>toast.classList.remove("show"),2200)}
 async function copy(v){try{await navigator.clipboard.writeText(v);note("Server address copied!")}catch{note("Copy this address: "+v)}}
 document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",()=>copy(b.dataset.copy==="java"?java:b.dataset.copy==="bedrock"?(c.bedrockPort?`${c.bedrockHost}:${c.bedrockPort}`:c.bedrockHost):b.dataset.copy)));
 const toggle=$("#hamb"),nav=$("#nav");toggle?.addEventListener("click",()=>nav.classList.toggle("open"));nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
 async function status(){const s=$("#serverState"),p=$("#onlineCount");if(!s||!p)return;try{const u=encodeURIComponent(java),r=await fetch(c.statusApi+u,{cache:"no-store"});if(!r.ok)throw 0;const d=await r.json();s.textContent=d.online?"ONLINE":"OFFLINE";s.classList.toggle("is-offline",!d.online);p.textContent=d.online?`${d.players?.online??0} / ${c.maxPlayers}`:`0 / ${c.maxPlayers}`}catch{s.textContent="STATUS UNAVAILABLE";s.classList.add("is-offline");p.textContent=`-- / ${c.maxPlayers}`}}
 status();setInterval(status,60000);
})();
