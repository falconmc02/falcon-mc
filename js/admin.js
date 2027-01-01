(() => {
  "use strict";

  const db = window.supabaseClient;
  const $ = selector => document.querySelector(selector);

  const state = {
    user: null,
    data: {},
    tab: "dashboard"
  };

  const columns = {
    players: ["username", "minecraft_username", "minecraft_uuid", "kills", "deaths", "hearts", "status"],
    orders: ["id", "player", "item", "amount", "payment_status", "order_status", "created_at"],
    news: ["id", "title", "description", "published", "created_at"],
    events: ["id", "title", "description", "event_date", "status"],
    feedback: ["id", "username", "message", "status", "created_at"],
    logs: ["id", "admin_email", "action", "created_at"]
  };

  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  }[c]));

  function message(selector, text, bad = false) {
    const el = $(selector);
    if (!el) return;
    el.textContent = text;
    el.style.color = bad ? "#ff7777" : "#36cf8b";
  }

  function showLogin() {
    $("#loginPanel").classList.remove("hidden");
    $("#dashboard").classList.add("hidden");
  }

  function showApp() {
    $("#loginPanel").classList.add("hidden");
    $("#dashboard").classList.remove("hidden");
  }

  function friendlyError(error) {
    return error?.message || String(error || "Something went wrong.");
  }

  async function verifyAdmin(user) {
    const { data, error } = await db
      .from("admin_users")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;
    if (!data || data.role !== "admin") {
      throw new Error("This account is not an authorized Falcon MC admin.");
    }
  }

  async function logAction(action) {
    if (!state.user) return;

    const { error } = await db.from("admin_logs").insert({
      admin_email: state.user.email || "",
      action
    });

    if (error) console.error("Admin log error:", error.message);
  }

  async function login(e) {
    e.preventDefault();
    message("#loginMsg", "Signing in...");

    try {
      const { data, error } = await db.auth.signInWithPassword({
        email: $("#username").value.trim(),
        password: $("#password").value
      });

      if (error) throw error;

      await verifyAdmin(data.user);
      state.user = data.user;
      $("#password").value = "";

      showApp();
      await logAction("Admin signed in");
      await load();

    } catch (error) {
      await db.auth.signOut();
      state.user = null;
      showLogin();
      message("#loginMsg", friendlyError(error), true);
    }
  }

  async function logout() {
    await logAction("Admin signed out");
    await db.auth.signOut();
    state.user = null;
    state.data = {};
    showLogin();
    message("#loginMsg", "Logged out.");
  }

  async function fetchTable(table) {
    const { data, error } = await db
      .from(table)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async function load() {
    message("#globalMsg", "Loading dashboard...");

    try {
      const [
        players, orders, news, events,
        feedback, logs, banners
      ] = await Promise.all([
        fetchTable("player_profiles"),
        fetchTable("orders"),
        fetchTable("news"),
        fetchTable("events"),
        fetchTable("feedback"),
        fetchTable("admin_logs"),
        fetchTable("banners")
      ]);

      state.data = {
        players, orders, news, events, feedback,
        adminLogs: logs, banners
      };

      render();
      message("#globalMsg", "Dashboard updated successfully.");

    } catch (error) {
      message("#globalMsg", friendlyError(error), true);
    }
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (isNaN(date.getTime())) return String(value);

    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short"
    }).format(date);
  }

  function render() {
    const d = state.data;

    $("#playersCount").textContent = d.players?.length ?? 0;
    $("#ordersCount").textContent = d.orders?.length ?? 0;
    $("#newsCount").textContent =
      (d.news || []).filter(x => x.published).length;
    $("#feedbackCount").textContent = d.feedback?.length ?? 0;

    $("#overview").classList.toggle(
      "hidden", state.tab !== "dashboard"
    );

    $("#contentForms").classList.toggle(
      "hidden", !["news", "events"].includes(state.tab)
    );

    $("#newsPanel").classList.toggle(
      "hidden", state.tab !== "news"
    );

    $("#eventPanel").classList.toggle(
      "hidden", state.tab !== "events"
    );

    $("#bannerForms").classList.toggle(
      "hidden", state.tab !== "banners"
    );

    const titles = {
      dashboard: "Dashboard",
      players: "Players",
      orders: "Orders",
      news: "News",
      events: "Events",
      feedback: "Feedback",
      logs: "Admin Logs",
      banners: "Scheduled Banners"
    };

    $("#tableTitle").textContent = titles[state.tab] || "Dashboard";

    if (state.tab === "dashboard") {
      $("#tableArea").innerHTML =
        '<div class="empty">Select a section from the sidebar to manage records.</div>';
      return;
    }

    if (state.tab === "banners") {
      renderBanners();
      return;
    }

    renderTable();
  }

  function renderTable() {
    const key = state.tab;
    const rows = key === "logs"
      ? state.data.adminLogs
      : state.data[key];

    const headers = columns[key];

    if (!rows || !rows.length) {
      $("#tableArea").innerHTML =
        '<div class="empty">No records available yet.</div>';
      return;
    }

    let html = "<table><thead><tr>";

    headers.forEach(h => {
      html += `<th>${esc(h.replaceAll("_", " "))}</th>`;
    });

    if (["players", "orders", "feedback"].includes(key)) {
      html += "<th>ACTION</th>";
    }

    html += "</tr></thead><tbody>";

    rows.forEach(row => {
      html += "<tr>";

      headers.forEach(h => {
        let value = row[h];

        if (h === "created_at" || h === "event_date") {
          value = formatDate(value);
        }

        if (typeof value === "boolean") {
          value = value ? "Yes" : "No";
        }

        html += `<td>${esc(value)}</td>`;
      });

      if (key === "players") {
        html += `<td><button class="btn small" data-edit-player="${esc(row.id)}">EDIT STATS</button></td>`;
      }

      if (key === "orders") {
        html += `<td><select data-order="${esc(row.id)}">
          ${["Pending", "Processing", "Completed", "Cancelled"].map(x =>
            `<option ${row.order_status === x ? "selected" : ""}>${x}</option>`
          ).join("")}
        </select></td>`;
      }

      if (key === "feedback") {
        html += `<td><select data-feedback="${esc(row.id)}">
          ${["New", "Reviewed", "Resolved"].map(x =>
            `<option ${row.status === x ? "selected" : ""}>${x}</option>`
          ).join("")}
        </select></td>`;
      }

      html += "</tr>";
    });

    $("#tableArea").innerHTML = html + "</tbody></table>";

    $("#tableArea").querySelectorAll("[data-edit-player]").forEach(el => {
      el.addEventListener("click", () => editPlayer(el.dataset.editPlayer));
    });

    $("#tableArea").querySelectorAll("[data-order]").forEach(el => {
      el.addEventListener("change", () => updateOrder(el.dataset.order, el.value));
    });

    $("#tableArea").querySelectorAll("[data-feedback]").forEach(el => {
      el.addEventListener("change", () => updateFeedback(el.dataset.feedback, el.value));
    });
  }

  async function editPlayer(id) {
    const player = state.data.players.find(x => String(x.id) === String(id));
    if (!player) return;

    const kills = prompt("Kills", player.kills);
    if (kills === null) return;

    const deaths = prompt("Deaths", player.deaths);
    if (deaths === null) return;

    const hearts = prompt("Hearts", player.hearts);
    if (hearts === null) return;

    const status = prompt("Status", player.status);
    if (status === null) return;

    if ([kills, deaths, hearts].some(x =>
      !/^\d+$/.test(String(x)) || Number(x) > 1000000
    )) {
      message("#globalMsg", "Stats must be valid non-negative numbers.", true);
      return;
    }

    try {
      const { error } = await db.from("player_profiles")
        .update({
          kills: Number(kills),
          deaths: Number(deaths),
          hearts: Number(hearts),
          status: status.trim()
        }).eq("id", id);

      if (error) throw error;

      await logAction(`Updated player stats: ${player.username}`);
      await load();

    } catch (error) {
      message("#globalMsg", friendlyError(error), true);
    }
  }

  async function updateOrder(id, status) {
    try {
      const { error } = await db.from("orders")
        .update({ order_status: status }).eq("id", id);

      if (error) throw error;
      await logAction(`Updated order ${id}: ${status}`);
      await load();

    } catch (error) {
      message("#globalMsg", friendlyError(error), true);
    }
  }

  async function updateFeedback(id, status) {
    try {
      const { error } = await db.from("feedback")
        .update({ status }).eq("id", id);

      if (error) throw error;
      await logAction(`Updated feedback ${id}: ${status}`);
      await load();

    } catch (error) {
      message("#globalMsg", friendlyError(error), true);
    }
  }

  async function saveNews(e) {
    e.preventDefault();

    try {
      const { error } = await db.from("news").insert({
        title: $("#newsTitle").value.trim(),
        description: $("#newsDescription").value.trim(),
        published: $("#newsPublished").checked
      });

      if (error) throw error;

      e.target.reset();
      await logAction("Created news article");
      message("#newsMsg", "News created successfully.");
      await load();

    } catch (error) {
      message("#newsMsg", friendlyError(error), true);
    }
  }

  async function saveEvent(e) {
    e.preventDefault();

    try {
      const { error } = await db.from("events").insert({
        title: $("#eventTitle").value.trim(),
        description: $("#eventDescription").value.trim(),
        event_date: new Date($("#eventDate").value).toISOString(),
        status: $("#eventStatus").value
      });

      if (error) throw error;

      e.target.reset();
      await logAction("Created event");
      message("#eventMsg", "Event created successfully.");
      await load();

    } catch (error) {
      message("#eventMsg", friendlyError(error), true);
    }
  }

  function toISTInput(value) {
    if (!value) return "";

    const date = new Date(value);
    if (isNaN(date.getTime())) return "";

    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(date);

    const p = {};
    parts.forEach(x => p[x.type] = x.value);

    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  }

  function istToISO(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
    if (!match) throw new Error("Invalid banner date.");

    const [, y, m, d, h, min] = match;

    return new Date(Date.UTC(
      Number(y), Number(m) - 1, Number(d),
      Number(h) - 5, Number(min) - 30
    )).toISOString();
  }

  function isEnabled(value) {
    return value === true || String(value).toLowerCase() === "true";
  }

  function renderBanners() {
    const rows = state.data.banners || [];

    if (!rows.length) {
      $("#tableArea").innerHTML =
        '<div class="empty">No scheduled banners yet. Create one below.</div>';
      return;
    }

    let html = `<table><thead><tr>
      <th>TITLE</th><th>START (IST)</th><th>END (IST)</th>
      <th>PRIORITY</th><th>STATUS</th><th>ACTIONS</th>
    </tr></thead><tbody>`;

    rows.forEach(b => {
      html += `<tr>
        <td>${esc(b.title)}</td>
        <td>${esc(formatDate(b.start_at))}</td>
        <td>${esc(formatDate(b.end_at))}</td>
        <td>${esc(b.priority)}</td>
        <td><span class="pill">${isEnabled(b.enabled) ? "Enabled" : "Disabled"}</span></td>
        <td><div class="form-actions">
          <button class="btn small" data-banner-edit="${esc(b.id)}">EDIT</button>
          <button class="btn small" data-banner-toggle="${esc(b.id)}">${isEnabled(b.enabled) ? "DISABLE" : "ENABLE"}</button>
          <button class="btn small danger" data-banner-delete="${esc(b.id)}">DELETE</button>
        </div></td>
      </tr>`;
    });

    $("#tableArea").innerHTML = html + "</tbody></table>";

    $("#tableArea").querySelectorAll("[data-banner-edit]").forEach(el => {
      el.addEventListener("click", () => editBanner(el.dataset.bannerEdit));
    });

    $("#tableArea").querySelectorAll("[data-banner-toggle]").forEach(el => {
      el.addEventListener("click", () => toggleBanner(el.dataset.bannerToggle));
    });

    $("#tableArea").querySelectorAll("[data-banner-delete]").forEach(el => {
      el.addEventListener("click", () => deleteBanner(el.dataset.bannerDelete));
    });
  }

  function resetBannerForm() {
    $("#bannerForm").reset();
    $("#bannerId").value = "";
    $("#bannerPriority").value = "0";
    $("#bannerEnabled").checked = true;
    $("#bannerFormTitle").textContent = "Create Scheduled Banner";
    $("#bannerSubmitBtn").textContent = "SAVE BANNER";
    $("#bannerCancelBtn").classList.add("hidden");
    $("#bannerImagePreview").style.display = "none";
    $("#bannerImagePreview").removeAttribute("src");
    message("#bannerMsg", "");
  }

  function editBanner(id) {
    const b = state.data.banners.find(x => String(x.id) === String(id));
    if (!b) return;

    $("#bannerId").value = b.id;
    $("#bannerTitle").value = b.title || "";
    $("#bannerDescription").value = b.description || "";
    $("#bannerImageURL").value = b.image_url || "";
    $("#bannerButton1Text").value = b.button1_text || "";
    $("#bannerButton1URL").value = b.button1_url || "";
    $("#bannerButton2Text").value = b.button2_text || "";
    $("#bannerButton2URL").value = b.button2_url || "";
    $("#bannerStartAt").value = toISTInput(b.start_at);
    $("#bannerEndAt").value = toISTInput(b.end_at);
    $("#bannerPriority").value = b.priority ?? 0;
    $("#bannerEnabled").checked = isEnabled(b.enabled);

    $("#bannerFormTitle").textContent = "Edit Scheduled Banner";
    $("#bannerSubmitBtn").textContent = "UPDATE BANNER";
    $("#bannerCancelBtn").classList.remove("hidden");

    updateBannerPreview();
    $("#bannerForms").scrollIntoView({ behavior: "smooth" });
  }

  function updateBannerPreview() {
    const url = $("#bannerImageURL").value.trim();
    const img = $("#bannerImagePreview");

    img.style.display = "none";
    img.removeAttribute("src");

    if (!/^https:\/\//i.test(url)) return;

    img.onload = () => img.style.display = "block";
    img.onerror = () => img.style.display = "none";
    img.src = url;
  }

  async function saveBanner(e) {
    e.preventDefault();

    const id = $("#bannerId").value;

    try {
      const start = istToISO($("#bannerStartAt").value);
      const end = istToISO($("#bannerEndAt").value);

      if (new Date(end) <= new Date(start)) {
        throw new Error("End time must be after start time.");
      }

      const imageURL = $("#bannerImageURL").value.trim();

      if (!/^https:\/\//i.test(imageURL)) {
        throw new Error("Image URL must use HTTPS.");
      }

      const payload = {
        title: $("#bannerTitle").value.trim(),
        description: $("#bannerDescription").value.trim(),
        image_url: imageURL,
        button1_text: $("#bannerButton1Text").value.trim(),
        button1_url: $("#bannerButton1URL").value.trim(),
        button2_text: $("#bannerButton2Text").value.trim(),
        button2_url: $("#bannerButton2URL").value.trim(),
        start_at: start,
        end_at: end,
        priority: Number($("#bannerPriority").value),
        enabled: $("#bannerEnabled").checked
      };

      if (!payload.title || !Number.isInteger(payload.priority) || payload.priority < 0) {
        throw new Error("Please enter a valid title and priority.");
      }

      $("#bannerSubmitBtn").disabled = true;
      message("#bannerMsg", "Saving banner...");

      const result = id
        ? await db.from("banners").update(payload).eq("id", id)
        : await db.from("banners").insert(payload);

      if (result.error) throw result.error;

      resetBannerForm();
      await logAction(id ? "Updated banner" : "Created banner");
      await load();
      message("#bannerMsg", "Banner saved successfully.");

    } catch (error) {
      message("#bannerMsg", friendlyError(error), true);
    } finally {
      $("#bannerSubmitBtn").disabled = false;
    }
  }

  async function toggleBanner(id) {
    const b = state.data.banners.find(x => String(x.id) === String(id));
    if (!b) return;

    try {
      const { error } = await db.from("banners")
        .update({ enabled: !isEnabled(b.enabled) })
        .eq("id", id);

      if (error) throw error;

      await logAction(`Changed banner status: ${b.title}`);
      await load();

    } catch (error) {
      message("#globalMsg", friendlyError(error), true);
    }
  }

  async function deleteBanner(id) {
    const b = state.data.banners.find(x => String(x.id) === String(id));
    if (!b) return;

    if (!confirm(`Delete banner "${b.title}"?`)) return;

    try {
      const { error } = await db.from("banners").delete().eq("id", id);
      if (error) throw error;

      await logAction(`Deleted banner: ${b.title}`);
      resetBannerForm();
      await load();

    } catch (error) {
      message("#globalMsg", friendlyError(error), true);
    }
  }

  function switchTab(button) {
    const nextTab = button.dataset.tab;

    const validTabs = [
      "dashboard", "players", "orders", "news",
      "events", "banners", "feedback", "logs"
    ];

    if (!validTabs.includes(nextTab)) return;

    state.tab = nextTab;

    $("#tabs").querySelectorAll("[data-tab]").forEach(el => {
      el.classList.toggle("active", el === button);
    });

    render();

    if (nextTab === "banners") {
      $("#bannerForms").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  async function initialize() {
    if (!db) {
      showLogin();
      message("#loginMsg", "Supabase client not found. Check js/supabase.js.", true);
      return;
    }

    $("#loginForm").addEventListener("submit", login);
    $("#logoutBtn").addEventListener("click", logout);
    $("#refreshBtn").addEventListener("click", load);
    $("#newsForm").addEventListener("submit", saveNews);
    $("#eventForm").addEventListener("submit", saveEvent);
    $("#bannerForm").addEventListener("submit", saveBanner);
    $("#bannerCancelBtn").addEventListener("click", resetBannerForm);
    $("#bannerResetBtn").addEventListener("click", resetBannerForm);
    $("#bannerImageURL").addEventListener("input", updateBannerPreview);

    $("#tabs").addEventListener("click", e => {
      const button = e.target.closest("[data-tab]");
      if (!button) return;
      switchTab(button);
    });

    const { data, error } = await db.auth.getSession();
    if (error) {
      showLogin();
      message("#loginMsg", friendlyError(error), true);
      return;
    }

    if (!data.session) {
      showLogin();
      return;
    }

    try {
      await verifyAdmin(data.session.user);
      state.user = data.session.user;
      showApp();
      await load();
    } catch (error) {
      await db.auth.signOut();
      showLogin();
      message("#loginMsg", friendlyError(error), true);
    }

    db.auth.onAuthStateChange(event => {
      if (event === "SIGNED_OUT") {
        state.user = null;
        showLogin();
      }
    });
  }

  initialize();
})();
