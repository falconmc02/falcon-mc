(() => {
    "use strict";

    const c = window.FALCON || {};
    const $ = s => document.querySelector(s);
    const toast = $("#toast");

    const javaHost = String(c.javaHost || "").trim();
    const javaPort = c.javaPort || 25565;
    const java = javaHost ? `${javaHost}:${javaPort}` : "";

    const bedrock = c.bedrockPort
        ? `${c.bedrockHost}:${c.bedrockPort}`
        : c.bedrockHost;

    if ($("#javaIp")) {
        $("#javaIp").textContent =
            javaHost && !javaHost.toUpperCase().includes("TO BE ANNOUNCED")
                ? java
                : "TO BE ANNOUNCED";
    }

    if ($("#bedrockIp")) {
        $("#bedrockIp").textContent = c.bedrockHost || "TO BE ANNOUNCED";
    }

    if ($("#bedrockPort")) {
        $("#bedrockPort").textContent =
            c.bedrockPort || "Confirm UDP port with host";
    }

    if ($("#year")) {
        $("#year").textContent = new Date().getFullYear();
    }

    const notify = message => {
        if (!toast) return;

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(notify.timer);
        notify.timer = setTimeout(
            () => toast.classList.remove("show"),
            2200
        );
    };

    async function copy(value) {
        try {
            await navigator.clipboard.writeText(value);
            notify("Server address copied!");
        } catch {
            notify("Copy address: " + value);
        }
    }

    document.querySelectorAll("[data-copy]").forEach(button => {
        button.addEventListener("click", () => {
            const value = button.dataset.copy === "bedrock"
                ? bedrock
                : java;

            if (!value) {
                notify("Server address not announced yet.");
                return;
            }

            copy(value);
        });
    });

    const hamb = $("#hamb");
    const nav = $("#nav");

    hamb?.addEventListener("click", () => {
        nav?.classList.toggle("open");
    });

    nav?.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            nav.classList.remove("open");
        });
    });

    async function status() {
        const state = $("#serverState");
        const players = $("#onlineCount");

        if (!state && !players) return;

        const unavailable = () => {
            if (state) state.textContent = "STATUS UNAVAILABLE";
            if (players) players.textContent = `-- / ${c.maxPlayers || 50}`;
        };

        // Don't send requests using an unconfigured placeholder host.
        if (
            !javaHost ||
            javaHost.toUpperCase().includes("TO BE ANNOUNCED") ||
            !c.javaStatusApi
        ) {
            unavailable();
            return;
        }

        try {
            const response = await fetch(
                c.javaStatusApi + encodeURIComponent(java),
                { cache: "no-store" }
            );

            if (!response.ok) {
                throw new Error("Status request failed");
            }

            const data = await response.json();
            const online = !!data.online;

            if (state) {
                state.textContent = online ? "ONLINE" : "OFFLINE";
            }

            if (players) {
                players.textContent = online
                    ? `${data.players?.online ?? 0} / ${c.maxPlayers || 50}`
                    : `0 / ${c.maxPlayers || 50}`;
            }
        } catch (error) {
            console.warn("Falcon MC server status:", error);
            unavailable();
        }
    }

    status();
    setInterval(status, 60000);
})();
