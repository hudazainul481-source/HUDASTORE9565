(function () {
  "use strict";

  const V = window.Velora;
  const pageTitles = {
    dashboard: "Dashboard",
    orders: "Pesanan",
    customers: "Pelanggan",
    services: "Layanan",
    price: "Harga",
    form: "Form Pesanan",
    ratings: "Rating",
    notifications: "Notifikasi",
    branding: "Branding",
    business: "Informasi Bisnis",
    settings: "Pengaturan"
  };

  function currentPage() {
    const file = window.location.pathname.split("/").pop() || "index.html";
    return file === "index.html" ? "dashboard" : file.replace(".html", "");
  }

  function statusBadge(status) {
    const meta = V.getOrderStatusMeta(status);
    return `<span class="badge ${meta.className}">${meta.icon} ${V.escapeHtml(status)}</span>`;
  }

  function serviceName(serviceId) {
    return V.getServices().find((service) => service.id === serviceId)?.name || "Layanan dihapus";
  }

  function customerName(customerId) {
    return V.getCustomers().find((customer) => customer.id === customerId)?.name || "Pelanggan";
  }

  function navMarkup(page) {
    const items = [
      ["dashboard", "index.html", "▦", "Dashboard"],
      ["orders", "orders.html", "◫", "Pesanan"],
      ["customers", "customers.html", "♙", "Pelanggan"],
      ["services", "services.html", "◇", "Layanan"],
      ["price", "price.html", "Rp", "Harga"],
      ["form", "form.html", "☷", "Form Pesanan"],
      ["ratings", "ratings.html", "★", "Rating"],
      ["notifications", "notifications.html", "♧", "Notifikasi"],
      ["branding", "branding.html", "◉", "Branding"],
      ["settings", "settings.html", "⚙", "Pengaturan"]
    ];
    return items
      .map(
        ([id, href, icon, label]) =>
          `<a class="${page === id ? "active" : ""}" href="${href}">
            <span class="nav-icon">${icon}</span>${label}
          </a>`
      )
      .join("");
  }

  function shellMarkup(page) {
    const admin = V.currentUser("admin");
    const unread = V.getNotifications("admin").filter((item) => !item.read).length;
    return `
      <div class="admin-shell">
        <aside class="sidebar" id="admin-sidebar">
          <div class="brand">
            <div class="brand-logo" data-business-logo><span>V</span></div>
            <div class="brand-copy">
              <strong data-business-name>VELORA</strong>
              <small>Admin Console</small>
            </div>
          </div>
          <nav class="nav">${navMarkup(page)}</nav>
          <div class="sidebar-footer nav">
            <button type="button" data-action="logout"><span class="nav-icon">↪</span>Logout</button>
          </div>
        </aside>
        <div class="overlay" id="sidebar-overlay" data-action="close-sidebar"></div>
        <main class="admin-main">
          <header class="topbar">
            <div class="topbar-left">
              <button class="icon-btn menu-toggle" type="button" data-action="toggle-sidebar" aria-label="Buka navigasi">☰</button>
              <h1>${pageTitles[page] || "Admin"}</h1>
            </div>
            <div class="topbar-actions">
              <button class="icon-btn" type="button" data-action="theme" title="Ubah tema">◐</button>
              <a class="icon-btn" href="notifications.html" title="Notifikasi">♧${
                unread ? `<span class="notification-badge">${unread}</span>` : ""
              }</a>
              <span class="hide-mobile muted">${V.escapeHtml(admin?.name || "Admin")}</span>
            </div>
          </header>
          <div class="content" id="page-content"></div>
        </main>
      </div>
      <div class="modal" id="admin-modal" aria-hidden="true">
        <div class="modal-card" id="admin-modal-card"></div>
      </div>
    `;
  }

  function renderDashboard() {
    const orders = V.getOrders();
    const ratings = V.getRatings();
    const average = ratings.length
      ? (ratings.reduce((sum, item) => sum + item.stars, 0) / ratings.length).toFixed(1)
      : "0.0";
    const count = (status) => orders.filter((order) => order.status === status).length;
    const cards = [
      ["Total Pesanan", orders.length],
      ["Pesanan Menunggu", count("Menunggu")],
      ["Pesanan Diproses", count("Diproses")],
      ["Dalam Perjalanan", count("Dalam Perjalanan")],
      ["Selesai", count("Selesai")],
      ["Dibatalkan", count("Dibatalkan")],
      ["Total Pelanggan", V.getCustomers().length],
      ["Rating Rata-rata", `${average} / 5`]
    ];
    const recent = orders
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);
    return `
      <div class="page-heading">
        <div><h2>Ringkasan bisnis</h2><p>Data langsung dari LocalStorage VELORA.</p></div>
        <a class="btn btn-primary" href="orders.html">Kelola Pesanan</a>
      </div>
      <div class="stats-grid">${cards
        .map(
          ([label, value]) =>
            `<article class="stat-card"><span class="stat-label">${label}</span><strong class="stat-value">${value}</strong></article>`
        )
        .join("")}</div>
      <section class="panel">
        <div class="panel-header"><h3>Pesanan terbaru</h3><a href="orders.html" class="btn btn-sm">Lihat semua</a></div>
        <div class="table-wrap">
          ${
            recent.length
              ? `<table><thead><tr><th>ID</th><th>Pelanggan</th><th>Layanan</th><th>Harga</th><th>Status</th><th>Tanggal</th></tr></thead>
                <tbody>${recent
                  .map(
                    (order) => `<tr>
                      <td><strong>${order.id}</strong></td>
                      <td>${V.escapeHtml(customerName(order.customerId))}</td>
                      <td>${V.escapeHtml(serviceName(order.serviceId))}</td>
                      <td>${V.formatCurrency(order.price)}</td>
                      <td>${statusBadge(order.status)}</td>
                      <td>${V.formatDate(order.createdAt)}</td>
                    </tr>`
                  )
                  .join("")}</tbody></table>`
              : `<div class="empty-state"><strong>Belum ada pesanan</strong>Pesanan customer akan tampil di sini.</div>`
          }
        </div>
      </section>
    `;
  }

  function renderOrders(search, filter) {
    const query = String(search || "").toLowerCase();
    const status = filter || "Semua";
    const orders = V.getOrders()
      .filter((order) => {
        const haystack = `${order.id} ${customerName(order.customerId)} ${serviceName(
          order.serviceId
        )}`.toLowerCase();
        return haystack.includes(query) && (status === "Semua" || order.status === status);
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return `
      <div class="page-heading">
        <div><h2>Manajemen pesanan</h2><p>Cari, periksa detail, dan perbarui status.</p></div>
      </div>
      <section class="panel">
        <div class="panel-header">
          <div class="toolbar" style="width:100%">
            <input class="input" id="order-search" type="search" placeholder="Cari ID, pelanggan, layanan..." value="${V.escapeHtml(
              search || ""
            )}">
            <select class="select" id="order-filter" style="max-width:230px">
              ${["Semua", ...V.ORDER_STATUSES, "Dibatalkan"]
                .map(
                  (item) =>
                    `<option ${status === item ? "selected" : ""}>${V.escapeHtml(item)}</option>`
                )
                .join("")}
            </select>
          </div>
        </div>
        <div class="table-wrap" id="orders-table">
          ${
            orders.length
              ? `<table><thead><tr><th>ID</th><th>Pelanggan</th><th>Layanan</th><th>Harga</th><th>Status</th><th>Aksi</th></tr></thead>
                <tbody>${orders
                  .map(
                    (order) => `<tr>
                      <td><strong>${order.id}</strong><br><small class="muted">${V.formatDate(
                        order.createdAt
                      )}</small></td>
                      <td>${V.escapeHtml(customerName(order.customerId))}</td>
                      <td>${V.escapeHtml(serviceName(order.serviceId))}</td>
                      <td>${V.formatCurrency(order.price)}</td>
                      <td>${statusBadge(order.status)}</td>
                      <td><button class="btn btn-sm" data-action="order-detail" data-id="${
                        order.id
                      }">Detail</button></td>
                    </tr>`
                  )
                  .join("")}</tbody></table>`
              : `<div class="empty-state"><strong>Pesanan tidak ditemukan</strong>Ubah pencarian atau filter status.</div>`
          }
        </div>
      </section>
    `;
  }

  function orderDetail(orderId) {
    const order = V.getOrders().find((item) => item.id === orderId);
    if (!order) return;
    const fields = Object.entries(order.data || {})
      .filter(([, value]) => value !== "")
      .map(
        ([key, value]) =>
          `<div><span class="muted">${V.escapeHtml(
            V.getFormFields().find((field) => field.id === key)?.label || key
          )}</span><br><strong>${V.escapeHtml(value)}</strong></div>`
      )
      .join("");
    const statuses = [...V.ORDER_STATUSES, "Dibatalkan"];
    openModal(`
      <div class="modal-header"><div><h2>${order.id}</h2>${statusBadge(
        order.status
      )}</div><button class="icon-btn" data-action="close-modal">×</button></div>
      <div class="form-grid">
        <div><span class="muted">Pelanggan</span><br><strong>${V.escapeHtml(
          customerName(order.customerId)
        )}</strong></div>
        <div><span class="muted">Layanan</span><br><strong>${V.escapeHtml(
          serviceName(order.serviceId)
        )}</strong></div>
        <div><span class="muted">Harga</span><br><strong>${V.formatCurrency(
          order.price
        )}</strong></div>
        <div><span class="muted">Dibuat</span><br><strong>${V.formatDate(
          order.createdAt,
          true
        )}</strong></div>
        ${fields}
      </div>
      <div class="form-group" style="margin-top:20px">
        <label for="detail-status">Ubah status</label>
        <select class="select" id="detail-status">${statuses
          .map(
            (status) =>
              `<option ${status === order.status ? "selected" : ""}>${V.escapeHtml(status)}</option>`
          )
          .join("")}</select>
      </div>
      <div class="modal-actions">
        ${
          order.status === "Menunggu"
            ? `<button class="btn btn-primary" data-action="accept-order" data-id="${order.id}">Terima</button>`
            : ""
        }
        ${
          !["Selesai", "Dibatalkan"].includes(order.status)
            ? `<button class="btn btn-danger" data-action="cancel-order" data-id="${order.id}">Batalkan</button>`
            : ""
        }
        <button class="btn btn-primary" data-action="save-order-status" data-id="${
          order.id
        }">Simpan Status</button>
      </div>
    `);
  }

  function renderCustomers(search) {
    const query = String(search || "").toLowerCase();
    const customers = V.getCustomers().filter((customer) =>
      `${customer.name} ${customer.email} ${customer.phone}`.toLowerCase().includes(query)
    );
    return `
      <div class="page-heading"><div><h2>Data pelanggan</h2><p>Profil dan aktivitas pelanggan terdaftar.</p></div></div>
      <section class="panel">
        <div class="panel-header"><input class="input" id="customer-search" type="search" placeholder="Cari nama, email, atau nomor HP..." value="${V.escapeHtml(
          search || ""
        )}"></div>
        <div class="panel-body">
          <div class="customer-grid">
            ${
              customers.length
                ? customers
                    .map((customer) => {
                      const orders = V.getOrders(customer.id);
                      const completed = orders.filter((order) => order.status === "Selesai").length;
                      return `<article class="entity-card">
                        <div class="entity-icon">♙</div>
                        <h3>${V.escapeHtml(customer.name)}</h3>
                        <p>${V.escapeHtml(customer.email)}</p><p>${V.escapeHtml(
                          customer.phone || "-"
                        )}</p>
                        <div class="card-actions"><span class="badge info">${orders.length} pesanan</span><span class="badge success">${completed} selesai</span></div>
                      </article>`;
                    })
                    .join("")
                : `<div class="empty-state"><strong>Pelanggan tidak ditemukan</strong>Coba kata pencarian lain.</div>`
            }
          </div>
        </div>
      </section>
    `;
  }

  function renderServices() {
    const services = V.getServices();
    return `
      <div class="page-heading">
        <div><h2>Layanan bisnis</h2><p>Layanan aktif langsung tersedia di aplikasi customer.</p></div>
        <button class="btn btn-primary" data-action="new-service">+ Tambah layanan</button>
      </div>
      <div class="service-grid">
        ${services
          .map(
            (service) => `<article class="entity-card">
              <div class="entity-icon">${V.escapeHtml(service.icon)}</div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
                <h3>${V.escapeHtml(service.name)}</h3>
                <span class="badge ${service.active ? "success" : "muted"}">${
                  service.active ? "Aktif" : "Nonaktif"
                }</span>
              </div>
              <p>${V.escapeHtml(service.description)}</p>
              <strong>${V.formatCurrency(service.price)}</strong>
              <div class="card-actions">
                <button class="btn btn-sm" data-action="edit-service" data-id="${
                  service.id
                }">Edit</button>
                <button class="btn btn-sm" data-action="toggle-service" data-id="${
                  service.id
                }">${service.active ? "Nonaktifkan" : "Aktifkan"}</button>
                <button class="btn btn-sm btn-danger" data-action="delete-service" data-id="${
                  service.id
                }">Hapus</button>
              </div>
            </article>`
          )
          .join("")}
      </div>
    `;
  }

  function serviceForm(service) {
    const item = service || { name: "", description: "", price: 10000, icon: "✨", active: true };
    openModal(`
      <div class="modal-header"><h2>${service ? "Edit" : "Tambah"} layanan</h2><button class="icon-btn" data-action="close-modal">×</button></div>
      <form id="service-form" data-id="${item.id || ""}">
        <div class="form-grid">
          <div class="form-group"><label>Nama</label><input class="input" name="name" required value="${V.escapeHtml(
            item.name
          )}"></div>
          <div class="form-group"><label>Icon / emoji</label><input class="input" name="icon" required value="${V.escapeHtml(
            item.icon
          )}"></div>
          <div class="form-group full"><label>Deskripsi</label><textarea class="textarea" name="description" required>${V.escapeHtml(
            item.description
          )}</textarea></div>
          <div class="form-group"><label>Harga tetap</label><input class="input" name="price" type="number" min="0" required value="${
            item.price
          }"></div>
          <div class="form-group"><label>Status</label><select class="select" name="active"><option value="true" ${
            item.active ? "selected" : ""
          }>Aktif</option><option value="false" ${
            !item.active ? "selected" : ""
          }>Nonaktif</option></select></div>
        </div>
        <div class="modal-actions"><button type="button" class="btn" data-action="close-modal">Batal</button><button class="btn btn-primary" type="submit">Simpan</button></div>
      </form>
    `);
  }

  function renderPrice() {
    const settings = V.getSettings();
    return `
      <div class="page-heading"><div><h2>Sistem harga</h2><p>Pilih harga tetap per layanan atau perhitungan berdasarkan jarak.</p></div></div>
      <section class="panel"><div class="panel-body">
        <form id="price-form">
          <div class="form-group"><label>Mode harga</label>
            <select class="select" id="pricing-mode" name="pricingMode">
              <option value="fixed" ${settings.pricingMode === "fixed" ? "selected" : ""}>Harga Tetap</option>
              <option value="distance" ${
                settings.pricingMode === "distance" ? "selected" : ""
              }>Berdasarkan Jarak</option>
            </select>
          </div>
          <div id="distance-fields" class="form-grid" ${
            settings.pricingMode === "fixed" ? 'style="display:none"' : ""
          }>
            <div class="form-group"><label>Harga dasar</label><input class="input" name="basePrice" type="number" min="0" value="${
              settings.basePrice
            }"></div>
            <div class="form-group"><label>Tarif per KM</label><input class="input" name="perKmPrice" type="number" min="0" value="${
              settings.perKmPrice
            }"></div>
          </div>
          <p class="form-help">Contoh 5 KM: ${V.formatCurrency(
            Number(settings.basePrice) + 5 * Number(settings.perKmPrice)
          )}. Harga tetap diatur pada halaman Layanan.</p>
          <button class="btn btn-primary" type="submit">Simpan pengaturan harga</button>
        </form>
      </div></section>
    `;
  }

  function renderFormSettings() {
    const fields = V.getFormFields();
    return `
      <div class="page-heading">
        <div><h2>Form pesanan</h2><p>Atur field yang akan dilihat customer saat memesan.</p></div>
        <button class="btn btn-primary" data-action="new-field">+ Field custom</button>
      </div>
      <section class="panel"><div class="panel-body" id="form-fields-list">
        ${fields
          .map(
            (field) => `<div class="field-row">
              <div><strong>${V.escapeHtml(field.label)}</strong><small>${V.escapeHtml(
                field.type
              )}${field.required ? " • wajib" : " • opsional"}${
                field.system ? " • bawaan" : " • custom"
              }</small></div>
              <label class="switch" title="Aktifkan field"><input type="checkbox" data-field-active="${
                field.id
              }" ${field.active ? "checked" : ""}><span></span></label>
              ${
                field.system
                  ? ""
                  : `<button class="btn btn-sm btn-danger" data-action="delete-field" data-id="${field.id}">Hapus</button>`
              }
            </div>`
          )
          .join("")}
      </div></section>
    `;
  }

  function customFieldForm() {
    openModal(`
      <div class="modal-header"><h2>Tambah field custom</h2><button class="icon-btn" data-action="close-modal">×</button></div>
      <form id="custom-field-form">
        <div class="form-group"><label>Label field</label><input class="input" name="label" required placeholder="Contoh: Warna pilihan"></div>
        <div class="form-group"><label>Tipe input</label><select class="select" name="type"><option value="text">Teks</option><option value="number">Angka</option><option value="textarea">Teks panjang</option><option value="date">Tanggal</option></select></div>
        <div class="form-group"><label><input type="checkbox" name="required"> Wajib diisi</label></div>
        <div class="modal-actions"><button type="button" class="btn" data-action="close-modal">Batal</button><button class="btn btn-primary" type="submit">Tambah</button></div>
      </form>
    `);
  }

  function renderRatings() {
    const ratings = V.getRatings();
    const average = ratings.length
      ? (ratings.reduce((sum, rating) => sum + rating.stars, 0) / ratings.length).toFixed(1)
      : "0.0";
    return `
      <div class="page-heading"><div><h2>Rating pelanggan</h2><p>Rata-rata ${average} dari ${
      ratings.length
    } ulasan.</p></div><span class="badge warning">★ ${average}</span></div>
      <div class="rating-grid">
        ${
          ratings.length
            ? ratings
                .map(
                  (rating) => `<article class="entity-card">
                    <div style="color:#e5a50a;font-size:20px">${"★".repeat(
                      rating.stars
                    )}${"☆".repeat(5 - rating.stars)}</div>
                    <p>“${V.escapeHtml(rating.review || "Tanpa ulasan") }”</p>
                    <h4>${V.escapeHtml(customerName(rating.customerId))}</h4>
                    <p>${rating.orderId} • ${V.formatDate(rating.createdAt)}</p>
                  </article>`
                )
                .join("")
            : `<div class="empty-state"><strong>Belum ada rating</strong>Rating pesanan selesai akan tampil di sini.</div>`
        }
      </div>
    `;
  }

  function renderNotifications() {
    const notifications = V.getNotifications("admin");
    return `
      <div class="page-heading"><div><h2>Pusat notifikasi</h2><p>Pembaruan pesanan dan rating terbaru.</p></div>
        <button class="btn" data-action="read-notifications">Tandai semua dibaca</button></div>
      <section class="panel"><div class="panel-body">
        ${
          notifications.length
            ? notifications
                .map(
                  (item) => `<div class="notification-item ${item.read ? "read" : ""}">
                    <span class="notification-dot"></span><div><strong>${V.escapeHtml(
                      item.message
                    )}</strong><br><small class="muted">${V.formatDate(item.createdAt, true)}</small></div>
                  </div>`
                )
                .join("")
            : `<div class="empty-state"><strong>Tidak ada notifikasi</strong>Pembaruan baru akan tampil di sini.</div>`
        }
      </div></section>
    `;
  }

  function renderBranding() {
    const settings = V.getSettings();
    return `
      <div class="page-heading"><div><h2>Branding dinamis</h2><p>Perubahan nama, logo, dan warna langsung diterapkan ke customer.</p></div></div>
      <section class="panel"><div class="panel-body">
        <form id="branding-form">
          <div class="form-grid">
            <div class="form-group"><label>Nama bisnis</label><input class="input" name="businessName" required value="${V.escapeHtml(
              settings.businessName
            )}"></div>
            <div class="form-group"><label>Warna utama</label><input class="input" name="primaryColor" type="color" value="${V.escapeHtml(
              settings.primaryColor
            )}"></div>
            <div class="form-group full"><label>Logo</label><div class="logo-preview" id="logo-preview">${
              settings.logo
                ? `<img src="${settings.logo}" alt="Logo preview">`
                : `<strong>${V.escapeHtml((settings.businessName || "V").slice(0, 1))}</strong>`
            }</div><input class="input" id="logo-input" type="file" accept="image/*" style="margin-top:10px"><input type="hidden" name="logo" value="${
              settings.logo || ""
            }"><small class="form-help">File disimpan sebagai Data URL di LocalStorage untuk demo Stage 1.</small></div>
          </div>
          <button class="btn btn-primary" type="submit">Simpan branding</button>
        </form>
      </div></section>
    `;
  }

  function renderBusiness() {
    const settings = V.getSettings();
    return `
      <div class="page-heading"><div><h2>Informasi bisnis</h2><p>Kontak dan profil yang digunakan VELORA.</p></div></div>
      <section class="panel"><div class="panel-body">
        <form id="business-form">
          <div class="form-grid">
            <div class="form-group"><label>Nomor bisnis</label><input class="input" name="businessPhone" value="${V.escapeHtml(
              settings.businessPhone
            )}"></div>
            <div class="form-group"><label>Email bisnis</label><input class="input" type="email" name="businessEmail" value="${V.escapeHtml(
              settings.businessEmail
            )}"></div>
            <div class="form-group full"><label>Alamat bisnis</label><textarea class="textarea" name="businessAddress">${V.escapeHtml(
              settings.businessAddress
            )}</textarea></div>
            <div class="form-group full"><label>Informasi bisnis</label><textarea class="textarea" name="businessInfo">${V.escapeHtml(
              settings.businessInfo
            )}</textarea></div>
          </div><button class="btn btn-primary" type="submit">Simpan informasi</button>
        </form>
      </div></section>
    `;
  }

  function renderSettings() {
    const theme = V.read(V.KEYS.theme, "light");
    return `
      <div class="page-heading"><div><h2>Pengaturan aplikasi</h2><p>Tema, informasi bisnis, dan data demo.</p></div></div>
      <section class="panel"><div class="panel-body">
        <div class="field-row"><div><strong>Tema tampilan</strong><small>Gunakan mode terang atau gelap di semua halaman.</small></div>
          <button class="btn" data-action="theme">${theme === "dark" ? "Gunakan Light" : "Gunakan Dark"}</button></div>
        <div class="field-row"><div><strong>Informasi bisnis</strong><small>Nomor, email, alamat, dan deskripsi bisnis.</small></div>
          <a class="btn" href="business.html">Kelola</a></div>
        <div class="field-row"><div><strong>Reset Demo Data</strong><small>Kembalikan akun, layanan, pesanan, rating, dan pengaturan awal.</small></div>
          <button class="btn btn-danger" data-action="reset-data">Reset</button></div>
      </div></section>
    `;
  }

  function pageMarkup(page) {
    const renderers = {
      dashboard: renderDashboard,
      orders: () => renderOrders("", "Semua"),
      customers: () => renderCustomers(""),
      services: renderServices,
      price: renderPrice,
      form: renderFormSettings,
      ratings: renderRatings,
      notifications: renderNotifications,
      branding: renderBranding,
      business: renderBusiness,
      settings: renderSettings
    };
    return (renderers[page] || renderDashboard)();
  }

  function openModal(markup) {
    const modal = document.getElementById("admin-modal");
    document.getElementById("admin-modal-card").innerHTML = markup;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    const modal = document.getElementById("admin-modal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  function refresh() {
    const page = currentPage();
    document.getElementById("page-content").innerHTML = pageMarkup(page);
    V.applyBranding();
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const target = event.target.closest("[data-action]");
      if (!target) {
        if (event.target.id === "admin-modal") closeModal();
        return;
      }
      const { action, id } = target.dataset;
      if (action === "toggle-sidebar") {
        document.getElementById("admin-sidebar").classList.toggle("open");
        document.getElementById("sidebar-overlay").classList.toggle("open");
      } else if (action === "close-sidebar") {
        document.getElementById("admin-sidebar").classList.remove("open");
        document.getElementById("sidebar-overlay").classList.remove("open");
      } else if (action === "logout") {
        V.logout("admin");
        window.location.href = "index.html";
      } else if (action === "theme") {
        V.toggleTheme();
        if (currentPage() === "settings") refresh();
      } else if (action === "close-modal") {
        closeModal();
      } else if (action === "order-detail") {
        orderDetail(id);
      } else if (action === "accept-order") {
        V.updateOrderStatus(id, "Diterima");
        closeModal();
        refresh();
        V.toast("Pesanan diterima.", "success");
      } else if (action === "cancel-order") {
        if (V.confirmAction(`Batalkan pesanan ${id}?`)) {
          V.updateOrderStatus(id, "Dibatalkan");
          closeModal();
          refresh();
          V.toast("Pesanan dibatalkan.", "success");
        }
      } else if (action === "save-order-status") {
        V.updateOrderStatus(id, document.getElementById("detail-status").value);
        closeModal();
        refresh();
        V.toast("Status pesanan diperbarui.", "success");
      } else if (action === "new-service") {
        serviceForm();
      } else if (action === "edit-service") {
        serviceForm(V.getServices().find((service) => service.id === id));
      } else if (action === "toggle-service") {
        const service = V.getServices().find((item) => item.id === id);
        V.saveService({ ...service, active: !service.active });
        refresh();
      } else if (action === "delete-service") {
        if (V.confirmAction("Hapus layanan ini?")) {
          const result = V.deleteService(id);
          if (!result.ok) V.toast(result.message, "error");
          else {
            refresh();
            V.toast("Layanan dihapus.", "success");
          }
        }
      } else if (action === "new-field") {
        customFieldForm();
      } else if (action === "delete-field") {
        if (V.confirmAction("Hapus field custom ini?")) {
          V.saveFormFields(V.getFormFields().filter((field) => field.id !== id));
          refresh();
        }
      } else if (action === "read-notifications") {
        V.markNotificationsRead("admin");
        refresh();
      } else if (action === "reset-data") {
        if (V.confirmAction("Semua perubahan demo akan dihapus. Lanjutkan?")) {
          V.resetDemoData();
          window.location.href = "index.html";
        }
      }
    });

    document.addEventListener("input", (event) => {
      if (event.target.id === "order-search") {
        const value = event.target.value;
        const filter = document.getElementById("order-filter").value;
        document.getElementById("page-content").innerHTML = renderOrders(value, filter);
        document.getElementById("order-search").focus();
        document.getElementById("order-search").setSelectionRange(value.length, value.length);
      } else if (event.target.id === "customer-search") {
        const value = event.target.value;
        document.getElementById("page-content").innerHTML = renderCustomers(value);
        document.getElementById("customer-search").focus();
        document.getElementById("customer-search").setSelectionRange(value.length, value.length);
      }
    });

    document.addEventListener("change", (event) => {
      if (event.target.id === "order-filter") {
        document.getElementById("page-content").innerHTML = renderOrders(
          document.getElementById("order-search").value,
          event.target.value
        );
      } else if (event.target.id === "pricing-mode") {
        document.getElementById("distance-fields").style.display =
          event.target.value === "distance" ? "grid" : "none";
      } else if (event.target.matches("[data-field-active]")) {
        const fields = V.getFormFields().map((field) =>
          field.id === event.target.dataset.fieldActive
            ? { ...field, active: event.target.checked }
            : field
        );
        V.saveFormFields(fields);
        V.toast("Form pesanan diperbarui.", "success");
      } else if (event.target.id === "logo-input") {
        const file = event.target.files[0];
        if (!file) return;
        if (file.size > 1_500_000) {
          V.toast("Ukuran logo maksimal 1,5 MB.", "error");
          event.target.value = "";
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          document.querySelector('#branding-form [name="logo"]').value = reader.result;
          document.getElementById(
            "logo-preview"
          ).innerHTML = `<img src="${reader.result}" alt="Logo preview">`;
        };
        reader.readAsDataURL(file);
      }
    });

    document.addEventListener("submit", (event) => {
      if (event.target.id === "service-form") {
        event.preventDefault();
        const data = new FormData(event.target);
        V.saveService({
          id: event.target.dataset.id || undefined,
          name: data.get("name"),
          icon: data.get("icon"),
          description: data.get("description"),
          price: data.get("price"),
          active: data.get("active") === "true"
        });
        closeModal();
        refresh();
        V.toast("Layanan disimpan.", "success");
      } else if (event.target.id === "price-form") {
        event.preventDefault();
        const data = new FormData(event.target);
        V.saveSettings({
          pricingMode: data.get("pricingMode"),
          basePrice: Number(data.get("basePrice")) || 0,
          perKmPrice: Number(data.get("perKmPrice")) || 0
        });
        V.toast("Pengaturan harga disimpan.", "success");
        refresh();
      } else if (event.target.id === "custom-field-form") {
        event.preventDefault();
        const data = new FormData(event.target);
        const label = String(data.get("label")).trim();
        V.saveFormFields([
          ...V.getFormFields(),
          {
            id: `custom_${Date.now()}`,
            label,
            type: data.get("type"),
            active: true,
            required: data.get("required") === "on",
            system: false
          }
        ]);
        closeModal();
        refresh();
        V.toast("Field custom ditambahkan.", "success");
      } else if (event.target.id === "branding-form") {
        event.preventDefault();
        const data = new FormData(event.target);
        V.saveSettings({
          businessName: String(data.get("businessName")).trim(),
          primaryColor: data.get("primaryColor"),
          logo: data.get("logo")
        });
        V.applyBranding();
        V.toast("Branding diterapkan.", "success");
      } else if (event.target.id === "business-form") {
        event.preventDefault();
        const data = new FormData(event.target);
        V.saveSettings({
          businessPhone: String(data.get("businessPhone")).trim(),
          businessEmail: String(data.get("businessEmail")).trim(),
          businessAddress: String(data.get("businessAddress")).trim(),
          businessInfo: String(data.get("businessInfo")).trim()
        });
        V.toast("Informasi bisnis disimpan.", "success");
      }
    });
  }

  function mount() {
    const user = V.currentUser("admin");
    if (!user) {
      if (!document.getElementById("admin-login")) window.location.replace("index.html");
      return;
    }
    const login = document.getElementById("admin-login");
    if (login) login.hidden = true;
    const app = document.getElementById("admin-app");
    if (!app) return;
    app.hidden = false;
    app.innerHTML = shellMarkup(currentPage());
    document.getElementById("page-content").innerHTML = pageMarkup(currentPage());
    V.applyBranding();
  }

  window.AdminApp = { mount, refresh, openModal, closeModal };
  bindEvents();
  document.addEventListener("DOMContentLoaded", mount);
})();
