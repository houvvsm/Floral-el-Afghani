/* ==========================================================================
   Floral El Afghani — Standalone Alive Admin Panel (100% Frontend)
   Zero backend calls. Persists demo state in localStorage with instant reset.
   ========================================================================== */

(function () {
  const STORE_KEY = "fea_standalone_admin_v1";

  const STATUS_LABELS = {
    pending: "En attente",
    confirmed: "Confirmée",
    shipped: "Expédiée",
    delivered: "Livrée",
    cancelled: "Annulée"
  };

  function buildInitialState() {
    const baseProducts = (window.FEA_PRODUCTS || []).map((p, idx) => ({
      id: p.id,
      name: p.name,
      type: p.category === "diffuseur" ? "diffuseur" : "parfum",
      category: p.category === "diffuseur" ? p.subCategory || "maison" : p.category,
      price: p.price,
      format: p.format,
      stock: idx === 3 ? 4 : idx === 7 ? 3 : 22 + idx * 2,
      image: p.image,
      status: "published"
    }));

    const now = Date.now();
    const orders = [
      {
        id: "ord-1",
        number: "EA-2026-0014",
        customer: { name: "Youssef Berrada", phone: "0661448820", city: "Casablanca", address: "Bd Anfa, Maarif" },
        items: [{ name: "Tom Ford 30ml", qty: 2, price: 100 }, { name: "Diffuseur Voiture Ananas", qty: 1, price: 49 }],
        deliveryFee: 0,
        total: 249,
        status: "pending",
        createdAt: new Date(now - 3600000 * 2).toISOString(),
        history: [{ status: "pending", at: new Date(now - 3600000 * 2).toISOString(), note: "Commande créée via boutique" }]
      },
      {
        id: "ord-2",
        number: "EA-2026-0013",
        customer: { name: "Salma Kabbaj", phone: "0670112233", city: "Rabat", address: "Av. Fal Ould Oumeir, Agdal" },
        items: [{ name: "Coffret Sur-Mesure (3×30ml)", qty: 1, price: 250 }],
        deliveryFee: 0,
        total: 250,
        status: "confirmed",
        createdAt: new Date(now - 3600000 * 7).toISOString(),
        history: [
          { status: "pending", at: new Date(now - 3600000 * 7).toISOString(), note: "Commande créée" },
          { status: "confirmed", at: new Date(now - 3600000 * 5).toISOString(), note: "Confirmée par WhatsApp" }
        ]
      },
      {
        id: "ord-3",
        number: "EA-2026-0012",
        customer: { name: "Amine Rahmani", phone: "0655889911", city: "Marrakech", address: "Guéliz, Rue de la Liberté" },
        items: [{ name: "Dior Intense 30ml", qty: 1, price: 100 }, { name: "Diffuseur Bureau Vanille", qty: 2, price: 49 }],
        deliveryFee: 40,
        total: 238,
        status: "shipped",
        createdAt: new Date(now - 86400000).toISOString(),
        history: [
          { status: "pending", at: new Date(now - 86400000).toISOString(), note: "Commande créée" },
          { status: "confirmed", at: new Date(now - 72000000).toISOString(), note: "Validée" },
          { status: "shipped", at: new Date(now - 43200000).toISOString(), note: "Remise au livreur" }
        ]
      },
      {
        id: "ord-4",
        number: "EA-2026-0011",
        customer: { name: "Nadia Tazi", phone: "0612987654", city: "Casablanca", address: "Ain Diab" },
        items: [{ name: "Coco Mademoiselle 30ml", qty: 1, price: 100 }, { name: "J’adore 30ml", qty: 1, price: 100 }],
        deliveryFee: 20,
        total: 220,
        status: "delivered",
        createdAt: new Date(now - 86400000 * 2).toISOString(),
        history: [
          { status: "pending", at: new Date(now - 86400000 * 2).toISOString(), note: "Commande créée" },
          { status: "delivered", at: new Date(now - 86400000).toISOString(), note: "Livrée et encaissée" }
        ]
      }
    ];

    const logs = [
      { id: "l-1", at: new Date(now - 3600000 * 5).toISOString(), action: "status_change", actor: "Admin Maarif", details: "EA-2026-0013 → Confirmée" },
      { id: "l-2", at: new Date(now - 43200000).toISOString(), action: "status_change", actor: "Admin Maarif", details: "EA-2026-0012 → Expédiée" },
      { id: "l-3", at: new Date(now - 86400000).toISOString(), action: "login", actor: "Admin Maarif", details: "Session ouverte" }
    ];

    const settings = {
      whatsapp: "212701131304",
      email: "contact@parfumierelafghani.com",
      freeThreshold: 300,
      casaFee: 20,
      otherFee: 40
    };

    const chart = [
      { day: "Lun", dh: 640, orders: 3 },
      { day: "Mar", dh: 920, orders: 4 },
      { day: "Mer", dh: 780, orders: 3 },
      { day: "Jeu", dh: 1250, orders: 5 },
      { day: "Ven", dh: 1480, orders: 6 },
      { day: "Sam", dh: 1890, orders: 8 },
      { day: "Dim", dh: 957, orders: 4 }
    ];

    return { products: baseProducts, orders, logs, settings, chart };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    const fresh = buildInitialState();
    localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
    return fresh;
  }

  let db = loadState();
  let activeTab = "dashboard";
  let prodFilter = "all";
  let prodSearch = "";
  let orderFilter = "all";
  let orderSearch = "";
  let logFilter = "all";

  function save() {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  }

  function addLog(action, details) {
    db.logs.unshift({
      id: `l-${Date.now()}`,
      at: new Date().toISOString(),
      action,
      actor: "Admin Maarif",
      details
    });
  }

  function toast(msg) {
    const el = document.getElementById("adminToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__admToastT);
    window.__admToastT = setTimeout(() => el.classList.remove("show"), 2500);
  }

  function fmtDate(iso) {
    return new Date(iso).toLocaleString("fr-MA", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  }

  function esc(str) {
    return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function updateSidebarCounts() {
    document.getElementById("cntProd").textContent = db.products.length;
    document.getElementById("cntOrd").textContent = db.orders.filter((o) => o.status === "pending").length;
    document.getElementById("cntLog").textContent = db.logs.length;
  }

  function render() {
    updateSidebarCounts();
    document.querySelectorAll(".admin-nav-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === activeTab));

    const titles = {
      dashboard: "Tableau de bord",
      products: "Catalogue Produits",
      orders: "Gestion des Commandes",
      customers: "Répertoire Clients",
      logs: "Journaux d'activité",
      settings: "Paramètres Boutique"
    };
    document.getElementById("pageTitle").textContent = titles[activeTab] || "Administration";

    const view = document.getElementById("adminView");
    if (activeTab === "dashboard") renderDashboard(view);
    else if (activeTab === "products") renderProducts(view);
    else if (activeTab === "orders") renderOrders(view);
    else if (activeTab === "customers") renderCustomers(view);
    else if (activeTab === "logs") renderLogs(view);
    else if (activeTab === "settings") renderSettings(view);
  }

  function renderDashboard(view) {
    const pending = db.orders.filter((o) => o.status === "pending").length;
    const revenue = db.orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
    const lowStock = db.products.filter((p) => p.stock <= 6);
    const maxDh = Math.max(...db.chart.map((c) => c.dh), 1);

    view.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">Commandes Actives</span>
          <strong class="kpi-value">${db.orders.length}</strong>
          <span class="kpi-sub">+2 aujourd'hui</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">En Attente</span>
          <strong class="kpi-value">${pending}</strong>
          <span class="kpi-sub" style="color:#e3bc67;">À confirmer WhatsApp</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Revenu Brut</span>
          <strong class="kpi-value">${revenue} DH</strong>
          <span class="kpi-sub">Paiement à la livraison</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Stock Faible</span>
          <strong class="kpi-value">${lowStock.length}</strong>
          <span class="kpi-sub" style="color:${lowStock.length ? "#e57373" : "#6ecf8d"};">${lowStock.length ? "Réassort conseillé" : "Stock sain"}</span>
        </div>
      </div>

      <div class="dash-split">
        <div class="admin-panel">
          <div class="admin-panel-head">
            <h2>Activité des 7 derniers jours</h2>
            <span class="eyebrow">Revenu (DH)</span>
          </div>
          <div class="chart-bars">
            ${db.chart
              .map(
                (c) => `
              <div class="chart-col">
                <div class="chart-bar" style="height:${Math.round((c.dh / maxDh) * 100)}%;" data-tip="${c.dh} DH · ${c.orders} cmd"></div>
                <span class="chart-day">${c.day}</span>
              </div>
            `
              )
              .join("")}
          </div>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head">
            <h2>Alertes Stock</h2>
            <span class="eyebrow">≤ 6 unités</span>
          </div>
          ${
            lowStock.length
              ? `<div style="display:grid; gap:10px;">
                  ${lowStock
                    .map(
                      (p) => `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07);">
                      <div>
                        <strong style="font-size:0.86rem; display:block;">${esc(p.name)}</strong>
                        <small style="color:#e57373;">Reste ${p.stock} unités</small>
                      </div>
                      <button type="button" class="filter-pill" data-restock="${esc(p.id)}">+10</button>
                    </div>
                  `
                    )
                    .join("")}
                </div>`
              : `<p style="color:#a39e93; margin:0;">Aucune alerte de stock.</p>`
          }
        </div>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <h2>Dernières Commandes</h2>
          <button type="button" class="filter-pill" id="goOrdersBtn">Tout voir →</button>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Réf.</th><th>Client</th><th>Ville</th><th>Total</th><th>Statut</th></tr></thead>
            <tbody>
              ${db.orders
                .slice(0, 4)
                .map(
                  (o) => `
                <tr>
                  <td><strong>${esc(o.number)}</strong></td>
                  <td>${esc(o.customer.name)}</td>
                  <td>${esc(o.customer.city)}</td>
                  <td><strong style="color:#e3bc67;">${o.total} DH</strong></td>
                  <td><span class="st-badge st-${o.status}">${STATUS_LABELS[o.status]}</span></td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    view.querySelectorAll("[data-restock]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const prod = db.products.find((p) => p.id === btn.dataset.restock);
        if (!prod) return;
        prod.stock += 10;
        addLog("restock", `${prod.name} (+10 unités → ${prod.stock})`);
        save();
        toast(`+10 unités ajoutées à ${prod.name}`);
        render();
      })
    );

    document.getElementById("goOrdersBtn")?.addEventListener("click", () => {
      activeTab = "orders";
      render();
    });
  }

  function renderProducts(view) {
    const filtered = db.products.filter((p) => {
      if (prodFilter !== "all" && p.type !== prodFilter && p.category !== prodFilter) return false;
      if (prodSearch && !p.name.toLowerCase().includes(prodSearch.toLowerCase())) return false;
      return true;
    });

    view.innerHTML = `
      <div class="admin-toolbar">
        <div class="filter-pills">
          ${[
            ["all", "Tout"],
            ["homme", "Homme"],
            ["femme", "Femme"],
            ["diffuseur", "Diffuseurs"]
          ]
            .map(([k, lbl]) => `<button type="button" class="filter-pill ${prodFilter === k ? "is-active" : ""}" data-pf="${k}">${lbl}</button>`)
            .join("")}
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <input type="search" id="pSearchIn" class="arch-input" style="border-radius:0px;" placeholder="Rechercher un produit..." value="${esc(prodSearch)}" />
          <button type="button" class="btn-sharp-gold" id="newProdBtn">+ Nouveau produit</button>
        </div>
      </div>

      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>
            ${filtered
              .map(
                (p) => `
              <tr>
                <td>
                  <div class="prod-cell">
                    <img src="../${esc(p.image)}" alt="${esc(p.name)}" />
                    <div><strong>${esc(p.name)}</strong><div style="font-size:0.74rem; color:#a39e93;">${esc(p.format)}</div></div>
                  </div>
                </td>
                <td style="text-transform:capitalize;">${esc(p.category)}</td>
                <td><strong style="color:#e3bc67;">${p.price} DH</strong></td>
                <td style="color:${p.stock <= 6 ? "#e57373" : "#f5f3ef"};">${p.stock}</td>
                <td><button type="button" class="st-badge st-${p.status}" style="background:none; cursor:pointer;" data-toggle-st="${esc(p.id)}">${p.status === "published" ? "Publié" : "Brouillon"}</button></td>
                <td>
                  <div style="display:flex; gap:8px;">
                    <button type="button" class="filter-pill" data-edit-prod="${esc(p.id)}">Modifier</button>
                    <button type="button" class="filter-pill" style="color:#e57373; border-color:rgba(229,115,115,0.4);" data-del-prod="${esc(p.id)}">Suppr.</button>
                  </div>
                </td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    view.querySelectorAll("[data-pf]").forEach((b) =>
      b.addEventListener("click", () => {
        prodFilter = b.dataset.pf;
        render();
      })
    );
    document.getElementById("pSearchIn").addEventListener("input", (e) => {
      prodSearch = e.target.value;
      render();
    });
    document.getElementById("newProdBtn").addEventListener("click", () => openProductDrawer(null));
    view.querySelectorAll("[data-edit-prod]").forEach((b) =>
      b.addEventListener("click", () => openProductDrawer(db.products.find((p) => p.id === b.dataset.editProd)))
    );
    view.querySelectorAll("[data-toggle-st]").forEach((b) =>
      b.addEventListener("click", () => {
        const p = db.products.find((x) => x.id === b.dataset.toggleSt);
        if (!p) return;
        p.status = p.status === "published" ? "draft" : "published";
        addLog("update", `${p.name} → ${p.status}`);
        save();
        render();
      })
    );
    view.querySelectorAll("[data-del-prod]").forEach((b) =>
      b.addEventListener("click", () => {
        const p = db.products.find((x) => x.id === b.dataset.delProd);
        if (!p || !confirm(`Supprimer "${p.name}" ?`)) return;
        db.products = db.products.filter((x) => x.id !== p.id);
        addLog("delete", `Produit supprimé : ${p.name}`);
        save();
        toast("Produit supprimé");
        render();
      })
    );
  }

  function renderOrders(view) {
    const filtered = db.orders.filter((o) => {
      if (orderFilter !== "all" && o.status !== orderFilter) return false;
      if (orderSearch) {
        const q = orderSearch.toLowerCase();
        if (!o.number.toLowerCase().includes(q) && !o.customer.phone.includes(q) && !o.customer.name.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    view.innerHTML = `
      <div class="admin-toolbar">
        <div class="filter-pills">
          ${["all", "pending", "confirmed", "shipped", "delivered", "cancelled"]
            .map((k) => `<button type="button" class="filter-pill ${orderFilter === k ? "is-active" : ""}" data-of="${k}">${k === "all" ? "Toutes" : STATUS_LABELS[k]}</button>`)
            .join("")}
        </div>
        <input type="search" id="oSearchIn" class="arch-input" style="border-radius:0px;" placeholder="Réf., nom ou téléphone..." value="${esc(orderSearch)}" />
      </div>

      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Réf.</th><th>Client</th><th>Téléphone</th><th>Ville</th><th>Total</th><th>Statut</th><th>Action</th></tr></thead>
          <tbody>
            ${filtered
              .map(
                (o) => `
              <tr>
                <td><strong>${esc(o.number)}</strong></td>
                <td>${esc(o.customer.name)}</td>
                <td>${esc(o.customer.phone)}</td>
                <td>${esc(o.customer.city)}</td>
                <td><strong style="color:#e3bc67;">${o.total} DH</strong></td>
                <td><span class="st-badge st-${o.status}">${STATUS_LABELS[o.status]}</span></td>
                <td><button type="button" class="filter-pill" data-open-ord="${esc(o.id)}">Gérer</button></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    view.querySelectorAll("[data-of]").forEach((b) =>
      b.addEventListener("click", () => {
        orderFilter = b.dataset.of;
        render();
      })
    );
    document.getElementById("oSearchIn").addEventListener("input", (e) => {
      orderSearch = e.target.value;
      render();
    });
    view.querySelectorAll("[data-open-ord]").forEach((b) =>
      b.addEventListener("click", () => openOrderDrawer(db.orders.find((o) => o.id === b.dataset.openOrd)))
    );
  }

  function renderCustomers(view) {
    const map = new Map();
    for (const o of db.orders) {
      const k = o.customer.phone;
      if (!map.has(k)) {
        map.set(k, { name: o.customer.name, phone: k, city: o.customer.city, count: 1, spent: o.total });
      } else {
        const c = map.get(k);
        c.count += 1;
        c.spent += o.total;
      }
    }
    const list = Array.from(map.values());

    view.innerHTML = `
      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Client</th><th>Téléphone</th><th>Ville</th><th>Commandes</th><th>Total Dépensé</th></tr></thead>
          <tbody>
            ${list
              .map(
                (c) => `
              <tr>
                <td><strong>${esc(c.name)}</strong></td>
                <td>${esc(c.phone)}</td>
                <td>${esc(c.city)}</td>
                <td>${c.count}</td>
                <td><strong style="color:#e3bc67;">${c.spent} DH</strong></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderLogs(view) {
    const filtered = db.logs.filter((l) => logFilter === "all" || l.action === logFilter);
    view.innerHTML = `
      <div class="admin-toolbar">
        <div class="filter-pills">
          ${[
            ["all", "Tout"],
            ["status_change", "Statuts"],
            ["create", "Créations"],
            ["update", "Mises à jour"],
            ["restock", "Réassort"]
          ]
            .map(([k, lbl]) => `<button type="button" class="filter-pill ${logFilter === k ? "is-active" : ""}" data-lf="${k}">${lbl}</button>`)
            .join("")}
        </div>
        <button type="button" class="btn-sharp-gold" id="exportCsvBtn">Exporter CSV</button>
      </div>

      <div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Date</th><th>Acteur</th><th>Action</th><th>Détails</th></tr></thead>
          <tbody>
            ${filtered.map((l) => `<tr><td>${fmtDate(l.at)}</td><td>${esc(l.actor)}</td><td><span class="st-badge st-confirmed">${esc(l.action)}</span></td><td>${esc(l.details)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
    `;

    view.querySelectorAll("[data-lf]").forEach((b) =>
      b.addEventListener("click", () => {
        logFilter = b.dataset.lf;
        render();
      })
    );

    document.getElementById("exportCsvBtn").addEventListener("click", () => {
      const csv = ["id,at,actor,action,details"]
        .concat(db.logs.map((l) => [l.id, l.at, l.actor, l.action, l.details].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")))
        .join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
      a.download = "floral-el-afghani-logs.csv";
      a.click();
      toast("Journaux exportés en CSV");
    });
  }

  function renderSettings(view) {
    const s = db.settings;
    view.innerHTML = `
      <div class="admin-panel" style="max-width:540px;">
        <form id="settingsForm" style="display:grid; gap:14px;">
          <div>
            <label class="kpi-label" style="display:block; margin-bottom:6px;">Numéro WhatsApp</label>
            <input id="sWa" class="arch-input" style="width:100%; border-radius:0px;" value="${esc(s.whatsapp)}" required />
          </div>
          <div>
            <label class="kpi-label" style="display:block; margin-bottom:6px;">E-mail Boutique</label>
            <input id="sMail" class="arch-input" style="width:100%; border-radius:0px;" type="email" value="${esc(s.email)}" required />
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
            <div>
              <label class="kpi-label" style="display:block; margin-bottom:6px;">Livraison Casablanca (DH)</label>
              <input id="sCasa" class="arch-input" style="width:100%; border-radius:0px;" type="number" value="${s.casaFee}" required />
            </div>
            <div>
              <label class="kpi-label" style="display:block; margin-bottom:6px;">Autres Villes (DH)</label>
              <input id="sOther" class="arch-input" style="width:100%; border-radius:0px;" type="number" value="${s.otherFee}" required />
            </div>
          </div>
          <div>
            <label class="kpi-label" style="display:block; margin-bottom:6px;">Seuil Livraison Gratuite (DH)</label>
            <input id="sFree" class="arch-input" style="width:100%; border-radius:0px;" type="number" value="${s.freeThreshold}" required />
          </div>
          <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:6px;">
            <button type="submit" class="btn-sharp-gold">Enregistrer</button>
            <button type="button" id="resetDemoBtn" class="filter-pill">Réinitialiser données démo</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById("settingsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      db.settings = {
        whatsapp: document.getElementById("sWa").value.trim(),
        email: document.getElementById("sMail").value.trim(),
        casaFee: Number(document.getElementById("sCasa").value),
        otherFee: Number(document.getElementById("sOther").value),
        freeThreshold: Number(document.getElementById("sFree").value)
      };
      addLog("update", "Paramètres boutique mis à jour");
      save();
      toast("Paramètres enregistrés");
    });

    document.getElementById("resetDemoBtn").addEventListener("click", () => {
      localStorage.removeItem(STORE_KEY);
      db = loadState();
      toast("Données démo réinitialisées");
      render();
    });
  }

  /* ---------- Slide-Over Drawers ---------- */
  function openDrawer(html) {
    document.getElementById("adminDrawerBody").innerHTML = html;
    document.getElementById("drawerBackdrop").classList.add("open");
    document.getElementById("adminDrawer").classList.add("open");
  }

  function closeDrawer() {
    document.getElementById("drawerBackdrop").classList.remove("open");
    document.getElementById("adminDrawer").classList.remove("open");
  }

  function openProductDrawer(prod) {
    const p = prod || {
      id: "",
      name: "",
      type: "parfum",
      category: "homme",
      price: 100,
      format: "Eau de Parfum · 30 ml",
      stock: 25,
      image: "../assets/perfume-homme.jpg",
      status: "published"
    };

    openDrawer(`
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
        <h2 style="font-family:var(--font-serif); margin:0;">${p.id ? "Modifier le produit" : "Nouveau produit"}</h2>
        <button type="button" class="filter-pill" id="drCloseBtn">✕</button>
      </div>
      <form id="prodForm" style="display:grid; gap:14px;">
        <div><label class="kpi-label">Nom *</label><input id="pfName" class="arch-input" style="width:100%; border-radius:0px; margin-top:6px;" value="${esc(p.name)}" required /></div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <label class="kpi-label">Type</label>
            <select id="pfType" class="arch-input" style="width:100%; border-radius:0px; margin-top:6px;">
              <option value="parfum" ${p.type === "parfum" ? "selected" : ""}>Parfum</option>
              <option value="diffuseur" ${p.type === "diffuseur" ? "selected" : ""}>Diffuseur</option>
            </select>
          </div>
          <div>
            <label class="kpi-label">Catégorie</label>
            <select id="pfCat" class="arch-input" style="width:100%; border-radius:0px; margin-top:6px;">
              <option value="homme" ${p.category === "homme" ? "selected" : ""}>Homme</option>
              <option value="femme" ${p.category === "femme" ? "selected" : ""}>Femme</option>
              <option value="maison" ${p.category === "maison" ? "selected" : ""}>Maison</option>
              <option value="bureau" ${p.category === "bureau" ? "selected" : ""}>Bureau</option>
              <option value="voiture" ${p.category === "voiture" ? "selected" : ""}>Voiture</option>
            </select>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div><label class="kpi-label">Prix (DH)</label><input id="pfPrice" type="number" class="arch-input" style="width:100%; border-radius:0px; margin-top:6px;" value="${p.price}" required /></div>
          <div><label class="kpi-label">Stock</label><input id="pfStock" type="number" class="arch-input" style="width:100%; border-radius:0px; margin-top:6px;" value="${p.stock}" required /></div>
        </div>
        <div><label class="kpi-label">Format</label><input id="pfFmt" class="arch-input" style="width:100%; border-radius:0px; margin-top:6px;" value="${esc(p.format)}" /></div>
        <button type="submit" class="btn-sharp-gold" style="margin-top:8px;">Enregistrer</button>
      </form>
    `);

    document.getElementById("drCloseBtn").addEventListener("click", closeDrawer);
    document.getElementById("prodForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const next = {
        id: p.id || `prod-${Date.now()}`,
        name: document.getElementById("pfName").value.trim(),
        type: document.getElementById("pfType").value,
        category: document.getElementById("pfCat").value,
        price: Number(document.getElementById("pfPrice").value),
        stock: Number(document.getElementById("pfStock").value),
        format: document.getElementById("pfFmt").value.trim(),
        image: p.type === "diffuseur" ? "../assets/diffuser.jpg" : p.image,
        status: p.status || "published"
      };
      if (p.id) {
        const idx = db.products.findIndex((x) => x.id === p.id);
        if (idx > -1) db.products[idx] = next;
        addLog("update", `Produit modifié : ${next.name}`);
      } else {
        db.products.unshift(next);
        addLog("create", `Nouveau produit : ${next.name}`);
      }
      save();
      closeDrawer();
      toast("Produit enregistré");
      render();
    });
  }

  function openOrderDrawer(o) {
    if (!o) return;
    const waNum = o.customer.phone.replace(/^0/, "212");
    openDrawer(`
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
        <h2 style="font-family:var(--font-serif); margin:0;">${esc(o.number)}</h2>
        <button type="button" class="filter-pill" id="drCloseBtn">✕</button>
      </div>
      <p style="margin:0 0 4px;"><strong>${esc(o.customer.name)}</strong> · ${esc(o.customer.phone)}</p>
      <p style="color:#a39e93; margin:0 0 14px; font-size:0.86rem;">${esc(o.customer.address)}, ${esc(o.customer.city)}</p>
      <a href="https://wa.me/${waNum}" target="_blank" rel="noopener" class="filter-pill" style="display:inline-block; margin-bottom:18px; border-color:#e3bc67; color:#e3bc67;">Contacter sur WhatsApp →</a>

      <div style="border-top:1px solid rgba(255,255,255,0.08); padding-top:14px; margin-bottom:16px;">
        <span class="kpi-label">Articles</span>
        <ul style="padding-left:18px; margin:8px 0; color:#d9cbb5;">
          ${o.items.map((i) => `<li>${esc(i.name)} × ${i.qty} — <strong>${i.price * i.qty} DH</strong></li>`).join("")}
        </ul>
        <p style="color:#e3bc67; font-weight:700; margin:8px 0 0;">Total : ${o.total} DH</p>
      </div>

      <form id="ordStatusForm" style="display:grid; gap:12px; padding-top:14px; border-top:1px solid rgba(255,255,255,0.08);">
        <label class="kpi-label">Changer le statut</label>
        <select id="nextOrdStatus" class="arch-input" style="width:100%; border-radius:0px;">
          ${Object.entries(STATUS_LABELS).map(([k, lbl]) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${lbl}</option>`).join("")}
        </select>
        <input id="ordNote" class="arch-input" style="width:100%; border-radius:0px;" placeholder="Note interne (optionnelle)..." />
        <button type="submit" class="btn-sharp-gold">Mettre à jour</button>
      </form>

      <div style="margin-top:20px; padding-top:14px; border-top:1px solid rgba(255,255,255,0.08);">
        <span class="kpi-label">Historique</span>
        <div class="fea-timeline">
          ${o.history.map((h) => `<div class="fea-timeline-item"><strong>${STATUS_LABELS[h.status]}</strong><small>${fmtDate(h.at)}</small>${h.note ? `<p style="margin:2px 0 0; font-size:0.82rem; color:#a39e93;">${esc(h.note)}</p>` : ""}</div>`).join("")}
        </div>
      </div>
    `);

    document.getElementById("drCloseBtn").addEventListener("click", closeDrawer);
    document.getElementById("ordStatusForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const nextSt = document.getElementById("nextOrdStatus").value;
      const note = document.getElementById("ordNote").value.trim();
      o.status = nextSt;
      o.history.push({ status: nextSt, at: new Date().toISOString(), note: note || `Statut passé à ${STATUS_LABELS[nextSt]}` });
      addLog("status_change", `${o.number} → ${STATUS_LABELS[nextSt]}`);
      save();
      closeDrawer();
      toast(`Statut mis à jour : ${STATUS_LABELS[nextSt]}`);
      render();
    });
  }

  /* ---------- Wire Global Events ---------- */
  document.querySelectorAll(".admin-nav-btn").forEach((btn) =>
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      document.getElementById("adminSidebar").classList.remove("open");
      render();
    })
  );

  document.getElementById("mobileAdminMenu")?.addEventListener("click", () => {
    document.getElementById("adminSidebar").classList.toggle("open");
  });

  document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });

  render();
})();
