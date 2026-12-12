(() => {
  "use strict";
  const API = "https://script.google.com/macros/s/AKfycbydAHeCDMBkJkK04fhzKvxXYA22hVQrev7HvYLNLZMT8X_WO7uTkSwurt1I-SujVR1U/exec";
  const $ = s => document.querySelector(s);
  const state = { token: sessionStorage.getItem("falconAdminToken") || "", data: {}, tab: "players" };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function api(payload) {
    const res = await fetch(API, { method:"POST", body:JSON.stringify(payload) });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Request failed");
    return data;
  }
  function message(id, text, bad=false) { const el=$(id); if(el){el.textContent=text;el.style.color=bad?"#ff927d":"#52d49a";} }
  function showApp() { $("#loginPanel").classList.add("hidden");$("#dashboard").classList.remove("hidden");$("#logoutBtn").classList.remove("hidden"); }
  function showLogin() { $("#loginPanel").classList.remove("hidden");$("#dashboard").classList.add("hidden");$("#logoutBtn").classList.add("hidden"); }
  async function login(e) {
    e.preventDefault(); message("#loginMsg","Signing in…");
    try {
      const d=await api({action:"login",username:$("#username").value.trim(),password:$("#password").value});
      state.token=d.token;sessionStorage.setItem("falconAdminToken",state.token);$("#password").value="";
      showApp();await load();
    } catch(err) { message("#loginMsg",err.message,true); }
  }
  async function load() {
    message("#globalMsg","Loading dashboard…");
    try { state.data=await api({action:"dashboard",token:state.token}); render();message("#globalMsg","Dashboard updated."); }
    catch(err) { message("#globalMsg",err.message,true); if(/login|required|session/i.test(err.message)) logout(false); }
  }
  const cols = {
    players:["PlayerID","Username","UUID","Kills","Deaths","Hearts","Status"],
    orders:["OrderID","Player","Item","Amount","PaymentStatus","OrderStatus","Date"],
    news:["NewsID","Title","Description","Date","Published"],
    events:["EventID","Title","Description","Date","Status"],
    feedback:["FeedbackID","Username","Message","Date","Status"],
    logs:["LogID","Admin","Action","Date"]
  };
  function render() {
    const d=state.data;
    $("#playersCount").textContent=(d.players||[]).length;$("#ordersCount").textContent=(d.orders||[]).length;
    $("#newsCount").textContent=(d.news||[]).length;$("#feedbackCount").textContent=(d.feedback||[]).length;
    const key=state.tab, title=key==="logs"?"Admin Logs":key[0].toUpperCase()+key.slice(1);
    $("#tableTitle").textContent=title;
    $("#contentForms").classList.toggle("hidden",!["news","events"].includes(key));
    const rows=key==="logs"?(d.adminLogs||[]):(d[key]||[]);
    const headers=cols[key];
    if(!rows.length){$("#tableArea").innerHTML='<div class="empty">No records yet. Data will appear here when available.</div>';return;}
    let html="<table><thead><tr>"+headers.map(h=>`<th>${esc(h)}</th>`).join("")+(["players","orders","feedback"].includes(key)?"<th>ACTION</th>":"")+"</tr></thead><tbody>";
    rows.forEach(r=>{
      html+="<tr>"+headers.map(h=>`<td>${esc(r[h])}</td>`).join("");
      if(key==="players") html+=`<td><button class="btn" data-edit-player="${esc(r.PlayerID)}">EDIT STATS</button></td>`;
      if(key==="orders") html+=`<td><select data-order="${esc(r.OrderID)}"><option ${r.OrderStatus==="Pending"?"selected":""}>Pending</option><option ${r.OrderStatus==="Processing"?"selected":""}>Processing</option><option ${r.OrderStatus==="Completed"?"selected":""}>Completed</option><option ${r.OrderStatus==="Cancelled"?"selected":""}>Cancelled</option></select></td>`;
      if(key==="feedback") html+=`<td><select data-feedback="${esc(r.FeedbackID)}"><option ${r.Status==="New"?"selected":""}>New</option><option ${r.Status==="Reviewed"?"selected":""}>Reviewed</option><option ${r.Status==="Resolved"?"selected":""}>Resolved</option></select></td>`;
      html+="</tr>";
    });
    $("#tableArea").innerHTML=html+"</tbody></table>";
    $("#tableArea").querySelectorAll("[data-order]").forEach(el=>el.addEventListener("change",()=>update({action:"updateOrder",orderId:el.dataset.order,status:el.value})));
    $("#tableArea").querySelectorAll("[data-feedback]").forEach(el=>el.addEventListener("change",()=>update({action:"updateFeedback",feedbackId:el.dataset.feedback,status:el.value})));
    $("#tableArea").querySelectorAll("[data-edit-player]").forEach(el=>el.addEventListener("click",()=>editPlayer(el.dataset.editPlayer)));
  }
  async function update(payload) { try{await api({...payload,token:state.token});message("#globalMsg","Saved successfully.");await load();}catch(e){message("#globalMsg",e.message,true);} }
  function editPlayer(id) {
    const p=(state.data.players||[]).find(x=>String(x.PlayerID)===String(id));if(!p)return;
    const kills=prompt("Kills",p.Kills??0);if(kills===null)return;
    const deaths=prompt("Deaths",p.Deaths??0);if(deaths===null)return;
    const hearts=prompt("Hearts",p.Hearts??10);if(hearts===null)return;
    const status=prompt("Status (Active / Banned)",p.Status||"Active");if(status===null)return;
    update({action:"updatePlayer",playerId:id,Kills:kills,Deaths:deaths,Hearts:hearts,Status:status});
  }
  function logout(show=true) { state.token="";sessionStorage.removeItem("falconAdminToken");showLogin();if(show)message("#loginMsg","Logged out."); }
  $("#loginForm").addEventListener("submit",login);
  $("#logoutBtn").addEventListener("click",()=>logout());
  $("#refreshBtn").addEventListener("click",load);
  $("#tabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;state.tab=b.dataset.tab;$("#tabs").querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));render();});
  $("#newsForm").addEventListener("submit",async e=>{e.preventDefault();try{await api({action:"addNews",token:state.token,title:$("#newsTitle").value,description:$("#newsDescription").value,published:$("#newsPublished").checked});e.target.reset();message("#newsMsg","News added.");await load();}catch(err){message("#newsMsg",err.message,true);}});
  $("#eventForm").addEventListener("submit",async e=>{e.preventDefault();try{await api({action:"addEvent",token:state.token,title:$("#eventTitle").value,description:$("#eventDescription").value,date:$("#eventDate").value,status:$("#eventStatus").value});e.target.reset();message("#eventMsg","Event added.");await load();}catch(err){message("#eventMsg",err.message,true);}});
  if(state.token){showApp();load();}else showLogin();
})();
