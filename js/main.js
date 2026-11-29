(() => {
 const c=window.FALCON||{},$=s=>document.querySelector(s),toast=$("#toast");
 const java=c.javaPort?`${c.javaHost}:${c.javaPort}`:c.javaHost;
 if($("#javaIp"))$("#javaIp").textContent=java;
 if($("#bedrockIp"))$("#bedrockIp").textContent=c.bedrockHost||c.javaHost;
 if($("#bedrockPort"))$("#bedrockPort").textContent=c.bedrockPort||"Confirm with host";
 if($("#year"))$("#year").textContent=new Date().getFullYear();
 const notify=t=>{if(!toast)return;toast.textContent=t;toast.classList.add("show");clearTimeout(notify.t);notify.t=setTimeout(()=>toast.classList.remove("show"),2200)};
 async function copy(v){try{await navigator.clipboard.writeText(v);notify("Server address copied!")}catch{notify("Copy address: "+v)}}
 document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",()=>copy(b.dataset.copy==="bedrock"?(c.bedrockPort?`${c.bedrockHost}:${c.bedrockPort}`:c.bedrockHost):java)));
 const hamb=$("#hamb"),nav=$("#nav");hamb?.addEventListener("click",()=>nav.classList.toggle("open"));nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
 async function status(){const s=$("#serverState"),p=$("#onlineCount");if(!s||!p)return;try{const r=await fetch(c.statusApi+encodeURIComponent(java),{cache:"no-store"});if(!r.ok)throw Error();const d=await r.json();s.textContent=d.online?"ONLINE":"OFFLINE";p.textContent=d.online?`${d.players?.online??0} / ${c.maxPlayers}`:`0 / ${c.maxPlayers}`}catch{s.textContent="STATUS UNAVAILABLE";p.textContent=`-- / ${c.maxPlayers}`}}
 status();setInterval(status,60000);
})();
