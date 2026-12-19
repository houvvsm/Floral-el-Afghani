/* ==========================================================================
   FLORAL EL AFGHANI — Shared Multi-Page Chrome, Cart Drawer & i18n Engine
   ========================================================================== */

(function () {
  const PRODUCTS = window.FEA_PRODUCTS || [];
  const I18N = window.FEA_I18N || {};
  const pageName = location.pathname.split("/").pop() || "index.html";

  const state = {
    lang: localStorage.getItem("fea_lang") || "fr",
    cart: JSON.parse(localStorage.getItem("fea_cart") || "[]")
  };

  const langCallbacks = [];

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || (I18N.fr && I18N.fr[key]) || key;
  }

  function formatMAD(num) {
    return `${Number(num).toFixed(2).replace(".", ",")} MAD`;
  }

  function saveCart() {
    localStorage.setItem("fea_cart", JSON.stringify(state.cart));
  }

  function isActive(target) {
    return pageName === target ? "active" : "";
  }

  // Inject Top Strip + Centered-Logo Architectural Header
  function mountHeader() {
    const host = document.getElementById("site-header-mount");
    if (!host) return;
    host.innerHTML = `
      <div class="top-strip">
        <div class="wrap top-strip-inner" style="justify-content:flex-end;">
          <div class="lang-switch" role="group" aria-label="Language">
            <button type="button" class="lang-btn ${state.lang === "fr" ? "active" : ""}" data-lang="fr">FR</button>
            <button type="button" class="lang-btn ${state.lang === "en" ? "active" : ""}" data-lang="en">EN</button>
          </div>
        </div>
      </div>
      <header class="site-header" id="siteHeader">
        <div class="wrap header-inner">
          <a href="index.html" class="brand-left" aria-label="Floral El Afghani">
            <img src="../assets/logo.png" alt="Floral El Afghani" />
          </a>

          <nav class="nav-center" id="mobileNav" aria-label="Navigation">
            <a href="index.html" class="nav-link ${isActive("index.html")}" data-i18n="nav_home">${t("nav_home")}</a>
            <a href="shop.html" class="nav-link ${isActive("shop.html")}" data-i18n="nav_shop">${t("nav_shop")}</a>
            <a href="collections.html" class="nav-link ${isActive("collections.html")}" data-i18n="nav_collections">${t("nav_collections")}</a>
            <a href="maison.html" class="nav-link ${isActive("maison.html")}" data-i18n="nav_maison">${t("nav_maison")}</a>
            <a href="contact.html" class="nav-link ${isActive("contact.html")}" data-i18n="nav_contact">${t("nav_contact")}</a>
          </nav>

          <div class="nav-right">
            <button type="button" class="mobile-toggle" id="mobileMenuBtn">Menu</button>
            <button type="button" class="bag-trigger" id="openBagBtn">
              <span data-i18n="bag_label">${t("bag_label")}</span>
              <span class="bag-count" id="bagCount">0</span>
            </button>
          </div>
        </div>
      </header>
    `;
  }

  // Inject Architectural Footer
  function mountFooter() {
    const host = document.getElementById("site-footer-mount");
    if (!host) return;
    host.innerHTML = `
      <footer class="site-footer">
        <div class="wrap">
          <div class="footer-grid">
            <div class="footer-col">
              <a href="index.html" class="brand-center" style="justify-content:flex-start; margin-bottom:16px;">
                <img src="../assets/logo.png" alt="Floral El Afghani" style="height:40px;" />
              </a>
              <p style="color: var(--ink-soft); font-size:0.86rem; max-width:34ch; margin:0;" data-i18n="footer_desc">${t("footer_desc")}</p>
            </div>
            <div class="footer-col">
              <h4 data-i18n="footer_nav">${t("footer_nav")}</h4>
              <ul>
                <li><a href="index.html" data-i18n="nav_home">${t("nav_home")}</a></li>
                <li><a href="shop.html" data-i18n="nav_shop">${t("nav_shop")}</a></li>
                <li><a href="collections.html" data-i18n="nav_collections">${t("nav_collections")}</a></li>
                <li><a href="maison.html" data-i18n="nav_maison">${t("nav_maison")}</a></li>
                <li><a href="contact.html" data-i18n="nav_contact">${t("nav_contact")}</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4 data-i18n="footer_cats">${t("footer_cats")}</h4>
              <ul>
                <li><a href="shop.html?cat=homme" data-i18n="trip_homme_title">${t("trip_homme_title")}</a></li>
                <li><a href="shop.html?cat=femme" data-i18n="trip_femme_title">${t("trip_femme_title")}</a></li>
                <li><a href="shop.html?cat=diffuseur" data-i18n="trip_diff_title">${t("trip_diff_title")}</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4 data-i18n="footer_visit">${t("footer_visit")}</h4>
              <ul>
                <li>Maarif, Casablanca, Maroc</li>
                <li><a href="tel:+212701131304">+212 701 13 13 04</a></li>
                <li><a href="mailto:contact@parfumierelafghani.com">contact@parfumierelafghani.com</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© 2026 Floral El Afghani · Maarif, Casablanca</span>
            <span>MAD (د.م.)</span>
          </div>
        </div>
      </footer>
    `;
  }

  // Inject Bag Drawer, Checkout Modal & Toast
  function mountOverlays() {
    const div = document.createElement("div");
    div.innerHTML = `
      <div class="backdrop" id="feaBackdrop"></div>
      <aside class="bag-drawer" id="feaBagDrawer" aria-label="Bag">
        <div class="drawer-head">
          <h3 data-i18n="bag_title">${t("bag_title")}</h3>
          <button type="button" class="close-x" id="feaCloseBag">✕</button>
        </div>
        <div class="drawer-items" id="feaBagItems"></div>
        <div class="drawer-foot">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <span style="text-transform:uppercase; letter-spacing:0.16em; font-size:0.74rem; color:var(--ink-soft);" data-i18n="bag_subtotal">${t("bag_subtotal")}</span>
            <strong id="feaBagSubtotal" style="font-family:var(--font-display); font-size:1.5rem; color:var(--gold-bright);">0,00 MAD</strong>
          </div>
          <button type="button" class="btn-arch" style="width:100%;" id="feaCheckoutBtn" data-i18n="bag_checkout">${t("bag_checkout")}</button>
        </div>
      </aside>
      <div class="modal-wrap" id="feaCheckoutModal" role="dialog" aria-modal="true">
        <div class="modal-box">
          <div class="modal-head">
            <h3 data-i18n="co_title">${t("co_title")}</h3>
            <button type="button" class="close-x" id="feaCloseCo">✕</button>
          </div>
          <div class="modal-body" id="feaCheckoutBody"></div>
        </div>
      </div>
      <div class="toast" id="feaToast"></div>
    `;
    document.body.appendChild(div);
  }

  let toastTimer;
  function showToast(msg) {
    const el = document.getElementById("feaToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
  }

  function renderBag() {
    const countEl = document.getElementById("bagCount");
    const itemsEl = document.getElementById("feaBagItems");
    const subEl = document.getElementById("feaBagSubtotal");
    if (!countEl || !itemsEl || !subEl) return;

    const qtyTotal = state.cart.reduce((s, i) => s + i.qty, 0);
    countEl.textContent = qtyTotal;

    const subtotal = state.cart.reduce((s, i) => {
      if (i.customPrice) return s + i.customPrice * i.qty;
      const p = PRODUCTS.find((x) => x.id === i.id);
      return s + (p ? p.price * i.qty : 0);
    }, 0);
    subEl.textContent = formatMAD(subtotal);

    if (!state.cart.length) {
      itemsEl.innerHTML = `<p style="color:var(--ink-dim); text-align:center; padding:42px 0;">${t("bag_empty")}</p>`;
      return;
    }

    itemsEl.innerHTML = state.cart
      .map((item) => {
        const p = PRODUCTS.find((x) => x.id === item.id);
        const title = item.customTitle || (p ? p.name : "");
        const sub = item.customSub || (p ? p.format : "");
        const img = item.customImg || (p ? p.image : "../assets/hero-perfume.jpg");
        const unitPrice = item.customPrice || (p ? p.price : 0);
        const href = item.customPrice ? "index.html#coffret" : `product.html?id=${item.id}`;
        if (!title) return "";
        return `
          <div class="bag-item">
            <img src="${img}" alt="${title}" />
            <div>
              <div style="display:flex; justify-content:space-between; gap:8px;">
                <a href="${href}" style="font-family:var(--font-display); font-size:1.2rem;">${title}</a>
                <strong style="color:var(--gold-bright); font-size:0.88rem;">${formatMAD(unitPrice * item.qty)}</strong>
              </div>
              <div style="font-size:0.72rem; color:var(--ink-dim); margin:2px 0 10px;">${sub}</div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div class="qty-inline">
                  <button type="button" data-bag-minus="${item.id}">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-bag-plus="${item.id}">+</button>
                </div>
                <button type="button" data-bag-remove="${item.id}" style="background:none; border:none; color:var(--ink-dim); font-size:0.72rem; cursor:pointer; text-transform:uppercase; letter-spacing:0.12em;">${t("remove")}</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function addToCart(id, qty = 1) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    const hit = state.cart.find((i) => i.id === id && !i.customPrice);
    if (hit) hit.qty += qty;
    else state.cart.push({ id, qty });
    saveCart();
    renderBag();
    showToast(`${p.name} · ${t("toast_added")}`);
  }

  function addCustomPack(title, sub, price, img) {
    const id = `pack-${Date.now()}`;
    state.cart.push({
      id,
      qty: 1,
      customTitle: title,
      customSub: sub,
      customPrice: price,
      customImg: img || "../assets/hero-perfume.jpg"
    });
    saveCart();
    renderBag();
    openBag();
    showToast(`${title} · ${t("toast_added")}`);
  }

  function closeOverlays() {
    document.getElementById("feaBackdrop")?.classList.remove("open");
    document.getElementById("feaBagDrawer")?.classList.remove("open");
    document.getElementById("feaCheckoutModal")?.classList.remove("open");
  }

  function openBag() {
    closeOverlays();
    document.getElementById("feaBackdrop")?.classList.add("open");
    document.getElementById("feaBagDrawer")?.classList.add("open");
  }

  function openCheckout() {
    if (!state.cart.length) {
      showToast(t("bag_empty"));
      return;
    }
    closeOverlays();
    const body = document.getElementById("feaCheckoutBody");
    const subtotal = state.cart.reduce((s, i) => {
      if (i.customPrice) return s + i.customPrice * i.qty;
      const p = PRODUCTS.find((x) => x.id === i.id);
      return s + (p ? p.price * i.qty : 0);
    }, 0);

    body.innerHTML = `
      <form id="feaCoForm" style="display:grid; gap:14px;">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <label style="display:block; font-size:0.7rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--ink-soft); margin-bottom:6px;">${t("co_name")}</label>
            <input class="arch-input" style="width:100%;" required />
          </div>
          <div>
            <label style="display:block; font-size:0.7rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--ink-soft); margin-bottom:6px;">${t("co_phone")}</label>
            <input class="arch-input" style="width:100%;" type="tel" placeholder="+212 6..." required />
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <label style="display:block; font-size:0.7rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--ink-soft); margin-bottom:6px;">${t("co_city")}</label>
            <input class="arch-input" style="width:100%;" value="Casablanca" required />
          </div>
          <div>
            <label style="display:block; font-size:0.7rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--ink-soft); margin-bottom:6px;">${t("co_payment")}</label>
            <select class="arch-input" style="width:100%;">
              <option>${t("co_cod")}</option>
              <option>${t("co_card")}</option>
            </select>
          </div>
        </div>
        <div>
          <label style="display:block; font-size:0.7rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--ink-soft); margin-bottom:6px;">${t("co_address")}</label>
          <input class="arch-input" style="width:100%;" required />
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:12px; border-top:1px solid var(--line-subtle);">
          <span style="text-transform:uppercase; letter-spacing:0.16em; font-size:0.75rem; color:var(--ink-soft);">${t("bag_subtotal")}</span>
          <strong style="font-family:var(--font-display); font-size:1.45rem; color:var(--gold-bright);">${formatMAD(subtotal)}</strong>
        </div>
        <button type="submit" class="btn-arch" style="width:100%;">${t("co_confirm")}</button>
      </form>
    `;

    document.getElementById("feaCoForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.cart = [];
      saveCart();
      renderBag();
      body.innerHTML = `
        <div style="text-align:center; padding:20px 10px;">
          <div style="color:var(--gold); font-size:1.5rem; margin-bottom:10px;">◆</div>
          <h4 style="font-family:var(--font-display); font-size:1.9rem; font-weight:500; margin:0 0 10px; color:var(--gold-bright);">${t("co_done_title")}</h4>
          <p style="color:var(--ink-soft); margin:0 0 22px;">${t("co_done_desc")}</p>
          <button type="button" class="btn-arch btn-arch-ghost" id="feaCoDone">OK</button>
        </div>
      `;
      document.getElementById("feaCoDone").addEventListener("click", closeOverlays);
    });

    document.getElementById("feaBackdrop")?.classList.add("open");
    document.getElementById("feaCheckoutModal")?.classList.add("open");
  }

  function applyLang(lang) {
    state.lang = lang;
    localStorage.setItem("fea_lang", lang);
    document.documentElement.lang = lang;

    document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b.dataset.lang === lang));
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (I18N[lang]?.[k]) el.textContent = I18N[lang][k];
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const k = el.dataset.i18nHtml;
      if (I18N[lang]?.[k]) el.innerHTML = I18N[lang][k];
    });
    renderBag();
    langCallbacks.forEach((cb) => cb(lang));
  }

  function renderProductCard(p) {
    return `
      <article class="boutique-card reveal">
        <div class="card-visual">
          <a href="product.html?id=${p.id}" style="display:block; width:100%; height:100%;">
            <img src="${p.image}" alt="${p.name}" loading="lazy" />
          </a>
          <span class="card-index">${p.num}</span>
          <div class="card-hover-bar">
            <a href="product.html?id=${p.id}">${t("hover_view")}</a>
            <button type="button" data-quick-add="${p.id}">${t("hover_add")}</button>
          </div>
        </div>
        <div class="card-meta">
          <span class="card-cat">${p.format}</span>
          <h3 class="card-title"><a href="product.html?id=${p.id}">${p.name}</a></h3>
          <p class="card-chord">${p.chord[state.lang]}</p>
          <div class="card-price-row">
            <span>${formatMAD(p.price)}</span>
            <a href="product.html?id=${p.id}" style="font-size:0.68rem; letter-spacing:0.18em; text-transform:uppercase; color:var(--ink-soft);">→</a>
          </div>
        </div>
      </article>
    `;
  }

  function observeReveals() {
    document
      .querySelectorAll(".sec-head-row, .territory-card, .format-card, .review-card, .quiz-box, .club-card, .pack-tray-card")
      .forEach((el) => el.classList.add("reveal"));

    const els = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (entry.isIntersecting) {
            entry.target.style.transitionDelay = `${Math.min(idx * 65, 260)}ms`;
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
  }

  // Boot shared shell
  mountHeader();
  mountFooter();
  mountOverlays();
  applyLang(state.lang);

  // Global Events
  document.addEventListener("click", (e) => {
    const langBtn = e.target.closest(".lang-btn");
    if (langBtn) applyLang(langBtn.dataset.lang);

    const addBtn = e.target.closest("[data-quick-add]");
    if (addBtn) addToCart(addBtn.dataset.quickAdd, 1);

    const minus = e.target.closest("[data-bag-minus]");
    if (minus) {
      const idx = state.cart.findIndex((i) => i.id === minus.dataset.bagMinus);
      if (idx > -1) {
        state.cart[idx].qty -= 1;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        saveCart();
        renderBag();
      }
    }
    const plus = e.target.closest("[data-bag-plus]");
    if (plus) {
      const item = state.cart.find((i) => i.id === plus.dataset.bagPlus);
      if (item) {
        item.qty += 1;
        saveCart();
        renderBag();
      }
    }
    const rem = e.target.closest("[data-bag-remove]");
    if (rem) {
      state.cart = state.cart.filter((i) => i.id !== rem.dataset.bagRemove);
      saveCart();
      renderBag();
    }
  });

  document.getElementById("openBagBtn")?.addEventListener("click", openBag);
  document.getElementById("feaCloseBag")?.addEventListener("click", closeOverlays);
  document.getElementById("feaCloseCo")?.addEventListener("click", closeOverlays);
  document.getElementById("feaBackdrop")?.addEventListener("click", closeOverlays);
  document.getElementById("feaCheckoutBtn")?.addEventListener("click", openCheckout);
  document.getElementById("mobileMenuBtn")?.addEventListener("click", () => {
    document.getElementById("mobileNav")?.classList.toggle("open");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeOverlays();
  });

  // Shrink navbar to ~60% on scroll
  function handleScroll() {
    const header = document.getElementById("siteHeader");
    if (header) header.classList.toggle("scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  window.FEA = {
    get lang() {
      return state.lang;
    },
    t,
    formatMAD,
    addToCart,
    addCustomPack,
    openBag,
    showToast,
    renderProductCard,
    observeReveals,
    onLangChange(cb) {
      langCallbacks.push(cb);
    }
  };
})();
