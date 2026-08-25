(function () {
  "use strict";

  const V = window.Velora;
  let pendingOrder = null;
  let historyFilter = "Semua";

  function currentPage() {
    const file = window.location.pathname.split("/").pop() || "index.html";
    return file === "index.html" ? "home" : file.replace(".html", "");
  }

  function serviceName(id) {
    return V.getServices().find((service) => service.id === id)?.name || "Layanan";
  }

  function statusBadge(status) {
    const meta = V.getOrderStatusMeta(status);
    return `<span class="badge ${meta.className}">${meta.icon} ${V.escapeHtml(status)}</span>`;
  }

  function navMarkup(page) {
    const items = [
      ["home", "index.html", "⌂", "Beranda"],
      ["order", "order.html", "＋", "Pesan"],
      ["history", "history.html", "◫", "Riwayat"],
      ["profile", "profile.html", "♙", "Profil"]
    ];
    return items
      .map(
        ([id, href, icon, label]) =>
          `<a class="${page === id ? "active" : ""}" href="${href}"><span>${icon}</span>${label}</a>`
      )
      .join("");
  }

  function shellMarkup(page, user) {
    const unread = V.getNotifications("customer", user.id).filter((item) => !item.read).length;
    return `
      <div class="customer-app">
        <header class="customer-header">
          <a class="brand" href="index.html" style="color:inherit;text-decoration:none">
            <div class="brand-logo" data-business-logo><span>V</span></div>
            <strong data-business-name>VELORA</strong>
          </a>
          <div class="header-actions">
            <button class="icon-btn" data-action="theme" type="button" title="Ubah tema">◐</button>
            <a class="icon-btn" href="notifications.html" title="Notifikasi">♧${
              unread ? `<span class="notification-badge">${unread}</span>` : ""
            }</a>
          </div>
        </header>
        <main class="customer-main" id="customer-content"></main>
        <nav class="bottom-nav">${navMarkup(page)}</nav>
      </div>
      <div class="modal" id="customer-modal" aria-hidden="true"><div class="modal-card" id="customer-modal-card"></div></div>
    `;
  }

  function orderCard(order) {
    return `<button class="order-card" style="width:100%;text-align:left;cursor:pointer" data-action="order-detail" data-id="${
      order.id
    }">
      <div class="order-card-top"><h3>${order.id}</h3>${statusBadge(order.status)}</div>
      <p>${V.escapeHtml(serviceName(order.serviceId))} • ${V.formatDate(order.createdAt)}</p>
      <div class="order-card-bottom"><span class="muted">Total</span><strong>${V.formatCurrency(
        order.price
      )}</strong></div>
    </button>`;
  }

  function renderHome(user) {
    const services = V.getServices(true);
    const settings = V.getSettings();
    const orders = V.getOrders(user.id).sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    const active = orders.find((order) => !["Selesai", "Dibatalkan"].includes(order.status));
    return `
      <section class="hero">
        <h1>Halo, ${V.escapeHtml(user.name.split(" ")[0])}</h1>
        <p>Mau menggunakan layanan apa hari ini?</p>
      </section>
      <div class="section-heading"><h2>Layanan aktif</h2></div>
      <div class="service-grid">
        ${
          services.length
            ? services
                .map(
                  (service) => `<a class="service-card" href="order.html?service=${encodeURIComponent(
                    service.id
                  )}">
                    <div class="service-icon">${V.escapeHtml(service.icon)}</div>
                    <h3>${V.escapeHtml(service.name)}</h3>
                    <p>${V.escapeHtml(service.description)}</p>
                    <span class="service-price">${
                      settings.pricingMode === "distance"
                        ? `Mulai ${V.formatCurrency(settings.basePrice)}`
                        : V.formatCurrency(service.price)
                    }</span>
                  </a>`
                )
                .join("")
            : `<div class="empty-state"><strong>Belum ada layanan aktif</strong>Silakan kembali lagi nanti.</div>`
        }
      </div>
      ${
        active
          ? `<div class="section-heading"><h2>Pesanan aktif</h2><a href="history.html">Lihat riwayat</a></div>${orderCard(
              active
            )}`
          : ""
      }
      <div class="section-heading"><h2>Pesanan terbaru</h2><a href="history.html">Lihat semua</a></div>
      ${
        orders.length
          ? orders.slice(0, 3).map(orderCard).join("")
          : `<div class="empty-state"><strong>Belum ada pesanan</strong>Pilih layanan untuk membuat pesanan pertama.</div>`
      }
    `;
  }

  function fieldMarkup(field, user) {
    const prefill = field.id === "name" ? user.name : field.id === "phone" ? user.phone || "" : "";
    const required = field.required ? "required" : "";
    const label = `${V.escapeHtml(field.label)}${field.required ? " *" : ""}`;
    if (field.type === "textarea") {
      return `<div class="form-group"><label for="field-${field.id}">${label}</label><textarea class="textarea" id="field-${
        field.id
      }" name="${field.id}" ${required}>${V.escapeHtml(prefill)}</textarea></div>`;
    }
    return `<div class="form-group"><label for="field-${field.id}">${label}</label><input class="input" id="field-${
      field.id
    }" name="${field.id}" type="${V.escapeHtml(field.type)}" ${required} ${
      field.type === "number" ? 'min="1"' : ""
    } value="${V.escapeHtml(prefill)}"></div>`;
  }

  function renderOrder(user) {
    const queryService = new URLSearchParams(window.location.search).get("service");
    const services = V.getServices(true);
    const selected = services.find((service) => service.id === queryService);
    if (!selected) {
      return `
        <div class="page-title"><h1>Pilih layanan</h1><p>Pilih layanan aktif untuk memulai pesanan.</p></div>
        <div class="service-grid">${
          services.length
            ? services
                .map(
                  (service) => `<a class="service-card" href="order.html?service=${encodeURIComponent(
                    service.id
                  )}"><div class="service-icon">${V.escapeHtml(
                    service.icon
                  )}</div><h3>${V.escapeHtml(service.name)}</h3><p>${V.escapeHtml(
                    service.description
                  )}</p></a>`
                )
                .join("")
            : `<div class="empty-state"><strong>Belum ada layanan</strong>Admin belum mengaktifkan layanan.</div>`
        }</div>`;
    }
    const settings = V.getSettings();
    const fields = V.getFormFields(true);
    const price = V.calculatePrice(selected, 0);
    return `
      <div class="page-title"><h1>Buat pesanan</h1><p>${V.escapeHtml(
        selected.name
      )} • isi data dengan lengkap.</p></div>
      <form class="order-form" id="customer-order-form" data-service-id="${selected.id}">
        ${fields.map((field) => fieldMarkup(field, user)).join("")}
        ${
          settings.pricingMode === "distance"
            ? `<div class="form-group"><label for="distance">Jarak simulasi (KM) *</label><input class="input" id="distance" name="distance" type="number" min="0" step="0.1" required value="1"><small class="form-help">Stage 1 menggunakan input jarak manual.</small></div>`
            : `<input type="hidden" name="distance" value="0">`
        }
        <div class="price-summary"><div><span>Estimasi harga</span><br><small class="muted">${
          settings.pricingMode === "distance"
            ? `${V.formatCurrency(settings.basePrice)} + ${V.formatCurrency(
                settings.perKmPrice
              )}/KM`
            : "Harga tetap layanan"
        }</small></div><strong id="order-price">${V.formatCurrency(
          settings.pricingMode === "distance" ? V.calculatePrice(selected, 1) : price
        )}</strong></div>
        <button class="btn btn-primary btn-block" type="submit">Lihat ringkasan</button>
      </form>
    `;
  }

  function renderHistory(user) {
    const filters = ["Semua", "Aktif", "Selesai", "Dibatalkan"];
    const orders = V.getOrders(user.id)
      .filter((order) => {
        if (historyFilter === "Aktif") return !["Selesai", "Dibatalkan"].includes(order.status);
        if (historyFilter === "Semua") return true;
        return order.status === historyFilter;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return `
      <div class="page-title"><h1>Riwayat pesanan</h1><p>Pantau status dan detail semua pesanan.</p></div>
      <div class="filter-tabs">${filters
        .map(
          (filter) =>
            `<button class="${historyFilter === filter ? "active" : ""}" data-action="history-filter" data-filter="${filter}">${filter}</button>`
        )
        .join("")}</div>
      <div id="history-list">${
        orders.length
          ? orders.map(orderCard).join("")
          : `<div class="empty-state"><strong>Tidak ada pesanan</strong>Belum ada data pada filter ini.</div>`
      }</div>
    `;
  }

  function renderNotifications(user) {
    const notifications = V.getNotifications("customer", user.id);
    return `
      <div class="page-title"><h1>Notifikasi</h1><p>Pembaruan aktivitas pesanan Anda.</p></div>
      <div style="display:flex;justify-content:flex-end;margin-bottom:12px"><button class="btn btn-sm" data-action="read-notifications">Tandai semua dibaca</button></div>
      <div class="notification-list">${
        notifications.length
          ? notifications
              .map(
                (item) => `<div class="notification-item ${item.read ? "read" : ""}"><span class="notification-dot"></span><div><strong>${V.escapeHtml(
                  item.message
                )}</strong><br><small class="muted">${V.formatDate(item.createdAt, true)}</small></div></div>`
              )
              .join("")
          : `<div class="empty-state"><strong>Tidak ada notifikasi</strong>Informasi status akan muncul di sini.</div>`
      }</div>
    `;
  }

  function renderProfile(user) {
    const orders = V.getOrders(user.id);
    return `
      <div class="page-title"><h1>Profil</h1><p>Kelola informasi akun customer.</p></div>
      <section class="profile-card">
        <div class="profile-summary">
          <div class="avatar" id="avatar-preview">${
            user.avatar
              ? `<img src="${user.avatar}" alt="Avatar ${V.escapeHtml(user.name)}">`
              : V.escapeHtml(user.name.slice(0, 1).toUpperCase())
          }</div>
          <h2>${V.escapeHtml(user.name)}</h2><p>${V.escapeHtml(user.email)}</p>
          <span class="badge info">${orders.length} pesanan</span>
        </div>
        <form id="profile-form" style="margin-top:24px">
          <div class="form-group"><label>Nama</label><input class="input" name="name" required value="${V.escapeHtml(
            user.name
          )}"></div>
          <div class="form-group"><label>Email</label><input class="input" name="email" type="email" required value="${V.escapeHtml(
            user.email
          )}"></div>
          <div class="form-group"><label>Nomor HP</label><input class="input" name="phone" type="tel" value="${V.escapeHtml(
            user.phone || ""
          )}"></div>
          <div class="form-group"><label>Foto / avatar</label><input class="input" id="avatar-input" type="file" accept="image/*"><input type="hidden" name="avatar" value="${
            user.avatar || ""
          }"></div>
          <button class="btn btn-primary btn-block" type="submit">Simpan profil</button>
          <button class="btn btn-danger btn-block" style="margin-top:10px" type="button" data-action="logout">Logout</button>
        </form>
      </section>
    `;
  }

  function pageMarkup(page, user) {
    const renderers = {
      home: renderHome,
      order: renderOrder,
      history: renderHistory,
      profile: renderProfile,
      notifications: renderNotifications
    };
    return (renderers[page] || renderHome)(user);
  }

  function openModal(markup) {
    document.getElementById("customer-modal-card").innerHTML = markup;
    document.getElementById("customer-modal").classList.add("open");
    document.getElementById("customer-modal").setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    document.getElementById("customer-modal").classList.remove("open");
    document.getElementById("customer-modal").setAttribute("aria-hidden", "true");
  }

  function orderDetail(orderId) {
    const user = V.currentUser("customer");
    const order = V.getOrders(user.id).find((item) => item.id === orderId);
    if (!order) return;
    const rating = V.getRatings().find((item) => item.orderId === order.id);
    const details = Object.entries(order.data || {})
      .filter(([, value]) => value !== "")
      .map(
        ([key, value]) =>
          `<div><span class="muted">${V.escapeHtml(
            V.getFormFields().find((field) => field.id === key)?.label || key
          )}</span><br><strong>${V.escapeHtml(value)}</strong></div>`
      )
      .join("");
    const timeline = V.getOrderTimeline(order.status)
      .map(
        (item) => `<div class="timeline-item ${item.state}"><span class="timeline-dot">${
          item.state === "complete" ? "✓" : item.state === "current" ? "●" : item.state === "cancelled" ? "×" : ""
        }</span><div><strong>${V.escapeHtml(item.label)}</strong></div></div>`
      )
      .join("");
    openModal(`
      <div class="modal-header"><div><h2>${order.id}</h2>${statusBadge(
        order.status
      )}</div><button class="icon-btn" data-action="close-modal">×</button></div>
      <p class="muted">${V.escapeHtml(serviceName(order.serviceId))} • ${V.formatDate(
        order.createdAt,
        true
      )}</p>
      <div class="price-summary"><span>Total harga</span><strong>${V.formatCurrency(
        order.price
      )}</strong></div>
      <div class="timeline">${timeline}</div>
      <div class="form-grid">${details}</div>
      ${
        order.status === "Selesai" && !rating
          ? `<form id="rating-form" data-order-id="${order.id}" style="margin-top:22px;border-top:1px solid var(--border);padding-top:18px">
              <h3>Beri rating</h3>
              <div class="form-group"><label>Bintang</label><select class="select" name="stars"><option value="5">5 — Sangat puas</option><option value="4">4 — Puas</option><option value="3">3 — Cukup</option><option value="2">2 — Kurang</option><option value="1">1 — Tidak puas</option></select></div>
              <div class="form-group"><label>Ulasan</label><textarea class="textarea" name="review" placeholder="Ceritakan pengalaman Anda"></textarea></div>
              <button class="btn btn-primary btn-block">Kirim rating</button>
            </form>`
          : rating
            ? `<div style="margin-top:20px"><strong>Rating Anda</strong><p style="color:#e5a50a;font-size:20px;margin:7px 0">${"★".repeat(
                rating.stars
              )}${"☆".repeat(5 - rating.stars)}</p><p>${V.escapeHtml(
                rating.review || "Tanpa ulasan"
              )}</p></div>`
            : ""
      }
    `);
  }

  function refresh() {
    const user = V.currentUser("customer");
    if (!user) return;
    document.getElementById("customer-content").innerHTML = pageMarkup(currentPage(), user);
    V.applyBranding();
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const target = event.target.closest("[data-action]");
      if (!target) {
        if (event.target.id === "customer-modal") closeModal();
        return;
      }
      const { action, id, filter } = target.dataset;
      if (action === "theme") {
        V.toggleTheme();
      } else if (action === "logout") {
        V.logout("customer");
        window.location.href = "login.html";
      } else if (action === "close-modal") {
        closeModal();
      } else if (action === "order-detail") {
        orderDetail(id);
      } else if (action === "history-filter") {
        historyFilter = filter;
        refresh();
      } else if (action === "read-notifications") {
        const user = V.currentUser("customer");
        V.markNotificationsRead("customer", user.id);
        refresh();
      } else if (action === "confirm-order") {
        const order = V.createOrder(pendingOrder);
        pendingOrder = null;
        closeModal();
        V.toast(`Pesanan ${order.id} berhasil dibuat.`, "success");
        setTimeout(() => {
          window.location.href = `history.html?order=${encodeURIComponent(order.id)}`;
        }, 500);
      }
    });

    document.addEventListener("input", (event) => {
      if (event.target.id === "distance") {
        const serviceId = document.getElementById("customer-order-form").dataset.serviceId;
        const service = V.getServices().find((item) => item.id === serviceId);
        document.getElementById("order-price").textContent = V.formatCurrency(
          V.calculatePrice(service, event.target.value)
        );
      }
    });

    document.addEventListener("change", (event) => {
      if (event.target.id === "avatar-input") {
        const file = event.target.files[0];
        if (!file) return;
        if (file.size > 1_500_000) {
          V.toast("Ukuran avatar maksimal 1,5 MB.", "error");
          event.target.value = "";
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          document.querySelector('#profile-form [name="avatar"]').value = reader.result;
          document.getElementById(
            "avatar-preview"
          ).innerHTML = `<img src="${reader.result}" alt="Avatar preview">`;
        };
        reader.readAsDataURL(file);
      }
    });

    document.addEventListener("submit", (event) => {
      if (event.target.id === "customer-order-form") {
        event.preventDefault();
        const user = V.currentUser("customer");
        const data = new FormData(event.target);
        const service = V.getServices().find(
          (item) => item.id === event.target.dataset.serviceId && item.active
        );
        if (!service) {
          V.toast("Layanan tidak lagi tersedia.", "error");
          return;
        }
        const distance = Number(data.get("distance")) || 0;
        const formData = {};
        V.getFormFields(true).forEach((field) => {
          formData[field.id] = String(data.get(field.id) || "").trim();
        });
        pendingOrder = {
          customerId: user.id,
          serviceId: service.id,
          price: V.calculatePrice(service, distance),
          distance,
          data: formData
        };
        openModal(`
          <div class="modal-header"><h2>Ringkasan pesanan</h2><button class="icon-btn" data-action="close-modal">×</button></div>
          <div class="detail-card">
            <p><span class="muted">Layanan</span><br><strong>${V.escapeHtml(
              service.name
            )}</strong></p>
            ${Object.entries(formData)
              .filter(([, value]) => value)
              .map(
                ([key, value]) =>
                  `<p><span class="muted">${V.escapeHtml(
                    V.getFormFields().find((field) => field.id === key)?.label || key
                  )}</span><br><strong>${V.escapeHtml(value)}</strong></p>`
              )
              .join("")}
            ${
              V.getSettings().pricingMode === "distance"
                ? `<p><span class="muted">Jarak</span><br><strong>${distance} KM</strong></p>`
                : ""
            }
            <div class="price-summary"><span>Total</span><strong>${V.formatCurrency(
              pendingOrder.price
            )}</strong></div>
          </div>
          <div class="modal-actions"><button class="btn" data-action="close-modal">Kembali</button><button class="btn btn-primary" data-action="confirm-order">Konfirmasi pesanan</button></div>
        `);
      } else if (event.target.id === "rating-form") {
        event.preventDefault();
        const user = V.currentUser("customer");
        const data = new FormData(event.target);
        const result = V.submitRating(
          event.target.dataset.orderId,
          user.id,
          data.get("stars"),
          data.get("review")
        );
        if (!result.ok) {
          V.toast(result.message, "error");
          return;
        }
        closeModal();
        refresh();
        V.toast("Terima kasih atas rating Anda.", "success");
      } else if (event.target.id === "profile-form") {
        event.preventDefault();
        const user = V.currentUser("customer");
        const data = new FormData(event.target);
        const email = String(data.get("email")).trim();
        const duplicate = V.getUsers().some(
          (item) => item.id !== user.id && item.email.toLowerCase() === email.toLowerCase()
        );
        if (duplicate) {
          V.toast("Email sudah digunakan akun lain.", "error");
          return;
        }
        V.updateUser(user.id, {
          name: String(data.get("name")).trim(),
          email,
          phone: String(data.get("phone")).trim(),
          avatar: data.get("avatar")
        });
        refresh();
        V.toast("Profil berhasil disimpan.", "success");
      }
    });
  }

  function mount() {
    const user = V.currentUser("customer");
    if (!user) {
      window.location.replace("login.html");
      return;
    }
    const app = document.getElementById("customer-app");
    if (!app) return;
    app.innerHTML = shellMarkup(currentPage(), user);
    refresh();
    const requestedOrder = new URLSearchParams(window.location.search).get("order");
    if (requestedOrder && currentPage() === "history") {
      setTimeout(() => orderDetail(requestedOrder), 0);
    }
  }

  window.CustomerApp = { mount, refresh, openModal, closeModal };
  bindEvents();
  document.addEventListener("DOMContentLoaded", mount);
})();
