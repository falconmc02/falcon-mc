document.addEventListener("DOMContentLoaded", async () => {
  const config = window.FALCON_CONFIG || {};
  const statusText = document.getElementById("statusText");
  const statusDot = document.getElementById("statusDot");
  const playerCount = document.getElementById("playerCount");
  const note = document.getElementById("statusNote");
  const setOffline = (message) => {
    statusText.textContent = "STATUS UNAVAILABLE";
    statusDot.style.background = "#e7a43b";
    statusDot.style.boxShadow = "0 0 12px #e7a43b";
    playerCount.innerHTML = "--<span> / " + (config.maxPlayers || 50) + "</span>";
    note.textContent = message || "Could not retrieve live status. You can still try joining directly.";
  };
  try {
    const response = await fetch(config.statusApi, { cache: "no-store" });
    if (!response.ok) throw new Error("Status service unavailable");
    const data = await response.json();
    if (data.online) {
      statusText.textContent = "ONLINE";
      statusDot.style.background = "#43d17b";
      statusDot.style.boxShadow = "0 0 12px #43d17b";
      const online = data.players?.online ?? 0;
      const max = data.players?.max || config.maxPlayers || 50;
      playerCount.innerHTML = `${online}<span> / ${max}</span>`;
      note.textContent = "Live server status provided by a third-party status service.";
    } else {
      statusText.textContent = "OFFLINE";
      statusDot.style.background = "#ed263b";
      statusDot.style.boxShadow = "0 0 12px #ed263b";
      playerCount.innerHTML = `0<span> / ${config.maxPlayers || 50}</span>`;
      note.textContent = "The status service reports that the server is offline.";
    }
  } catch (error) {
    setOffline("Live status could not be loaded right now. Try joining directly or check Discord for updates.");
  }
});
