(() => {
  "use strict";

  const KEY = "falconMcCartV1";
  const cfg = window.FALCON || {};
  const db = window.supabaseClient;

  const read = () => {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  };

  const save = items => {
    localStorage.setItem(KEY, JSON.stringify(items));
    updateBadges();
    renderCart();
  };

  const money = n =>
    "₹" + Number(n || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    });

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[c]);
  }

  function updateBadges() {
    const count = read().reduce(
      (n, item) => n + Number(item.qty || 0), 0
    );

    document.querySelectorAll("[data-cart-count]").forEach(el => {
      el.textContent = count;
    });
  }

  function renderCart() {
    const box = document.getElementById("cartItems");
    if (!box) return;

    const items = read();

    if (!items.length) {
      box.innerHTML =
        '<p class="empty-cart">Your cart is empty. Visit the shop to add ranks, keys or coins.</p>';
    } else {
      box.innerHTML = items.map((item, index) => `
        <div class="cart-item">
          <div>
            <strong>${escapeHtml(item.name)}</strong>
            <small>
              ${item.period === "month"
                ? "One month per quantity"
                : "One-time purchase"}
              · ${money(item.price)} each
            </small>
          </div>

          <div class="qty-controls">
            <button type="button" data-qty="${index}"
              data-change="-1">−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty="${index}"
              data-change="1">+</button>
          </div>

          <strong>${money(item.price * item.qty)}</strong>

          <button class="remove-item" type="button"
            data-remove="${index}">×</button>
        </div>
      `).join("");
    }

    const total = items.reduce(
      (n, item) => n + Number(item.price) * Number(item.qty), 0
    );

    const totalEl = document.getElementById("cartTotal");
    if (totalEl) totalEl.textContent = money(total);
  }

  document.addEventListener("click", event => {
    const add = event.target.closest("[data-add-cart]");

    if (add) {
      const name = add.dataset.product;
      const price = Number(add.dataset.price);
      const period = add.dataset.period || "once";

      if (!name || !Number.isFinite(price) || price <= 0) return;

      const items = read();
      const existing = items.find(
        item => item.name === name && item.period === period
      );

      if (existing) existing.qty++;
      else items.push({ name, price, period, qty: 1 });

      save(items);

      const toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = name + " added to cart";
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 1800);
      }
      return;
    }

    const qty = event.target.closest("[data-qty]");

    if (qty) {
      const items = read();
      const index = Number(qty.dataset.qty);

      if (items[index]) {
        items[index].qty += Number(qty.dataset.change);

        if (items[index].qty <= 0) {
          items.splice(index, 1);
        }

        save(items);
      }
      return;
    }

    const remove = event.target.closest("[data-remove]");

    if (remove) {
      const items = read();
      items.splice(Number(remove.dataset.remove), 1);
      save(items);
    }
  });

  // UPI details
  const upi = document.getElementById("upiId");
  const qr = document.getElementById("qrPlaceholder");

  if (upi && cfg.upiId) {
    upi.textContent = cfg.upiId;
  }

  if (qr && cfg.paymentQrImage) {
    qr.innerHTML =
      `<img src="${escapeHtml(cfg.paymentQrImage)}"
      alt="Falcon MC UPI payment QR code">
      <strong>SCAN TO PAY WITH ANY UPI APP</strong>`;
  }

  // Secure order submission
  const form = document.getElementById("orderForm");

  form?.addEventListener("submit", async event => {
    event.preventDefault();

    const status = document.getElementById("formStatus");
    const button = document.getElementById("submitOrder");
    const items = read();

    if (!items.length) {
      status.textContent = "Your cart is empty.";
      return;
    }

    if (!db) {
      status.textContent = "Supabase connection unavailable. Please try again.";
      return;
    }

    if (!navigator.onLine) {
      status.textContent = "Internet connection unavailable.";
      return;
    }

    const formData = Object.fromEntries(
      new FormData(form).entries()
    );

    if (!formData.name || !formData.email ||
        !formData.phone || !formData.minecraft_username ||
        !formData.transaction_id) {
      status.textContent = "Please complete all order details.";
      return;
    }

    button.disabled = true;
    status.textContent = "Checking your login...";

    try {
      const { data: sessionData, error: sessionError } =
        await db.auth.getSession();

      const session = sessionData?.session;

      if (sessionError || !session?.access_token) {
        status.textContent =
          "Please log in to your Falcon MC player account before ordering.";
        return;
      }

      if (
        formData.email.trim().toLowerCase() !==
        session.user.email.trim().toLowerCase()
      ) {
        status.textContent =
          "Please enter the email address linked to your player account.";
        return;
      }

      status.textContent = "Submitting your order...";

      const { data, error } = await db.functions.invoke(
        "create-order",
        {
          body: {
            name: formData.name.trim(),
            phone: formData.phone.trim(),
            minecraft_username:
              formData.minecraft_username.trim(),
            transaction_id: formData.transaction_id.trim(),
            items: items.map(item => ({
              name: item.name,
              qty: item.qty,
              period: item.period
            }))
          }
        }
      );

      if (error) {
        throw new Error(error.message || "Order request failed.");
      }

      if (!data?.success) {
        throw new Error(data?.message || "Order submission failed.");
      }

      localStorage.removeItem(KEY);
      updateBadges();
      renderCart();
      form.reset();

      status.textContent =
        "Order submitted successfully! Invoice: " +
        data.invoice_number +
        ". Payment will be manually verified by Falcon MC owners.";

    } catch (error) {
      console.error("Falcon MC order error:", error);

      status.textContent =
        "Order was not confirmed: " +
        (error.message || "Please try again later.") +
        " Your cart has been kept.";
    } finally {
      button.disabled = false;
    }
  });

  updateBadges();
  renderCart();

})();
