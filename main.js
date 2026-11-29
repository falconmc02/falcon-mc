document.addEventListener("DOMContentLoaded", () => {
  const config = window.FALCON_CONFIG || {};
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  const toast = document.getElementById("toast");

  document.getElementById("year").textContent = new Date().getFullYear();
  document.querySelectorAll("[data-discord]").forEach(link => {
    link.href = config.discordInvite || "https://discord.gg/ZDAVNEVry4";
  });
  document.querySelectorAll("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      const value = button.getAttribute("data-copy");
      try {
        await navigator.clipboard.writeText(value);
        toast.textContent = "Server IP copied!";
      } catch {
        const field = document.createElement("textarea");
        field.value = value; document.body.appendChild(field);
        field.select(); document.execCommand("copy"); field.remove();
        toast.textContent = "Server IP copied!";
      }
      toast.classList.add("show");
      window.setTimeout(() => toast.classList.remove("show"), 1800);
    });
  });
  menuToggle.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(opened));
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false");
  }));
});
