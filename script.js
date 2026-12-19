(() => {
  const DATA = window.KOPI_SENJA_DATA || {};
  const CART_STORAGE_KEY = "kopi_senja_cart_v1";
  const WA_NUMBER = "6285713142358";

  const formatRupiah = (amount) =>
    `Rp${Number(amount || 0).toLocaleString("id-ID")}`;

  // 1. Mobile & Tablet Drawer Toggle
  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");
  const navLinks = document.querySelectorAll(".nav-link");

  const closeMenu = () => {
    if (!primaryNav || !menuToggle) return;
    primaryNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  // 2. Shared Modal (Legal Info & Blog Reader)
  const modal = document.getElementById("infoModal");
  const modalClose = document.getElementById("modalClose");
  const modalEyebrow = document.getElementById("modalEyebrow");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");

  function openModal({ eyebrow, title, html }) {
    if (!modal || !modalEyebrow || !modalTitle || !modalBody) return;
    modalEyebrow.textContent = eyebrow;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  if (modalClose && modal) {
    modalClose.addEventListener("click", closeModal);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });
  }

  document.querySelectorAll("[data-legal]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.getAttribute("data-legal");
      const info = DATA.legal && DATA.legal[key];
      if (!info) return;
      openModal(info);
    });
  });

  // 3. Persistent Cart State & WhatsApp Order Checkout (mendukung varian Hot/Ice)
  const cartToggleBtn = document.getElementById("cartToggleBtn");
  const cartBadge = document.getElementById("cartBadge");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartCloseBtn = document.getElementById("cartCloseBtn");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartCheckoutForm = document.getElementById("cartCheckoutForm");
  const cartTotalCount = document.getElementById("cartTotalCount");
  const cartTotalPrice = document.getElementById("cartTotalPrice");
  const cartClearBtn = document.getElementById("cartClearBtn");
  const cartToast = document.getElementById("cartToast");

  let toastTimer = null;

  function getMenuItem(id) {
    return Array.isArray(DATA.menu)
      ? DATA.menu.find((item) => item.id === id)
      : null;
  }

  function normalizeTemp(item, requestedTemp) {
    if (!item || !Array.isArray(item.temps) || item.temps.length === 0) {
      return "";
    }
    if (requestedTemp && item.temps.includes(requestedTemp)) {
      return requestedTemp;
    }
    return item.temps[0];
  }

  function getCartKey(id, temp) {
    return temp ? `${id}::${temp}` : id;
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((entry) => {
          const item = getMenuItem(entry.id);
          if (!item || !entry.qty || entry.qty <= 0) return null;
          const temp = normalizeTemp(item, entry.temp);
          return {
            key: getCartKey(item.id, temp),
            id: item.id,
            temp,
            qty: Number(entry.qty),
          };
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveCart(nextCart) {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextCart));
    } catch {
      // Abaikan error penyimpanan pada mode privasi ketat
    }
  }

  let cart = loadCart();

  function getItemQty(id, temp) {
    const key = getCartKey(id, temp);
    const found = cart.find((entry) => entry.key === key);
    return found ? found.qty : 0;
  }

  function showToast(message) {
    if (!cartToast) return;
    cartToast.textContent = message;
    cartToast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      cartToast.hidden = true;
    }, 2400);
  }

  function openCart() {
    if (!cartDrawer || !cartBackdrop) return;
    closeMenu();
    cartDrawer.hidden = false;
    cartBackdrop.hidden = false;
    if (cartToggleBtn) cartToggleBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    if (!cartDrawer || !cartBackdrop || cartDrawer.hidden) return;
    cartDrawer.hidden = true;
    cartBackdrop.hidden = true;
    if (cartToggleBtn) cartToggleBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  function getDetailedCartItems() {
    return cart
      .map((entry) => {
        const item = getMenuItem(entry.id);
        if (!item) return null;
        const displayName = entry.temp
          ? `${item.name} (${entry.temp})`
          : item.name;
        return {
          ...item,
          key: entry.key,
          temp: entry.temp,
          displayName,
          qty: entry.qty,
          subtotal: item.priceNum * entry.qty,
        };
      })
      .filter(Boolean);
  }

  function renderCartUI() {
    const detailedItems = getDetailedCartItems();
    const totalQty = detailedItems.reduce((sum, item) => sum + item.qty, 0);
    const totalAmount = detailedItems.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    if (cartBadge) {
      cartBadge.textContent = String(totalQty);
      cartBadge.hidden = totalQty === 0;
    }

    if (cartItemsList && cartCheckoutForm) {
      if (detailedItems.length === 0) {
        cartItemsList.innerHTML = `
          <div class="cart-empty">
            <p>Keranjang pesanan Anda masih kosong. Silakan pilih kopi, non-kopi, atau breakfast favorit Anda.</p>
            <a href="menu.html" class="btn btn-primary" id="cartExploreBtn">LIHAT MENU</a>
          </div>
        `;
        cartCheckoutForm.hidden = true;
      } else {
        cartItemsList.innerHTML = detailedItems
          .map(
            (item) => `
            <div class="cart-item">
              <img src="${item.image}" alt="${item.displayName}" class="cart-item-img" />
              <div class="cart-item-info">
                <div class="cart-item-top">
                  <h3 class="cart-item-name">${item.displayName}</h3>
                  <button type="button" class="cart-item-remove" data-cart-remove="${item.key}">
                    Hapus
                  </button>
                </div>
                <div class="cart-item-meta">
                  <div class="cart-item-stepper">
                    <button type="button" class="cart-step-btn" data-cart-dec="${item.key}" aria-label="Kurangi jumlah ${item.displayName}">−</button>
                    <span class="cart-step-qty">${item.qty}</span>
                    <button type="button" class="cart-step-btn" data-cart-inc="${item.key}" aria-label="Tambah jumlah ${item.displayName}">+</button>
                  </div>
                  <span class="cart-item-subtotal">${formatRupiah(item.subtotal)}</span>
                </div>
              </div>
            </div>
          `
          )
          .join("");

        cartCheckoutForm.hidden = false;
        if (cartTotalCount) cartTotalCount.textContent = String(totalQty);
        if (cartTotalPrice) cartTotalPrice.textContent = formatRupiah(totalAmount);
      }
    }
  }

  let renderMenuSections = null;

  function updateCartByKey(key, delta, notify = false) {
    const existing = cart.find((entry) => entry.key === key);
    if (existing) {
      existing.qty += delta;
      if (existing.qty <= 0) {
        cart = cart.filter((entry) => entry.key !== key);
      }
      saveCart(cart);
      renderCartUI();
      if (renderMenuSections) renderMenuSections();
      if (notify && delta > 0) {
        const item = getMenuItem(existing.id);
        const label = existing.temp
          ? `${item.name} (${existing.temp})`
          : item.name;
        showToast(`${label} ditambahkan ke keranjang`);
      }
      return;
    }

    if (delta > 0) {
      const [id, temp = ""] = key.split("::");
      const item = getMenuItem(id);
      if (!item) return;
      const validTemp = normalizeTemp(item, temp);
      const validKey = getCartKey(item.id, validTemp);
      cart.push({ key: validKey, id: item.id, temp: validTemp, qty: delta });
      saveCart(cart);
      renderCartUI();
      if (renderMenuSections) renderMenuSections();
      if (notify) {
        const label = validTemp ? `${item.name} (${validTemp})` : item.name;
        showToast(`${label} ditambahkan ke keranjang`);
      }
    }
  }

  function removeCartByKey(key) {
    cart = cart.filter((entry) => entry.key !== key);
    saveCart(cart);
    renderCartUI();
    if (renderMenuSections) renderMenuSections();
  }

  function clearCart() {
    cart = [];
    saveCart(cart);
    renderCartUI();
    if (renderMenuSections) renderMenuSections();
  }

  if (cartToggleBtn) cartToggleBtn.addEventListener("click", openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener("click", closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener("click", closeCart);
  if (cartClearBtn) cartClearBtn.addEventListener("click", clearCart);

  if (cartItemsList) {
    cartItemsList.addEventListener("click", (event) => {
      const incBtn = event.target.closest("[data-cart-inc]");
      if (incBtn) {
        updateCartByKey(incBtn.getAttribute("data-cart-inc"), 1);
        return;
      }

      const decBtn = event.target.closest("[data-cart-dec]");
      if (decBtn) {
        updateCartByKey(decBtn.getAttribute("data-cart-dec"), -1);
        return;
      }

      const removeBtn = event.target.closest("[data-cart-remove]");
      if (removeBtn) {
        removeCartByKey(removeBtn.getAttribute("data-cart-remove"));
      }
    });
  }

  if (cartCheckoutForm) {
    cartCheckoutForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const detailedItems = getDetailedCartItems();
      if (detailedItems.length === 0) return;

      const formData = new FormData(cartCheckoutForm);
      const customerName = String(formData.get("customerName") || "").trim();
      const orderType = String(formData.get("orderType") || "").trim();
      const orderNote = String(formData.get("orderNote") || "").trim();

      const totalAmount = detailedItems.reduce(
        (sum, item) => sum + item.subtotal,
        0
      );

      const itemLines = detailedItems.map(
        (item) =>
          `• ${item.qty}x ${item.displayName} — ${formatRupiah(item.subtotal)}`
      );

      const messageLines = [
        "Halo *Kopi Senja*, saya ingin memesan:",
        "",
        ...itemLines,
        "",
        `*Total Pesanan:* ${formatRupiah(totalAmount)}`,
        `*Nama Pemesan:* ${customerName}`,
        `*Tipe Pesanan:* ${orderType}`,
        orderNote ? `*Catatan:* ${orderNote}` : "",
      ].filter((line) => line !== "");

      const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
        messageLines.join("\n")
      )}`;

      showToast("Membuka WhatsApp dengan detail pesanan Anda...");
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      closeModal();
      closeCart();
    }
  });

  renderCartUI();

  // 4. Menu Page: Pemisahan Best Seller, Kopi, Non-Kopi, Breakfast, Beans + Hot/Ice
  const menuSectionsEl = document.getElementById("menuSections");
  const menuFilterBtns = document.querySelectorAll("[data-filter-menu]");
  const tempFilterBtns = document.querySelectorAll("[data-filter-temp]");

  if (menuSectionsEl && Array.isArray(DATA.menu)) {
    const params = new URLSearchParams(window.location.search);
    const initialCat = params.get("kategori") || "all";
    const validCategories = [
      "all",
      "best-seller",
      "coffee",
      "non-coffee",
      "breakfast",
    ];

    let activeCategory = validCategories.includes(initialCat)
      ? initialCat
      : "all";
    let activeTemp = "all";
    const selectedCardTemps = {};

    const SECTION_DEFS = [
      {
        id: "best-seller",
        eyebrow: "Pilihan Favorit Tamu",
        title: "Menu Best Seller",
        subtitle: "Menu kopi, non-kopi, dan sarapan yang paling sering dipesan.",
        matcher: (item) => item.bestSeller === true,
      },
      {
        id: "coffee",
        eyebrow: "Espresso & Manual Brew",
        title: "Menu Kopi (Hot & Ice)",
        subtitle: "Diseduh segar dari biji kopi pilihan Nusantara.",
        matcher: (item) => item.category === "coffee",
      },
      {
        id: "non-coffee",
        eyebrow: "Segar & Lembut Tanpa Kafein",
        title: "Menu Non-Kopi (Hot & Ice)",
        subtitle: "Matcha, cokelat, dan minuman susu pilihan.",
        matcher: (item) => item.category === "non-coffee",
      },
      {
        id: "breakfast",
        eyebrow: "Pagi & Siang Hangat",
        title: "Menu Breakfast & Brunch",
        subtitle: "Pastry renyah dan roti panggang pendamping kopi Anda.",
        matcher: (item) => item.category === "breakfast",
      },
    ];

    const getCardTemp = (item) => {
      if (!Array.isArray(item.temps) || item.temps.length === 0) return "";
      if (activeTemp !== "all" && item.temps.includes(activeTemp)) {
        return activeTemp;
      }
      const chosen = selectedCardTemps[item.id];
      if (chosen && item.temps.includes(chosen)) return chosen;
      return item.temps[0];
    };

    const renderMenuCard = (item, sectionId) => {
      const currentTemp = getCardTemp(item);
      const cartKey = getCartKey(item.id, currentTemp);
      const qty = getItemQty(item.id, currentTemp);

      const tempControlHtml =
        Array.isArray(item.temps) && item.temps.length > 0
          ? `
            <div class="temp-selector" role="group" aria-label="Pilih suhu ${item.name}">
              <span class="temp-label">Suhu:</span>
              ${item.temps
                .map(
                  (t) => `
                  <button
                    type="button"
                    class="temp-pill${t === currentTemp ? " is-active" : ""}"
                    data-select-temp="${t}"
                    data-item-id="${item.id}"
                    aria-pressed="${String(t === currentTemp)}"
                  >
                    ${t}
                  </button>
                `
                )
                .join("")}
            </div>
          `
          : "";

      const addLabel = currentTemp
        ? `+ TAMBAH (${currentTemp.toUpperCase()})`
        : "+ TAMBAH KE KERANJANG";

      const actionHtml =
        qty > 0
          ? `
            <div class="menu-qty-control">
              <button type="button" class="qty-btn" data-menu-dec="${cartKey}" aria-label="Kurangi ${item.name}">−</button>
              <span class="qty-count">${qty} ${currentTemp ? `(${currentTemp}) ` : ""}di keranjang</span>
              <button type="button" class="qty-btn" data-menu-inc="${cartKey}" aria-label="Tambah ${item.name}">+</button>
            </div>
          `
          : `
            <button type="button" class="menu-add-btn" data-menu-add="${cartKey}">
              ${addLabel}
            </button>
          `;

      const badgeClass = item.bestSeller
        ? "menu-badge menu-badge-bestseller"
        : "menu-badge";
      const badgeText =
        sectionId !== "best-seller" && item.bestSeller
          ? "Best Seller"
          : item.badge;

      const categoryLine =
        Array.isArray(item.temps) && item.temps.length > 0
          ? `${item.categoryLabel} · ${item.temps.join(" / ")}`
          : item.categoryLabel;

      return `
        <article class="menu-card">
          <div class="menu-card-media">
            <img src="${item.image}" alt="${item.name}" loading="lazy" />
            ${badgeText ? `<span class="${badgeClass}">${badgeText}</span>` : ""}
          </div>
          <div class="menu-card-body">
            <p class="menu-card-cat">${categoryLine}</p>
            <div class="menu-card-top">
              <h3 class="menu-card-title">${item.name}</h3>
              <span class="menu-card-price">${item.price}</span>
            </div>
            <p class="menu-card-desc">${item.description}</p>
            <div class="menu-card-actions">
              ${tempControlHtml}
              ${actionHtml}
            </div>
          </div>
        </article>
      `;
    };

    renderMenuSections = () => {
      const targetSections =
        activeCategory === "all"
          ? SECTION_DEFS
          : SECTION_DEFS.filter((sec) => sec.id === activeCategory);

      const renderedBlocks = targetSections
        .map((sec) => {
          const items = DATA.menu.filter((item) => {
            if (!sec.matcher(item)) return false;
            if (activeTemp !== "all") {
              return (
                Array.isArray(item.temps) && item.temps.includes(activeTemp)
              );
            }
            return true;
          });

          if (items.length === 0) return "";

          return `
            <div class="menu-section-block" id="sec-${sec.id}">
              <div class="menu-section-head">
                <div>
                  <p class="story-eyebrow" style="margin-bottom: 4px;">${sec.eyebrow}</p>
                  <h2 class="menu-section-title">${sec.title}</h2>
                </div>
                <p class="menu-section-sub">${sec.subtitle}</p>
              </div>
              <div class="menu-grid">
                ${items.map((item) => renderMenuCard(item, sec.id)).join("")}
              </div>
            </div>
          `;
        })
        .filter(Boolean);

      if (renderedBlocks.length === 0) {
        menuSectionsEl.innerHTML = `
          <div class="menu-empty-state">
            <p>Tidak ada item pada kategori ini untuk filter suhu <strong>${activeTemp}</strong>. Pilih <strong>Semua Suhu</strong> untuk melihat seluruh pilihan menu.</p>
          </div>
        `;
      } else {
        menuSectionsEl.innerHTML = renderedBlocks.join("");
      }

      menuFilterBtns.forEach((btn) => {
        const isActive =
          btn.getAttribute("data-filter-menu") === activeCategory;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      tempFilterBtns.forEach((btn) => {
        const isActive = btn.getAttribute("data-filter-temp") === activeTemp;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });
    };

    renderMenuSections();

    menuFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-filter-menu") || "all";
        renderMenuSections();
      });
    });

    tempFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTemp = btn.getAttribute("data-filter-temp") || "all";
        renderMenuSections();
      });
    });

    menuSectionsEl.addEventListener("click", (event) => {
      const tempBtn = event.target.closest("[data-select-temp]");
      if (tempBtn) {
        const itemId = tempBtn.getAttribute("data-item-id");
        const chosenTemp = tempBtn.getAttribute("data-select-temp");
        if (itemId && chosenTemp) {
          selectedCardTemps[itemId] = chosenTemp;
          renderMenuSections();
        }
        return;
      }

      const addBtn = event.target.closest("[data-menu-add]");
      if (addBtn) {
        updateCartByKey(addBtn.getAttribute("data-menu-add"), 1, true);
        return;
      }

      const incBtn = event.target.closest("[data-menu-inc]");
      if (incBtn) {
        updateCartByKey(incBtn.getAttribute("data-menu-inc"), 1, true);
        return;
      }

      const decBtn = event.target.closest("[data-menu-dec]");
      if (decBtn) {
        updateCartByKey(decBtn.getAttribute("data-menu-dec"), -1, false);
      }
    });
  }

  // 5. Reviews Page Rendering & Filtering
  const reviewsGrid = document.getElementById("reviewsGrid");
  const reviewFilters = document.querySelectorAll("[data-filter-rating]");

  if (reviewsGrid && Array.isArray(DATA.reviews)) {
    const renderReviews = (minRating) => {
      const items =
        minRating === "5"
          ? DATA.reviews.filter((r) => r.rating === 5)
          : DATA.reviews;

      reviewsGrid.innerHTML = items
        .map((r) => {
          const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
          return `
            <article class="review-card">
              <div>
                <div class="review-top">
                  <span class="rating-stars" aria-label="Rating ${r.rating} dari 5">${stars}</span>
                  <span class="review-tag">${r.tag}</span>
                </div>
                <p class="review-comment">“${r.comment}”</p>
              </div>
              <div>
                <div class="review-author">${r.name}</div>
                <div class="review-date">${r.date}</div>
              </div>
            </article>
          `;
        })
        .join("");

      reviewFilters.forEach((btn) => {
        const isActive = btn.getAttribute("data-filter-rating") === minRating;
        btn.classList.toggle("is-active", isActive);
      });
    };

    renderReviews("all");

    reviewFilters.forEach((btn) => {
      btn.addEventListener("click", () => {
        renderReviews(btn.getAttribute("data-filter-rating") || "all");
      });
    });
  }

  // 6. Blog Page Rendering & Article Reader Modal
  const blogGrid = document.getElementById("blogGrid");

  if (blogGrid && Array.isArray(DATA.posts)) {
    blogGrid.innerHTML = DATA.posts
      .map(
        (post) => `
        <article class="blog-card">
          <div class="blog-card-media">
            <img src="${post.image}" alt="${post.title}" loading="lazy" />
          </div>
          <div class="blog-card-body">
            <p class="blog-meta">${post.category} · ${post.date} · ${post.readTime}</p>
            <h2 class="blog-title">${post.title}</h2>
            <p class="blog-excerpt">${post.excerpt}</p>
            <button type="button" class="category-link" data-post-id="${post.id}">
              BACA ARTIKEL <span aria-hidden="true">→</span>
            </button>
          </div>
        </article>
      `
      )
      .join("");

    blogGrid.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-post-id]");
      if (!btn) return;
      const postId = btn.getAttribute("data-post-id");
      const post = DATA.posts.find((p) => p.id === postId);
      if (!post) return;

      openModal({
        eyebrow: `${post.category} · ${post.date} · ${post.readTime}`,
        title: post.title,
        html: post.paragraphs.map((p) => `<p>${p}</p>`).join(""),
      });
    });
  }

  // 7. Customer Complaint / Feedback Form -> WhatsApp Redirect (No Back-End Needed)
  const contactForm = document.getElementById("contactForm");
  const formFeedback = document.getElementById("formFeedback");

  if (contactForm) {
    const categorySelect = contactForm.elements.category;
    const categoryChips = contactForm.querySelectorAll("[data-category]");
    const complaintMenuGrid = document.getElementById("complaintMenuGrid");
    const productInput = document.getElementById("productInput");
    const clearProductBtn = document.getElementById("clearProductBtn");
    const selectedProductStatus = document.getElementById("selectedProductStatus");
    const menuItems = Array.isArray(DATA.menu) ? DATA.menu : [];

    const renderComplaintMenu = (filter = "coffee") => {
      if (!complaintMenuGrid) return;
      complaintMenuGrid.replaceChildren();

      let items = menuItems;
      if (filter === "coffee" || filter === "non-coffee" || filter === "breakfast") {
        items = menuItems.filter((item) => item.category === filter);
      } else if (filter === "drinks") {
        items = menuItems.filter(
          (item) => item.category === "coffee" || item.category === "non-coffee"
        );
      }

      const pickerTabs = contactForm.querySelectorAll(".menu-picker-tab");
      pickerTabs.forEach((tab) => {
        tab.classList.toggle("is-active", tab.dataset.menuFilter === filter);
        tab.setAttribute("aria-pressed", String(tab.dataset.menuFilter === filter));
      });

      items.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "complaint-menu-item";
        button.dataset.productName = item.name;
        button.setAttribute("aria-pressed", "false");

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;
        image.loading = "lazy";

        const copy = document.createElement("span");
        copy.className = "complaint-menu-item-copy";

        const name = document.createElement("span");
        name.className = "complaint-menu-item-name";
        name.textContent = item.name;

        const price = document.createElement("span");
        price.className = "complaint-menu-item-price";
        price.textContent = item.price;

        copy.append(name, price);
        button.append(image, copy);

        button.addEventListener("click", () => {
          complaintMenuGrid
            .querySelectorAll(".complaint-menu-item")
            .forEach((menuButton) => {
              menuButton.classList.remove("is-selected");
              menuButton.setAttribute("aria-pressed", "false");
            });
          button.classList.add("is-selected");
          button.setAttribute("aria-pressed", "true");
          if (productInput) productInput.value = item.name;
          if (clearProductBtn) clearProductBtn.hidden = false;
          if (selectedProductStatus) {
            selectedProductStatus.textContent = `Dipilih: ${item.name} · ${item.price}`;
          }
        });

        complaintMenuGrid.appendChild(button);
      });

      if (items.length === 0) {
        const empty = document.createElement("p");
        empty.className = "menu-picker-selection";
        empty.textContent = "Menu untuk kategori ini belum tersedia.";
        complaintMenuGrid.appendChild(empty);
      }
    };

    contactForm.querySelectorAll(".menu-picker-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        renderComplaintMenu(tab.dataset.menuFilter || "all");
      });
    });

    categoryChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        categoryChips.forEach((item) => item.classList.remove("is-active"));
        chip.classList.add("is-active");
        categorySelect.value = chip.dataset.category;
        if (productInput) productInput.value = "";
        if (clearProductBtn) clearProductBtn.hidden = true;
        if (selectedProductStatus) {
          selectedProductStatus.textContent = "Belum ada produk dipilih.";
        }
        renderComplaintMenu(chip.dataset.menuFilter || "all");
      });
    });

    categorySelect.addEventListener("change", () => {
      categoryChips.forEach((chip) => {
        chip.classList.toggle("is-active", chip.dataset.category === categorySelect.value);
      });
      const matchingChip = Array.from(categoryChips).find(
        (chip) => chip.dataset.category === categorySelect.value
      );
      if (productInput) productInput.value = "";
      if (clearProductBtn) clearProductBtn.hidden = true;
      if (selectedProductStatus) {
        selectedProductStatus.textContent = "Belum ada produk dipilih.";
      }
      renderComplaintMenu(matchingChip?.dataset.menuFilter || "all");
    });

    if (clearProductBtn) {
      clearProductBtn.addEventListener("click", () => {
        if (productInput) productInput.value = "";
        clearProductBtn.hidden = true;
        if (selectedProductStatus) {
          selectedProductStatus.textContent = "Belum ada produk dipilih.";
        }
        complaintMenuGrid
          ?.querySelectorAll(".complaint-menu-item")
          .forEach((button) => {
            button.classList.remove("is-selected");
            button.setAttribute("aria-pressed", "false");
          });
      });
    }

    if (productInput) {
      productInput.addEventListener("input", () => {
        const manualValue = productInput.value.trim();
        if (!manualValue) {
          if (clearProductBtn) clearProductBtn.hidden = true;
          if (selectedProductStatus) {
            selectedProductStatus.textContent = "Belum ada produk dipilih.";
          }
          complaintMenuGrid
            ?.querySelectorAll(".complaint-menu-item")
            .forEach((button) => {
              button.classList.remove("is-selected");
              button.setAttribute("aria-pressed", "false");
            });
          return;
        }

        complaintMenuGrid
          ?.querySelectorAll(".complaint-menu-item")
          .forEach((button) => {
            const isMatching =
              button.dataset.productName?.toLowerCase() === manualValue.toLowerCase();
            button.classList.toggle("is-selected", isMatching);
            button.setAttribute("aria-pressed", String(isMatching));
          });
        if (clearProductBtn) clearProductBtn.hidden = false;
        if (selectedProductStatus) {
          selectedProductStatus.textContent = `Produk ditulis manual: ${manualValue}`;
        }
      });
    }

    renderComplaintMenu("drinks");

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const category = String(formData.get("category") || "").trim();
      const date = String(formData.get("visitDate") || "").trim();
      const product = String(formData.get("product") || "").trim();
      const orderNumber = String(formData.get("orderNumber") || "").trim();
      const message = String(formData.get("message") || "").trim();

      if (!name) {
        contactForm.elements.name.focus();
        return;
      }

      const emailInput = contactForm.elements.email;
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput.setCustomValidity("Masukkan alamat email yang valid.");
        emailInput.reportValidity();
        return;
      }
      emailInput.setCustomValidity("");

      if (!category) {
        contactForm.elements.category.focus();
        return;
      }

      const messageInput = contactForm.elements.message;
      if (!message) {
        messageInput.setCustomValidity("Detail komplain atau masukan wajib diisi.");
        messageInput.reportValidity();
        return;
      }
      messageInput.setCustomValidity("");
      emailInput.addEventListener("input", () => emailInput.setCustomValidity(""));
      messageInput.addEventListener("input", () => messageInput.setCustomValidity(""));

      const textLines = [
        "*KOMPLAIN / MASUKAN PELANGGAN COFFEE SHOP*",
        "",
        `Nama: ${name}`,
        `Email: ${email}`,
        `Kategori Komplain: ${category}`,
        `Tanggal Kunjungan: ${date || "-"}`,
        `Produk yang Dipesan: ${product || "-"}`,
        `Nomor Pesanan: ${orderNumber || "-"}`,
        "Detail Komplain:",
        message,
        "",
        "Mohon segera ditindaklanjuti. Terima kasih.",
      ];

      const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
        textLines.join("\n")
      )}`;

      if (formFeedback) {
        formFeedback.hidden = false;
        formFeedback.textContent =
          "Komplain atau masukan Anda sudah disiapkan. Membuka WhatsApp Kopi Senja...";
      }

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }
})();
