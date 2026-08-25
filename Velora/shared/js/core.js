(function () {
  "use strict";

  const KEYS = {
    users: "velora_users",
    sessions: "velora_sessions",
    orders: "velora_orders",
    services: "velora_services",
    settings: "velora_settings",
    formFields: "velora_form_fields",
    ratings: "velora_ratings",
    notifications: "velora_notifications",
    theme: "velora_theme"
  };

  const ORDER_STATUSES = [
    "Menunggu",
    "Diterima",
    "Diproses",
    "Persiapan Pengantaran",
    "Dalam Perjalanan",
    "Selesai"
  ];

  const uid = (prefix) =>
    `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const now = () => new Date().toISOString();
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const read = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value === null ? clone(fallback) : JSON.parse(value);
    } catch (error) {
      console.warn(`VELORA could not read ${key}`, error);
      return clone(fallback);
    }
  };
  const write = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("velora:data", { detail: { key, value } }));
    return value;
  };

  const seedData = {
    users: [
      {
        id: "USR-ADMIN",
        role: "admin",
        name: "Administrator VELORA",
        email: "admin@velora.app",
        password: "admin123",
        phone: "0812-0000-0000",
        avatar: ""
      },
      {
        id: "USR-001",
        role: "customer",
        name: "Alya Putri",
        email: "customer@velora.app",
        password: "customer123",
        phone: "0812-1111-1111",
        avatar: ""
      },
      {
        id: "USR-002",
        role: "customer",
        name: "Bima Saputra",
        email: "bima@velora.app",
        password: "customer123",
        phone: "0812-2222-2222",
        avatar: ""
      },
      {
        id: "USR-003",
        role: "customer",
        name: "Citra Lestari",
        email: "citra@velora.app",
        password: "customer123",
        phone: "0812-3333-3333",
        avatar: ""
      }
    ],
    services: [
      {
        id: "SRV-001",
        name: "Delivery",
        description: "Antar barang cepat dan aman ke lokasi tujuan.",
        price: 10000,
        icon: "🚚",
        active: true
      },
      {
        id: "SRV-002",
        name: "Pickup",
        description: "Penjemputan barang dari lokasi pilihan Anda.",
        price: 12000,
        icon: "📦",
        active: true
      },
      {
        id: "SRV-003",
        name: "Kurir",
        description: "Kurir fleksibel untuk dokumen dan kebutuhan harian.",
        price: 15000,
        icon: "🛵",
        active: true
      },
      {
        id: "SRV-004",
        name: "Jasa Custom",
        description: "Layanan yang dapat disesuaikan dengan kebutuhan bisnis.",
        price: 20000,
        icon: "✨",
        active: true
      }
    ],
    settings: {
      businessName: "VELORA",
      businessPhone: "0812-0000-0000",
      businessEmail: "hello@velora.app",
      businessAddress: "Indonesia",
      businessInfo: "Layanan bisnis, delivery, dan jasa custom yang fleksibel.",
      primaryColor: "#5b5bd6",
      logo: "",
      pricingMode: "fixed",
      basePrice: 5000,
      perKmPrice: 2000
    },
    formFields: [
      { id: "name", label: "Nama", type: "text", active: true, required: true, system: true },
      { id: "phone", label: "Nomor HP", type: "tel", active: true, required: true, system: true },
      { id: "address", label: "Alamat", type: "textarea", active: true, required: true, system: true },
      { id: "pickup", label: "Lokasi Pickup", type: "text", active: true, required: true, system: true },
      { id: "destination", label: "Lokasi Tujuan", type: "text", active: true, required: true, system: true },
      { id: "itemType", label: "Jenis Barang", type: "text", active: true, required: false, system: true },
      { id: "quantity", label: "Jumlah", type: "number", active: true, required: false, system: true },
      { id: "notes", label: "Catatan", type: "textarea", active: true, required: false, system: true }
    ],
    orders: [
      {
        id: "VLR-000001",
        customerId: "USR-001",
        serviceId: "SRV-001",
        status: "Menunggu",
        price: 10000,
        distance: 0,
        data: {
          name: "Alya Putri",
          phone: "0812-1111-1111",
          address: "Jl. Melati No. 10",
          pickup: "Pasar Kota",
          destination: "Jl. Melati No. 10",
          itemType: "Makanan",
          quantity: "1",
          notes: "Hubungi saat tiba"
        },
        createdAt: "2026-08-20T08:00:00.000Z",
        updatedAt: "2026-08-20T08:00:00.000Z"
      },
      {
        id: "VLR-000002",
        customerId: "USR-002",
        serviceId: "SRV-002",
        status: "Diterima",
        price: 12000,
        distance: 0,
        data: {
          name: "Bima Saputra",
          phone: "0812-2222-2222",
          address: "Jl. Kenanga No. 3",
          pickup: "Kantor Bima",
          destination: "Gudang Selatan",
          itemType: "Dokumen",
          quantity: "2",
          notes: ""
        },
        createdAt: "2026-08-21T09:30:00.000Z",
        updatedAt: "2026-08-21T10:00:00.000Z"
      },
      {
        id: "VLR-000003",
        customerId: "USR-003",
        serviceId: "SRV-003",
        status: "Diproses",
        price: 15000,
        distance: 0,
        data: {
          name: "Citra Lestari",
          phone: "0812-3333-3333",
          address: "Jl. Mawar No. 8",
          pickup: "Toko Citra",
          destination: "Komplek Harmoni",
          itemType: "Paket",
          quantity: "3",
          notes: "Mudah pecah"
        },
        createdAt: "2026-08-22T11:00:00.000Z",
        updatedAt: "2026-08-22T11:30:00.000Z"
      },
      {
        id: "VLR-000004",
        customerId: "USR-001",
        serviceId: "SRV-004",
        status: "Dalam Perjalanan",
        price: 28000,
        distance: 0,
        data: {
          name: "Alya Putri",
          phone: "0812-1111-1111",
          address: "Jl. Melati No. 10",
          pickup: "Studio Utama",
          destination: "Kafe Tengah",
          itemType: "Dekorasi",
          quantity: "1",
          notes: "Sebelum pukul 16.00"
        },
        createdAt: "2026-08-23T07:00:00.000Z",
        updatedAt: "2026-08-23T08:20:00.000Z"
      },
      {
        id: "VLR-000005",
        customerId: "USR-002",
        serviceId: "SRV-001",
        status: "Selesai",
        price: 10000,
        distance: 0,
        data: {
          name: "Bima Saputra",
          phone: "0812-2222-2222",
          address: "Jl. Kenanga No. 3",
          pickup: "Restoran Rasa",
          destination: "Jl. Kenanga No. 3",
          itemType: "Makanan",
          quantity: "1",
          notes: ""
        },
        createdAt: "2026-08-18T12:00:00.000Z",
        updatedAt: "2026-08-18T13:00:00.000Z"
      }
    ],
    ratings: [
      {
        id: "RTG-001",
        orderId: "VLR-000005",
        customerId: "USR-002",
        stars: 5,
        review: "Pelayanan cepat dan ramah.",
        createdAt: "2026-08-18T14:00:00.000Z"
      },
      {
        id: "RTG-002",
        orderId: "VLR-000004",
        customerId: "USR-001",
        stars: 4,
        review: "Informasi status sangat membantu.",
        createdAt: "2026-08-23T09:00:00.000Z"
      }
    ],
    notifications: [
      {
        id: "NTF-001",
        role: "admin",
        userId: null,
        message: "Pesanan baru VLR-000001 dibuat.",
        read: false,
        createdAt: "2026-08-20T08:00:00.000Z"
      },
      {
        id: "NTF-002",
        role: "customer",
        userId: "USR-001",
        message: "Pesanan VLR-000004 sedang dalam perjalanan.",
        read: false,
        createdAt: "2026-08-23T08:20:00.000Z"
      }
    ]
  };

  function seed(force) {
    if (force) {
      Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
    }
    if (!localStorage.getItem(KEYS.users)) write(KEYS.users, seedData.users);
    if (!localStorage.getItem(KEYS.sessions)) {
      write(KEYS.sessions, { admin: null, customer: null });
    }
    if (!localStorage.getItem(KEYS.orders)) write(KEYS.orders, seedData.orders);
    if (!localStorage.getItem(KEYS.services)) write(KEYS.services, seedData.services);
    if (!localStorage.getItem(KEYS.settings)) write(KEYS.settings, seedData.settings);
    if (!localStorage.getItem(KEYS.formFields)) write(KEYS.formFields, seedData.formFields);
    if (!localStorage.getItem(KEYS.ratings)) write(KEYS.ratings, seedData.ratings);
    if (!localStorage.getItem(KEYS.notifications)) {
      write(KEYS.notifications, seedData.notifications);
    }
    if (!localStorage.getItem(KEYS.theme)) write(KEYS.theme, "light");
  }

  function getUsers() {
    return read(KEYS.users, []);
  }

  function getSessions() {
    return read(KEYS.sessions, { admin: null, customer: null });
  }

  function currentUser(role) {
    const session = getSessions()[role];
    if (!session) return null;
    return getUsers().find((user) => user.id === session.userId && user.role === role) || null;
  }

  function loginUser(email, password, role) {
    const user = getUsers().find(
      (item) =>
        item.role === role &&
        item.email.toLowerCase() === String(email).trim().toLowerCase() &&
        item.password === password
    );
    if (!user) return { ok: false, message: "Email atau password salah." };
    const sessions = getSessions();
    sessions[role] = { userId: user.id, createdAt: now() };
    write(KEYS.sessions, sessions);
    return { ok: true, user: clone(user) };
  }

  function registerUser(payload) {
    const users = getUsers();
    const email = String(payload.email || "").trim().toLowerCase();
    if (users.some((user) => user.email.toLowerCase() === email)) {
      return { ok: false, message: "Email sudah terdaftar." };
    }
    const user = {
      id: uid("USR"),
      role: "customer",
      name: String(payload.name || "").trim(),
      email,
      password: String(payload.password || ""),
      phone: String(payload.phone || "").trim(),
      avatar: ""
    };
    users.push(user);
    write(KEYS.users, users);
    return loginUser(user.email, user.password, "customer");
  }

  function logout(role) {
    const sessions = getSessions();
    sessions[role] = null;
    write(KEYS.sessions, sessions);
  }

  function requireRole(role, loginPath) {
    const user = currentUser(role);
    if (!user) {
      window.location.replace(loginPath);
      return null;
    }
    return user;
  }

  function updateUser(userId, updates) {
    const users = getUsers();
    const index = users.findIndex((user) => user.id === userId);
    if (index < 0) return null;
    users[index] = {
      ...users[index],
      ...updates,
      id: users[index].id,
      role: users[index].role,
      email: String(updates.email || users[index].email).trim().toLowerCase()
    };
    write(KEYS.users, users);
    return clone(users[index]);
  }

  function getServices(activeOnly) {
    const services = read(KEYS.services, []);
    return activeOnly ? services.filter((service) => service.active) : services;
  }

  function saveService(payload) {
    const services = getServices();
    const index = services.findIndex((service) => service.id === payload.id);
    const service = {
      id: payload.id || uid("SRV"),
      name: String(payload.name || "").trim(),
      description: String(payload.description || "").trim(),
      price: Math.max(0, Number(payload.price) || 0),
      icon: String(payload.icon || "✨").trim() || "✨",
      active: payload.active !== false
    };
    if (index >= 0) services[index] = service;
    else services.push(service);
    write(KEYS.services, services);
    return clone(service);
  }

  function deleteService(serviceId) {
    const inUse = getOrders().some((order) => order.serviceId === serviceId);
    if (inUse) return { ok: false, message: "Layanan digunakan oleh pesanan dan tidak dapat dihapus." };
    write(
      KEYS.services,
      getServices().filter((service) => service.id !== serviceId)
    );
    return { ok: true };
  }

  function getOrders(customerId) {
    const orders = read(KEYS.orders, []);
    return customerId ? orders.filter((order) => order.customerId === customerId) : orders;
  }

  function nextOrderId() {
    const highest = getOrders().reduce((max, order) => {
      const number = Number(String(order.id).replace("VLR-", ""));
      return Number.isFinite(number) ? Math.max(max, number) : max;
    }, 0);
    return `VLR-${String(highest + 1).padStart(6, "0")}`;
  }

  function addNotification(role, message, userId) {
    const notifications = read(KEYS.notifications, []);
    const notification = {
      id: uid("NTF"),
      role,
      userId: userId || null,
      message,
      read: false,
      createdAt: now()
    };
    notifications.unshift(notification);
    write(KEYS.notifications, notifications);
    return notification;
  }

  function createOrder(payload) {
    const orders = getOrders();
    const order = {
      id: nextOrderId(),
      customerId: payload.customerId,
      serviceId: payload.serviceId,
      status: "Menunggu",
      price: Math.max(0, Number(payload.price) || 0),
      distance: Math.max(0, Number(payload.distance) || 0),
      data: clone(payload.data || {}),
      createdAt: now(),
      updatedAt: now()
    };
    orders.unshift(order);
    write(KEYS.orders, orders);
    addNotification("admin", `Pesanan baru ${order.id} dibuat.`);
    addNotification("customer", `Pesanan ${order.id} berhasil dibuat.`, order.customerId);
    return clone(order);
  }

  function updateOrderStatus(orderId, status) {
    const allowed = [...ORDER_STATUSES, "Dibatalkan"];
    if (!allowed.includes(status)) return null;
    const orders = getOrders();
    const index = orders.findIndex((order) => order.id === orderId);
    if (index < 0) return null;
    orders[index] = { ...orders[index], status, updatedAt: now() };
    write(KEYS.orders, orders);
    const messages = {
      Menunggu: "menunggu konfirmasi",
      Diterima: "telah diterima",
      Diproses: "sedang diproses",
      "Persiapan Pengantaran": "sedang disiapkan untuk pengantaran",
      "Dalam Perjalanan": "sedang dalam perjalanan",
      Selesai: "telah selesai",
      Dibatalkan: "telah dibatalkan"
    };
    addNotification(
      "customer",
      `Pesanan ${orderId} ${messages[status]}.`,
      orders[index].customerId
    );
    return clone(orders[index]);
  }

  function getCustomers() {
    return getUsers().filter((user) => user.role === "customer");
  }

  function getSettings() {
    return read(KEYS.settings, seedData.settings);
  }

  function saveSettings(updates) {
    return write(KEYS.settings, { ...getSettings(), ...updates });
  }

  function getFormFields(activeOnly) {
    const fields = read(KEYS.formFields, []);
    return activeOnly ? fields.filter((field) => field.active) : fields;
  }

  function saveFormFields(fields) {
    return write(KEYS.formFields, fields);
  }

  function getRatings() {
    return read(KEYS.ratings, []);
  }

  function submitRating(orderId, customerId, stars, review) {
    const order = getOrders().find(
      (item) => item.id === orderId && item.customerId === customerId
    );
    if (!order || order.status !== "Selesai") {
      return { ok: false, message: "Rating hanya tersedia untuk pesanan selesai." };
    }
    const ratings = getRatings();
    if (ratings.some((rating) => rating.orderId === orderId)) {
      return { ok: false, message: "Pesanan ini sudah diberi rating." };
    }
    ratings.unshift({
      id: uid("RTG"),
      orderId,
      customerId,
      stars: Math.min(5, Math.max(1, Number(stars) || 1)),
      review: String(review || "").trim(),
      createdAt: now()
    });
    write(KEYS.ratings, ratings);
    addNotification("admin", `Rating baru diterima untuk pesanan ${orderId}.`);
    return { ok: true };
  }

  function getNotifications(role, userId) {
    return read(KEYS.notifications, []).filter(
      (item) => item.role === role && (!item.userId || item.userId === userId)
    );
  }

  function markNotificationsRead(role, userId) {
    const notifications = read(KEYS.notifications, []).map((item) =>
      item.role === role && (!item.userId || item.userId === userId)
        ? { ...item, read: true }
        : item
    );
    write(KEYS.notifications, notifications);
  }

  function calculatePrice(service, distance) {
    const settings = getSettings();
    if (settings.pricingMode === "distance") {
      return Math.max(0, Number(settings.basePrice) || 0) +
        Math.max(0, Number(distance) || 0) * Math.max(0, Number(settings.perKmPrice) || 0);
    }
    return Math.max(0, Number(service && service.price) || 0);
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(Number(value) || 0);
  }

  function formatDate(value, includeTime) {
    if (!value) return "-";
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      ...(includeTime ? { timeStyle: "short" } : {})
    }).format(new Date(value));
  }

  function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value == null ? "" : String(value);
    return element.innerHTML;
  }

  function getOrderStatusMeta(status) {
    const map = {
      Menunggu: { className: "warning", icon: "⏳" },
      Diterima: { className: "info", icon: "✓" },
      Diproses: { className: "info", icon: "⚙" },
      "Persiapan Pengantaran": { className: "info", icon: "📦" },
      "Dalam Perjalanan": { className: "primary", icon: "🛵" },
      Selesai: { className: "success", icon: "✓" },
      Dibatalkan: { className: "danger", icon: "×" }
    };
    return map[status] || { className: "muted", icon: "•" };
  }

  function getOrderTimeline(status) {
    if (status === "Dibatalkan") {
      return ORDER_STATUSES.map((item, index) => ({
        label: item,
        state: index === 0 ? "complete" : "pending"
      })).concat({ label: "Dibatalkan", state: "cancelled" });
    }
    const current = ORDER_STATUSES.indexOf(status);
    return ORDER_STATUSES.map((item, index) => ({
      label: item === "Menunggu" ? "Pesanan Dibuat" : item,
      state: index < current ? "complete" : index === current ? "current" : "pending"
    }));
  }

  function setTheme(theme) {
    const value = theme === "dark" ? "dark" : "light";
    write(KEYS.theme, value);
    document.documentElement.dataset.theme = value;
    document.querySelectorAll("[data-theme-label]").forEach((element) => {
      element.textContent = value === "dark" ? "Mode terang" : "Mode gelap";
    });
    return value;
  }

  function toggleTheme() {
    return setTheme(read(KEYS.theme, "light") === "dark" ? "light" : "dark");
  }

  function applyBranding() {
    const settings = getSettings();
    document.documentElement.style.setProperty("--primary", settings.primaryColor || "#5b5bd6");
    document.querySelectorAll("[data-business-name]").forEach((element) => {
      element.textContent = settings.businessName || "VELORA";
    });
    document.querySelectorAll("[data-business-logo]").forEach((element) => {
      if (settings.logo) {
        element.innerHTML = `<img src="${settings.logo}" alt="${escapeHtml(
          settings.businessName
        )}">`;
      } else {
        element.innerHTML = `<span>${escapeHtml(
          (settings.businessName || "V").slice(0, 1).toUpperCase()
        )}</span>`;
      }
    });
    document.title = document.title.replace("VELORA", settings.businessName || "VELORA");
  }

  function toast(message, type) {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const item = document.createElement("div");
    item.className = `toast ${type || "info"}`;
    item.textContent = message;
    container.appendChild(item);
    requestAnimationFrame(() => item.classList.add("show"));
    setTimeout(() => {
      item.classList.remove("show");
      setTimeout(() => item.remove(), 220);
    }, 2800);
  }

  function confirmAction(message) {
    return window.confirm(message);
  }

  function resetDemoData() {
    seed(true);
    return true;
  }

  seed(false);
  setTheme(read(KEYS.theme, "light"));
  document.addEventListener("DOMContentLoaded", applyBranding);
  window.addEventListener("storage", () => window.location.reload());

  const Velora = {
    KEYS,
    ORDER_STATUSES,
    seed,
    read,
    write,
    getUsers,
    currentUser,
    loginUser,
    registerUser,
    logout,
    requireRole,
    updateUser,
    getServices,
    saveService,
    deleteService,
    getOrders,
    createOrder,
    updateOrderStatus,
    getCustomers,
    getSettings,
    saveSettings,
    getFormFields,
    saveFormFields,
    getRatings,
    submitRating,
    getNotifications,
    markNotificationsRead,
    addNotification,
    calculatePrice,
    formatCurrency,
    formatDate,
    escapeHtml,
    getOrderStatusMeta,
    getOrderTimeline,
    setTheme,
    toggleTheme,
    applyBranding,
    toast,
    confirmAction,
    resetDemoData
  };

  window.Velora = Velora;
  [
    "loginUser",
    "registerUser",
    "getOrders",
    "createOrder",
    "updateOrderStatus",
    "getServices",
    "saveService",
    "deleteService",
    "getCustomers",
    "saveSettings",
    "submitRating",
    "getNotifications"
  ].forEach((name) => {
    window[name] = Velora[name];
  });
})();
