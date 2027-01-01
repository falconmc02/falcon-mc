(() => {
  "use strict";

  const API = "https://script.google.com/macros/s/AKfycbxS8TD3Eu7Xm2WgGN3lnOiK4pLtnXL_QT-U9W5ZVYNRwZUCljkZiMbBBwSUSDSzGFc9/exec";

  const $ = s => document.querySelector(s);

  const state = {
    token: sessionStorage.getItem("falconAdminToken") || "",
    data: {},
    tab: "players"
  };

  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

  // =====================================
  // API
  // =====================================

  async function api(payload) {
    const res = await fetch(API, {
      method: "POST",
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.error || "Request failed");
    }

    return data;
  }


  function message(id, text, bad = false) {
    const el = $(id);

    if (el) {
      el.textContent = text;
      el.style.color = bad ? "#ff927d" : "#52d49a";
    }
  }


  function showApp() {
    $("#loginPanel").classList.add("hidden");
    $("#dashboard").classList.remove("hidden");
    $("#logoutBtn").classList.remove("hidden");
  }


  function showLogin() {
    $("#loginPanel").classList.remove("hidden");
    $("#dashboard").classList.add("hidden");
    $("#logoutBtn").classList.add("hidden");
  }


  // =====================================
  // LOGIN
  // =====================================

  async function login(e) {
    e.preventDefault();

    message("#loginMsg", "Signing in…");

    try {
      const d = await api({
        action: "login",
        username: $("#username").value.trim(),
        password: $("#password").value
      });

      state.token = d.token;

      sessionStorage.setItem(
        "falconAdminToken",
        state.token
      );

      $("#password").value = "";

      showApp();
      await load();

    } catch (err) {
      message("#loginMsg", err.message, true);
    }
  }


  // =====================================
  // DASHBOARD LOAD
  // =====================================

  async function load() {
    message("#globalMsg", "Loading dashboard…");

    try {
      state.data = await api({
        action: "dashboard",
        token: state.token
      });

      render();

      message("#globalMsg", "Dashboard updated.");

    } catch (err) {
      message("#globalMsg", err.message, true);

      if (/login|required|session/i.test(err.message)) {
        logout(false);
      }
    }
  }


  // =====================================
  // TABLE COLUMNS
  // =====================================

  const cols = {
    players: [
      "PlayerID",
      "Username",
      "UUID",
      "Kills",
      "Deaths",
      "Hearts",
      "Status"
    ],

    orders: [
      "OrderID",
      "Player",
      "Item",
      "Amount",
      "PaymentStatus",
      "OrderStatus",
      "Date"
    ],

    news: [
      "NewsID",
      "Title",
      "Description",
      "Date",
      "Published"
    ],

    events: [
      "EventID",
      "Title",
      "Description",
      "Date",
      "Status"
    ],

    feedback: [
      "FeedbackID",
      "Username",
      "Message",
      "Date",
      "Status"
    ],

    logs: [
      "LogID",
      "Admin",
      "Action",
      "Date"
    ]
  };


  // =====================================
  // RENDER DASHBOARD
  // =====================================

  function render() {
    const d = state.data;

    $("#playersCount").textContent =
      (d.players || []).length;

    $("#ordersCount").textContent =
      (d.orders || []).length;

    $("#newsCount").textContent =
      (d.news || []).length;

    $("#feedbackCount").textContent =
      (d.feedback || []).length;

    const key = state.tab;

    const title = key === "logs"
      ? "Admin Logs"
      : key === "banners"
        ? "Scheduled Banners"
        : key[0].toUpperCase() + key.slice(1);

    $("#tableTitle").textContent = title;

    $("#contentForms").classList.toggle(
      "hidden",
      !["news", "events"].includes(key)
    );

    $("#bannerForms").classList.toggle(
      "hidden",
      key !== "banners"
    );

    if (key === "banners") {
      renderBanners();
      return;
    }

    const rows = key === "logs"
      ? (d.adminLogs || [])
      : (d[key] || []);

    const headers = cols[key];

    if (!rows.length) {
      $("#tableArea").innerHTML =
        '<div class="empty">No records yet. Data will appear here when available.</div>';
      return;
    }

    let html =
      "<table><thead><tr>" +
      headers.map(h => `<th>${esc(h)}</th>`).join("") +
      (["players", "orders", "feedback"].includes(key)
        ? "<th>ACTION</th>"
        : "") +
      "</tr></thead><tbody>";

    rows.forEach(r => {
      html += "<tr>";

      headers.forEach(h => {
        html += `<td>${esc(r[h])}</td>`;
      });

      if (key === "players") {
        html += `
          <td>
            <button class="btn" data-edit-player="${esc(r.PlayerID)}">
              EDIT STATS
            </button>
          </td>`;
      }

      if (key === "orders") {
        html += `
          <td>
            <select data-order="${esc(r.OrderID)}">
              <option ${r.OrderStatus === "Pending" ? "selected" : ""}>Pending</option>
              <option ${r.OrderStatus === "Processing" ? "selected" : ""}>Processing</option>
              <option ${r.OrderStatus === "Completed" ? "selected" : ""}>Completed</option>
              <option ${r.OrderStatus === "Cancelled" ? "selected" : ""}>Cancelled</option>
            </select>
          </td>`;
      }

      if (key === "feedback") {
        html += `
          <td>
            <select data-feedback="${esc(r.FeedbackID)}">
              <option ${r.Status === "New" ? "selected" : ""}>New</option>
              <option ${r.Status === "Reviewed" ? "selected" : ""}>Reviewed</option>
              <option ${r.Status === "Resolved" ? "selected" : ""}>Resolved</option>
            </select>
          </td>`;
      }

      html += "</tr>";
    });

    $("#tableArea").innerHTML = html + "</tbody></table>";


    $("#tableArea")
      .querySelectorAll("[data-order]")
      .forEach(el => {
        el.addEventListener("change", () => {
          update({
            action: "updateOrder",
            orderId: el.dataset.order,
            status: el.value
          });
        });
      });


    $("#tableArea")
      .querySelectorAll("[data-feedback]")
      .forEach(el => {
        el.addEventListener("change", () => {
          update({
            action: "updateFeedback",
            feedbackId: el.dataset.feedback,
            status: el.value
          });
        });
      });


    $("#tableArea")
      .querySelectorAll("[data-edit-player]")
      .forEach(el => {
        el.addEventListener("click", () => {
          editPlayer(el.dataset.editPlayer);
        });
      });
  }


  // =====================================
  // BANNER DATE HELPERS
  // =====================================

  function toISTInput(value) {
    if (!value) return "";

    const date = new Date(value);

    if (isNaN(date.getTime())) return "";

    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(date);

    const p = {};

    parts.forEach(item => {
      p[item.type] = item.value;
    });

    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  }


  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (isNaN(date.getTime())) {
      return String(value);
    }

    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short"
    }).format(date);
  }


  function isEnabled(value) {
    return value === true ||
      String(value).toLowerCase() === "yes" ||
      String(value).toLowerCase() === "true";
  }


  // =====================================
  // BANNER TABLE
  // =====================================

  function renderBanners() {
    const banners = state.data.banners || [];

    if (!banners.length) {
      $("#tableArea").innerHTML = `
        <div class="empty">
          No banners created yet. Use the form below to schedule your first banner.
        </div>`;
      return;
    }

    let html = `
      <table>
        <thead>
          <tr>
            <th>TITLE</th>
            <th>START (IST)</th>
            <th>END (IST)</th>
            <th>PRIORITY</th>
            <th>STATUS</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>`;

    banners.forEach(b => {
      const enabled = isEnabled(b.Enabled);

      html += `
        <tr>
          <td>${esc(b.Title)}</td>
          <td>${esc(formatDate(b.StartAt))}</td>
          <td>${esc(formatDate(b.EndAt))}</td>
          <td>${esc(b.Priority)}</td>
          <td>
            <span class="pill">
              ${enabled ? "Enabled" : "Disabled"}
            </span>
          </td>
          <td>
            <div class="form-actions">
              <button
                class="btn small"
                data-banner-edit="${esc(b.BannerID)}"
                type="button">
                EDIT
              </button>

              <button
                class="btn small"
                data-banner-toggle="${esc(b.BannerID)}"
                data-enabled="${enabled ? "true" : "false"}"
                type="button">
                ${enabled ? "DISABLE" : "ENABLE"}
              </button>

              <button
                class="btn small danger"
                data-banner-delete="${esc(b.BannerID)}"
                type="button">
                DELETE
              </button>
            </div>
          </td>
        </tr>`;
    });

    html += "</tbody></table>";

    $("#tableArea").innerHTML = html;


    $("#tableArea")
      .querySelectorAll("[data-banner-edit]")
      .forEach(el => {
        el.addEventListener("click", () => {
          editBanner(el.dataset.bannerEdit);
        });
      });


    $("#tableArea")
      .querySelectorAll("[data-banner-toggle]")
      .forEach(el => {
        el.addEventListener("click", () => {
          toggleBanner(
            el.dataset.bannerToggle,
            el.dataset.enabled === "true"
          );
        });
      });


    $("#tableArea")
      .querySelectorAll("[data-banner-delete]")
      .forEach(el => {
        el.addEventListener("click", () => {
          deleteBanner(el.dataset.bannerDelete);
        });
      });
  }


  // =====================================
  // BANNER FORM HELPERS
  // =====================================

  function resetBannerForm() {
    $("#bannerForm").reset();

    $("#bannerId").value = "";
    $("#bannerPriority").value = "0";
    $("#bannerEnabled").checked = true;

    $("#bannerFormTitle").textContent =
      "Create Scheduled Banner";

    $("#bannerSubmitBtn").textContent =
      "SAVE BANNER";

    $("#bannerCancelBtn").classList.add("hidden");

    $("#bannerImagePreview").style.display = "none";
    $("#bannerImagePreview").removeAttribute("src");

    message("#bannerMsg", "");
  }


  function editBanner(id) {
    const banner = (state.data.banners || []).find(
      b => String(b.BannerID) === String(id)
    );

    if (!banner) return;

    $("#bannerId").value = banner.BannerID;
    $("#bannerTitle").value = banner.Title || "";
    $("#bannerDescription").value = banner.Description || "";
    $("#bannerImageURL").value = banner.ImageURL || "";

    $("#bannerButton1Text").value = banner.Button1Text || "";
    $("#bannerButton1URL").value = banner.Button1URL || "";

    $("#bannerButton2Text").value = banner.Button2Text || "";
    $("#bannerButton2URL").value = banner.Button2URL || "";

    $("#bannerStartAt").value = toISTInput(banner.StartAt);
    $("#bannerEndAt").value = toISTInput(banner.EndAt);

    $("#bannerPriority").value = banner.Priority ?? 0;
    $("#bannerEnabled").checked = isEnabled(banner.Enabled);

    $("#bannerFormTitle").textContent =
      "Edit Scheduled Banner";

    $("#bannerSubmitBtn").textContent =
      "UPDATE BANNER";

    $("#bannerCancelBtn").classList.remove("hidden");

    updateBannerPreview();

    $("#bannerForms").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    message("#bannerMsg", "Editing selected banner.");
  }


  // =====================================
  // BANNER IMAGE PREVIEW
  // =====================================

  function updateBannerPreview() {
    const url = $("#bannerImageURL").value.trim();
    const img = $("#bannerImagePreview");

    img.style.display = "none";
    img.removeAttribute("src");

    if (!url || !/^https:\/\//i.test(url)) {
      return;
    }

    img.onload = () => {
      img.style.display = "block";
    };

    img.onerror = () => {
      img.style.display = "none";
    };

    img.src = url;
  }


  // =====================================
  // SAVE / UPDATE BANNER
  // =====================================

  async function saveBanner(e) {
    e.preventDefault();

    const id = $("#bannerId").value;

    const payload = {
      action: id ? "updateBanner" : "addBanner",
      token: state.token,

      bannerId: id,

      title: $("#bannerTitle").value.trim(),
      description: $("#bannerDescription").value.trim(),
      imageURL: $("#bannerImageURL").value.trim(),

      button1Text: $("#bannerButton1Text").value.trim(),
      button1URL: $("#bannerButton1URL").value.trim(),

      button2Text: $("#bannerButton2Text").value.trim(),
      button2URL: $("#bannerButton2URL").value.trim(),

      startAt: $("#bannerStartAt").value,
      endAt: $("#bannerEndAt").value,

      priority: Number($("#bannerPriority").value),
      enabled: $("#bannerEnabled").checked
    };

    if (!payload.startAt || !payload.endAt) {
      message("#bannerMsg", "Start and end date are required.", true);
      return;
    }

    if (new Date(payload.endAt) <= new Date(payload.startAt)) {
      message("#bannerMsg", "End time must be after start time.", true);
      return;
    }

    if (!/^https:\/\//i.test(payload.imageURL)) {
      message("#bannerMsg", "Image URL must start with HTTPS.", true);
      return;
    }

    try {
      $("#bannerSubmitBtn").disabled = true;

      message("#bannerMsg", "Saving banner…");

      await api(payload);

      resetBannerForm();

      message("#globalMsg", "Banner saved successfully.");

      await load();

    } catch (err) {
      message("#bannerMsg", err.message, true);

    } finally {
      $("#bannerSubmitBtn").disabled = false;
    }
  }


  // =====================================
  // ENABLE / DISABLE BANNER
  // =====================================

  async function toggleBanner(id, currentlyEnabled) {
    const banner = (state.data.banners || []).find(
      b => String(b.BannerID) === String(id)
    );

    if (!banner) return;

    try {
      await api({
        action: "updateBanner",
        token: state.token,
        bannerId: id,
        enabled: !currentlyEnabled
      });

      message(
        "#globalMsg",
        currentlyEnabled
          ? "Banner disabled."
          : "Banner enabled."
      );

      await load();

    } catch (err) {
      message("#globalMsg", err.message, true);
    }
  }


  // =====================================
  // DELETE BANNER
  // =====================================

  async function deleteBanner(id) {
    const banner = (state.data.banners || []).find(
      b => String(b.BannerID) === String(id)
    );

    if (!banner) return;

    if (!confirm(
      `Delete banner "${banner.Title}"? This cannot be undone.`
    )) {
      return;
    }

    try {
      await api({
        action: "deleteBanner",
        token: state.token,
        bannerId: id
      });

      message("#globalMsg", "Banner deleted successfully.");

      if ($("#bannerId").value === id) {
        resetBannerForm();
      }

      await load();

    } catch (err) {
      message("#globalMsg", err.message, true);
    }
  }


  // =====================================
  // EXISTING ADMIN ACTIONS
  // =====================================

  async function update(payload) {
    try {
      await api({
        ...payload,
        token: state.token
      });

      message("#globalMsg", "Saved successfully.");

      await load();

    } catch (e) {
      message("#globalMsg", e.message, true);
    }
  }


  function editPlayer(id) {
    const p = (state.data.players || []).find(
      x => String(x.PlayerID) === String(id)
    );

    if (!p) return;

    const kills = prompt("Kills", p.Kills ?? 0);
    if (kills === null) return;

    const deaths = prompt("Deaths", p.Deaths ?? 0);
    if (deaths === null) return;

    const hearts = prompt("Hearts", p.Hearts ?? 10);
    if (hearts === null) return;

    const status = prompt(
      "Status (Active / Banned)",
      p.Status || "Active"
    );

    if (status === null) return;

    update({
      action: "updatePlayer",
      playerId: id,
      Kills: kills,
      Deaths: deaths,
      Hearts: hearts,
      Status: status
    });
  }


  // =====================================
  // LOGOUT
  // =====================================

  function logout(show = true) {
    state.token = "";

    sessionStorage.removeItem("falconAdminToken");

    showLogin();

    if (show) {
      message("#loginMsg", "Logged out.");
    }
  }


  // =====================================
  // EVENT LISTENERS
  // =====================================

  $("#loginForm").addEventListener("submit", login);

  $("#logoutBtn").addEventListener("click", () => logout());

  $("#refreshBtn").addEventListener("click", load);


  $("#tabs").addEventListener("click", e => {
    const b = e.target.closest("[data-tab]");

    if (!b) return;

    state.tab = b.dataset.tab;

    $("#tabs")
      .querySelectorAll(".tab")
      .forEach(x => {
        x.classList.toggle("active", x === b);
      });

    render();
  });


  // NEWS FORM
  $("#newsForm").addEventListener("submit", async e => {
    e.preventDefault();

    try {
      await api({
        action: "addNews",
        token: state.token,
        title: $("#newsTitle").value,
        description: $("#newsDescription").value,
        published: $("#newsPublished").checked
      });

      e.target.reset();

      message("#newsMsg", "News added.");

      await load();

    } catch (err) {
      message("#newsMsg", err.message, true);
    }
  });


  // EVENT FORM
  $("#eventForm").addEventListener("submit", async e => {
    e.preventDefault();

    try {
      await api({
        action: "addEvent",
        token: state.token,
        title: $("#eventTitle").value,
        description: $("#eventDescription").value,
        date: $("#eventDate").value,
        status: $("#eventStatus").value
      });

      e.target.reset();

      message("#eventMsg", "Event added.");

      await load();

    } catch (err) {
      message("#eventMsg", err.message, true);
    }
  });


  // BANNER FORM
  $("#bannerForm").addEventListener("submit", saveBanner);

  $("#bannerCancelBtn").addEventListener("click", resetBannerForm);

  $("#bannerResetBtn").addEventListener("click", resetBannerForm);

  $("#bannerImageURL").addEventListener(
    "input",
    updateBannerPreview
  );


  // =====================================
  // INITIALIZE
  // =====================================

  if (state.token) {
    showApp();
    load();
  } else {
    showLogin();
  }

})();
