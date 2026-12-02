(() => {
 const c=window.FALCON||{},$=s=>document.querySelector(s),toast=$("#toast");
 const java=`${c.javaHost}:${c.javaPort||25565}`;
 const bedrock=c.bedrockPort?`${c.bedrockHost}:${c.bedrockPort}`:c.bedrockHost;
 if($("#javaIp"))$("#javaIp").textContent=java;
 if($("#bedrockIp"))$("#bedrockIp").textContent=c.bedrockHost;
 if($("#bedrockPort"))$("#bedrockPort").textContent=c.bedrockPort||"Confirm UDP port with host";
 if($("#year"))$("#year").textContent=new Date().getFullYear();
 const notify=t=>{if(!toast)return;toast.textContent=t;toast.classList.add("show");clearTimeout(notify.t);notify.t=setTimeout(()=>toast.classList.remove("show"),2200)};
 async function copy(v){try{await navigator.clipboard.writeText(v);notify("Server address copied!")}catch{notify("Copy address: "+v)}}
 document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",()=>copy(b.dataset.copy==="bedrock"?(c.bedrockPort?`${c.bedrockHost}:${c.bedrockPort}`:c.bedrockHost):java)));
 const hamb=$("#hamb"),nav=$("#nav");hamb?.addEventListener("click",()=>nav.classList.toggle("open"));nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
 async function fetchStatus(url,host){
   const r=await fetch(url+encodeURIComponent(host),{cache:"no-store"});
   if(!r.ok)throw Error("status request failed");
   return r.json();
 }
 async function status(){
   const state=$("#serverState"),players=$("#onlineCount");
   if(!state&&!players)return;
   try{
     const d=await fetchStatus(c.javaStatusApi,java);
     const online=!!d.online;
     if(state)state.textContent=online?"ONLINE":"OFFLINE";
     if(players)players.textContent=online?`${d.players?.online??0} / ${c.maxPlayers}`:`0 / ${c.maxPlayers}`;
   }catch{
     if(state)state.textContent="STATUS UNAVAILABLE";
     if(players)players.textContent=`-- / ${c.maxPlayers}`;
   }
 }
 status();setInterval(status,60000);
})();