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
            <a href="auth.html" class="auth-trigger" aria-label="Compte / Connexion" title="Compte / Connexion">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </a>
            <button type="button" class="bag-trigger" id="openBagBtn" aria-label="Panier">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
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

  function getProductVariantId(product) {
    return product && product.variantId ? String(product.variantId) : "";
  }

  function isCheckoutItem(item) {
    if (!item || item.customPrice || item.customTitle) return false;
    if (!item.id || !item.variantId) return false;
    const qty = Number(item.qty);
    return Number.isInteger(qty) && qty > 0;
  }

  // Carts saved before variantId existed: backfill only when the product has
  // exactly one variant. Never guess when there are multiple variants.
  async function backfillLegacyCart() {
    const legacy = state.cart.filter((i) => i && !i.customPrice && !i.customTitle && !i.variantId);
    const blocked = [];
    let changed = false;
    for (const item of legacy) {
      let product = null;
      if (window.FEA_API && typeof window.FEA_API.getProduct === "function") {
        try {
          product = await window.FEA_API.getProduct(item.id);
        } catch { /* leave the cart untouched below */ }
      }
      const variants = Array.isArray(product && product.variants) ? product.variants : [];
      if (variants.length === 1 && variants[0] && variants[0].id) {
        item.variantId = String(variants[0].id);
        changed = true;
      } else {
        blocked.push(item);
      }
    }
    if (changed) saveCart();
    return blocked;
  }

  function showCheckoutBlocked(blocked) {
    const body = document.getElementById("feaCheckoutBody");
    const names = blocked
      .map((i) => i.customTitle || (PRODUCTS.find((p) => p.id === i.id) || {}).name || i.id)
      .join(", ");
    body.innerHTML = `
      <div style="display:grid; gap:16px; padding:10px 0;">
        <p id="feaCoBlockedMsg" style="color:var(--ink-soft); font-size:0.86rem; line-height:1.6; margin:0;"></p>
        <button type="button" class="btn-arch btn-arch-ghost" id="feaCoBackToBag">${t("bag_title")}</button>
      </div>
    `;
    document.getElementById("feaCoBlockedMsg").textContent = state.lang === "fr"
      ? `Votre panier a été conservé. Les articles suivants n'ont pas de variante unique et ne peuvent pas être commandés : ${names}. Veuillez les retirer du panier et les rajouter depuis la fiche produit.`
      : `Your bag has been kept. The following items do not have a single unambiguous variant and cannot be ordered: ${names}. Please remove them from your bag and add them again from the product page.`;
    document.getElementById("feaCoBackToBag")?.addEventListener("click", openBag);
    document.getElementById("feaBackdrop")?.classList.add("open");
    document.getElementById("feaCheckoutModal")?.classList.add("open");
  }

  function addToCart(id, qty = 1) {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) return;
    const variantId = getProductVariantId(p);
    if (!variantId) {
      showToast(state.lang === "fr" ? "Produit indisponible pour le moment." : "Product unavailable right now.");
      return;
    }
    const safeQty = Math.max(1, Math.min(99, Number(qty) || 1));
    const hit = state.cart.find((i) => i.id === id && i.variantId === variantId && !i.customPrice);
    if (hit) hit.qty = Math.min(99, Number(hit.qty || 0) + safeQty);
    else state.cart.push({ id, variantId, qty: safeQty });
    saveCart();
    renderBag();
    showToast(`${p.name} · ${t("toast_added")}`);
  }

  function addCustomPack() {
    showToast(state.lang === "fr" ? "Les coffrets personnalisés seront disponibles bientôt." : "Custom packs will be available soon.");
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

  async function openCheckout() {
    if (!state.cart.length) {
      showToast(t("bag_empty"));
      return;
    }
    closeOverlays();
    const body = document.getElementById("feaCheckoutBody");
    const blocked = await backfillLegacyCart();
    const invalid = blocked.concat(state.cart.filter((i) => !isCheckoutItem(i) && !blocked.includes(i)));
    if (invalid.length) {
      showCheckoutBlocked(invalid);
      return;
    }

    const subtotal = state.cart.reduce((s, i) => {
      const p = PRODUCTS.find((x) => x.id === i.id);
      return s + (p ? p.price * Number(i.qty || 0) : 0);
    }, 0);

    body.innerHTML = `
      <form id="feaCoForm" style="display:grid; gap:14px;">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <label style="display:block; font-size:0.7rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--ink-soft); margin-bottom:6px;">${t("co_name")}</label>
            <input class="arch-input" style="width:100%;" name="name" required />
          </div>
          <div>
            <label style="display:block; font-size:0.7rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--ink-soft); margin-bottom:6px;">${t("co_phone")}</label>
            <input class="arch-input" style="width:100%;" name="phone" type="tel" placeholder="+212 6..." required />
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <label style="display:block; font-size:0.7rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--ink-soft); margin-bottom:6px;">${t("co_city")}</label>
            <input class="arch-input" style="width:100%;" name="city" value="Casablanca" required />
          </div>
          <div>
            <label style="display:block; font-size:0.7rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--ink-soft); margin-bottom:6px;">${t("co_payment")}</label>
            <input class="arch-input" style="width:100%; opacity:0.9;" value="${t("co_cod")}" readonly />
            <input type="hidden" name="payment" value="cod" />
          </div>
        </div>
        <div>
          <label style="display:block; font-size:0.7rem; letter-spacing:0.16em; text-transform:uppercase; color:var(--ink-soft); margin-bottom:6px;">${t("co_address")}</label>
          <input class="arch-input" style="width:100%;" name="address" required />
        </div>
        <div id="feaCoError" style="display:none; border:1px solid rgba(176, 74, 74, 0.35); background:rgba(176, 74, 74, 0.08); color:#b85c5c; padding:10px 12px; font-size:0.8rem; line-height:1.5;"></div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:12px; border-top:1px solid var(--line-subtle);">
          <span style="text-transform:uppercase; letter-spacing:0.16em; font-size:0.75rem; color:var(--ink-soft);">${t("bag_subtotal")}</span>
          <strong style="font-family:var(--font-display); font-size:1.45rem; color:var(--gold-bright);">${formatMAD(subtotal)}</strong>
        </div>
        <button type="submit" class="btn-arch" style="width:100%;" id="feaCoSubmitBtn">${t("co_confirm")}</button>
      </form>
    `;

    const form = document.getElementById("feaCoForm");
    const submitBtn = document.getElementById("feaCoSubmitBtn");
    const errorEl = document.getElementById("feaCoError");

    const showFormError = (msg) => {
      if (!errorEl) return;
      errorEl.textContent = msg;
      errorEl.style.display = "block";
    };
    const clearFormError = () => {
      if (!errorEl) return;
      errorEl.textContent = "";
      errorEl.style.display = "none";
    };
    const setSubmitting = (busy) => {
      if (!submitBtn) return;
      submitBtn.disabled = busy;
      submitBtn.style.opacity = busy ? "0.65" : "1";
      submitBtn.style.cursor = busy ? "wait" : "pointer";
      submitBtn.textContent = busy
        ? (state.lang === "fr" ? "Traitement..." : "Placing order...")
        : t("co_confirm");
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.dataset.submitting === "1") return;
      clearFormError();

      if (!state.cart.length) {
        showFormError(state.lang === "fr" ? "Votre panier est vide." : "Your cart is empty.");
        return;
      }

      const items = state.cart
        .filter(isCheckoutItem)
        .map((item) => ({ productId: item.id, variantId: item.variantId, qty: Number(item.qty) }));

      if (!items.length) {
        showFormError(state.lang === "fr" ? "Votre panier contient des articles non valides. Veuillez le refaire." : "Your cart contains invalid items. Please rebuild it.");
        return;
      }

      const fd = new FormData(form);
      const payload = {
        customer: {
          name: String(fd.get("name") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          city: String(fd.get("city") || "").trim(),
          address: String(fd.get("address") || "").trim(),
          note: ""
        },
        items,
        payment: "cod"
      };

      if (!payload.customer.name || !payload.customer.phone || !payload.customer.city || !payload.customer.address) {
        showFormError(state.lang === "fr" ? "Veuillez remplir tous les champs obligatoires." : "Please fill in all required fields.");
        return;
      }

      if (!window.FEA_API || typeof window.FEA_API.createOrder !== "function") {
        showFormError(state.lang === "fr" ? "Le service de commande est indisponible. Rechargez la page." : "Order service is unavailable. Please reload the page.");
        return;
      }

      form.dataset.submitting = "1";
      setSubmitting(true);
      try {
        const order = await window.FEA_API.createOrder(payload);
        state.cart = [];
        saveCart();
        renderBag();
        body.innerHTML = `
          <div style="text-align:center; padding:20px 10px;">
            <div style="color:var(--gold); font-size:1.5rem; margin-bottom:10px;">◆</div>
            <h4 style="font-family:var(--font-display); font-size:1.9rem; font-weight:500; margin:0 0 10px; color:var(--gold-bright);">${t("co_done_title")}</h4>
            <p style="color:var(--ink-soft); margin:0 0 10px;">${t("co_done_desc")}</p>
            <p style="color:var(--gold-bright); margin:0 0 22px; font-size:0.92rem; letter-spacing:0.08em; text-transform:uppercase;">${state.lang === "fr" ? "Numéro de commande" : "Order number"} : <strong>${String(order && order.number ? order.number : "")}</strong></p>
            <button type="button" class="btn-arch btn-arch-ghost" id="feaCoDone">OK</button>
          </div>
        `;
        document.getElementById("feaCoDone").addEventListener("click", closeOverlays);
      } catch (err) {
        const code = err && err.code ? String(err.code) : "";
        let msg = state.lang === "fr"
          ? "Impossible d'enregistrer la commande pour le moment. Veuillez réessayer."
          : "Could not place the order right now. Please try again.";

        if (code === "OUT_OF_STOCK") {
          msg = state.lang === "fr"
            ? "Stock insuffisant pour un article du panier. Veuillez ajuster votre panier puis réessayer."
            : "An item in your cart is out of stock. Please adjust your cart and try again.";
        } else if (code === "INVALID_PHONE") {
          msg = state.lang === "fr" ? "Numéro de téléphone marocain invalide." : "Invalid Moroccan phone number.";
        } else if (code === "INVALID_CITY") {
          msg = state.lang === "fr" ? "Ville de livraison non reconnue." : "Delivery city is not recognized.";
        } else if (code === "VALIDATION_ERROR" || code === "INVALID_QTY" || code === "EMPTY_ITEMS") {
          msg = (err && err.message) ? err.message : msg;
        } else if (code === "PRODUCT_NOT_FOUND" || code === "VARIANT_NOT_FOUND") {
          msg = state.lang === "fr"
            ? "Un article du panier n'est plus disponible. Veuillez actualiser la page et réessayer."
            : "An item in your cart is no longer available. Please refresh and try again.";
        } else if (code === "RATE_LIMITED") {
          msg = state.lang === "fr" ? "Trop de tentatives. Veuillez patienter quelques minutes." : "Too many attempts. Please wait a few minutes.";
        } else if (err && err.message) {
          msg = err.message;
        }

        showFormError(msg);
        showToast(state.lang === "fr" ? "Commande non envoyée." : "Order was not sent.");
      } finally {
        delete form.dataset.submitting;
        setSubmitting(false);
      }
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

  // Shrink navbar to floating gold capsule after 60% viewport scroll
  function handleScroll() {
    const header = document.getElementById("siteHeader");
    if (header) header.classList.toggle("scrolled", window.scrollY >= window.innerHeight * 0.6);
  }
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // Golden Soul in the Shadows Atmosphere (Wisps + Cursor Halo + Rising Motes)
  function initGoldenSoul() {
    let stage = document.getElementById("golden-soul-stage");
    if (!stage) {
      stage = document.createElement("div");
      stage.id = "golden-soul-stage";
      stage.setAttribute("aria-hidden", "true");
      stage.innerHTML = `
        <div class="golden-wisp golden-wisp-1"></div>
        <div class="golden-wisp golden-wisp-2"></div>
        <div class="golden-wisp golden-wisp-3"></div>
        <div class="golden-cursor-soul"></div>
        <canvas id="golden-motes"></canvas>
      `;
      document.body.prepend(stage);
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    if (typeof window.gsap !== "undefined") {
      const wisps = [
        { sel: ".golden-wisp-1", x: -65, y: 48, scale: 1.12, dur: 14 },
        { sel: ".golden-wisp-2", x: 75, y: -54, scale: 1.15, dur: 18 },
        { sel: ".golden-wisp-3", x: -45, y: -60, scale: 1.08, dur: 22 }
      ];
      wisps.forEach((w, idx) => {
        const el = stage.querySelector(w.sel);
        if (!el) return;
        el.style.animation = "none";
        window.gsap.fromTo(
          el,
          { opacity: 0.45 },
          {
            x: w.x,
            y: w.y,
            scale: w.scale,
            opacity: 0.95,
            duration: w.dur,
            delay: idx * 0.8,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut"
          }
        );
      });

      const cursorEl = stage.querySelector(".golden-cursor-soul");
      if (cursorEl && window.matchMedia("(pointer: fine)").matches) {
        const xTo = window.gsap.quickTo(cursorEl, "x", { duration: 1.4, ease: "power3.out" });
        const yTo = window.gsap.quickTo(cursorEl, "y", { duration: 1.4, ease: "power3.out" });
        let revealed = false;
        window.addEventListener(
          "pointermove",
          (e) => {
            if (!revealed) {
              revealed = true;
              window.gsap.to(cursorEl, { opacity: 1, duration: 0.6 });
            }
            xTo(e.clientX);
            yTo(e.clientY);
          },
          { passive: true }
        );
      }
    } else {
      // Smooth vanilla fallback for pages without GSAP (cursor halo + CSS wisp drift)
      const cursorEl = stage.querySelector(".golden-cursor-soul");
      if (cursorEl && window.matchMedia("(pointer: fine)").matches) {
        cursorEl.style.transition = "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease";
        window.addEventListener(
          "pointermove",
          (e) => {
            cursorEl.style.opacity = "1";
            cursorEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
          },
          { passive: true }
        );
      }
    }

    const canvas = document.getElementById("golden-motes");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    window.addEventListener(
      "resize",
      () => {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
      },
      { passive: true }
    );

    const motes = Array.from({ length: 45 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 1.5,
      vy: 0.18 + Math.random() * 0.32,
      phase: Math.random() * Math.PI * 2,
      freq: 0.008 + Math.random() * 0.012,
      alpha: 0.12 + Math.random() * 0.26,
      color: Math.random() > 0.5 ? "242, 210, 122" : "223, 186, 98"
    }));

    let rafId = null;
    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.y -= m.vy;
        m.phase += m.freq;
        const drawX = m.x + Math.sin(m.phase) * 14;
        if (m.y < -8) {
          m.y = h + 8;
          m.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(drawX, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${m.color}, ${m.alpha})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    }

    function onVisChange() {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    }

    document.addEventListener("visibilitychange", onVisChange);
    rafId = requestAnimationFrame(tick);
  }

  if (document.readyState === "complete") {
    initGoldenSoul();
  } else {
    window.addEventListener("load", initGoldenSoul);
  }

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
