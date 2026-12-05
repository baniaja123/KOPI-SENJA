(() => {
  const NAV_ITEMS = [
    { id: "beranda", label: "BERANDA", href: "index.html" },
    { id: "menu", label: "MENU", href: "menu.html" },
    { id: "tentang", label: "TENTANG", href: "tentang.html" },
    { id: "lokasi", label: "LOKASI", href: "lokasi.html" },
    { id: "ulasan", label: "ULASAN", href: "ulasan.html" },
    { id: "blog", label: "BLOG", href: "blog.html" },
    { id: "kontak", label: "KONTAK", href: "kontak.html" },
  ];

  class SiteHeader extends HTMLElement {
    connectedCallback() {
      if (this.dataset.rendered === "true") return;
      this.dataset.rendered = "true";

      const activeId = this.getAttribute("active") || "";

      const navLinksHtml = NAV_ITEMS.map((item) => {
        const isActive = item.id === activeId;
        const activeClass = isActive ? " is-active" : "";
        const ariaCurrent = isActive ? ' aria-current="page"' : "";
        return `<li><a href="${item.href}" class="nav-link${activeClass}"${ariaCurrent}>${item.label}</a></li>`;
      }).join("");

      this.innerHTML = `
        <header class="site-header" id="top">
          <div class="header-inner">
            <div class="header-brand">
              <a href="index.html" class="site-title">KOPI SENJA</a>
            </div>

            <nav class="header-nav" id="primaryNav" aria-label="Navigasi Utama">
              <ul class="nav-list">
                ${navLinksHtml}
              </ul>
              <a
                href="https://wa.me/6285713142358"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-outline-dark header-cta-mobile"
              >
                0857-1314-2358
              </a>
            </nav>

            <div class="header-actions">
              <button
                type="button"
                class="cart-trigger"
                id="cartToggleBtn"
                aria-controls="cartDrawer"
                aria-expanded="false"
                aria-label="Buka keranjang pesanan"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                <span class="cart-trigger-label">Keranjang</span>
                <span class="cart-badge" id="cartBadge" hidden>0</span>
              </button>
              <a
                href="https://wa.me/6285713142358"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-outline-dark header-cta-desktop"
              >
                0857-1314-2358
              </a>
              <button
                type="button"
                class="menu-toggle"
                id="menuToggle"
                aria-controls="primaryNav"
                aria-expanded="false"
                aria-label="Buka menu navigasi"
              >
                <span class="menu-toggle-bar"></span>
                <span class="menu-toggle-bar"></span>
                <span class="menu-toggle-bar"></span>
              </button>
            </div>
          </div>
        </header>
      `;
    }
  }

  class SiteFooter extends HTMLElement {
    connectedCallback() {
      if (this.dataset.rendered === "true") return;
      this.dataset.rendered = "true";

      this.innerHTML = `
        <footer class="site-footer" id="kontakFooter">
          <div class="container">
            <div class="footer-top">
              <div class="footer-brand">
                <a href="index.html" class="site-title">KOPI SENJA</a>
              </div>

              <ul class="footer-nav">
                <li><a href="menu.html">Menu Kami</a></li>
                <li><a href="lokasi.html">Jam Buka &amp; Lokasi</a></li>
                <li><a href="kontak.html">Hubungi Kami</a></li>
              </ul>

              <div class="footer-socials" aria-label="Media Sosial dan Kontak">
                <a
                  href="https://instagram.com/iamban11"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="social-link"
                  aria-label="Instagram Kopi Senja (@iamban11)"
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </a>
                <a
                  href="https://wa.me/6285713142358"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="social-link"
                  aria-label="WhatsApp Kopi Senja (0857-1314-2358)"
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                  </svg>
                </a>
                <a
                  href="mailto:masbaniajalah@gmail.com"
                  class="social-link"
                  aria-label="Email Kopi Senja"
                >
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                  </svg>
                </a>
              </div>
            </div>

            <div class="footer-bottom">
              <p class="footer-copy">Hak Cipta © 2026 Kopi Senja · Surakarta, Jawa Tengah</p>
              <div class="footer-legal">
                <button type="button" class="legal-link" data-legal="privacy">Kebijakan Privasi</button>
                <button type="button" class="legal-link" data-legal="terms">Syarat &amp; Ketentuan</button>
              </div>
            </div>
          </div>
        </footer>

        <div class="modal-backdrop" id="infoModal" hidden>
          <div
            class="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modalTitle"
          >
            <button
              type="button"
              class="modal-close"
              id="modalClose"
              aria-label="Tutup jendela"
            >
              ×
            </button>
            <p class="modal-eyebrow" id="modalEyebrow"></p>
            <h3 class="modal-title" id="modalTitle"></h3>
            <div class="modal-body" id="modalBody"></div>
          </div>
        </div>

        <div class="cart-backdrop" id="cartBackdrop" hidden></div>
        <aside
          class="cart-drawer"
          id="cartDrawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cartDrawerTitle"
          hidden
        >
          <div class="cart-drawer-header">
            <div>
              <p class="cart-drawer-eyebrow">Pesanan Anda</p>
              <h2 class="cart-drawer-title" id="cartDrawerTitle">KERANJANG</h2>
            </div>
            <button
              type="button"
              class="modal-close"
              id="cartCloseBtn"
              aria-label="Tutup keranjang"
              style="position: static;"
            >
              ×
            </button>
          </div>

          <div class="cart-drawer-body" id="cartItemsList"></div>

          <form class="cart-drawer-footer" id="cartCheckoutForm" hidden>
            <div class="cart-total-row">
              <span>Total Pesanan (<span id="cartTotalCount">0</span> item)</span>
              <strong id="cartTotalPrice">Rp0</strong>
            </div>

            <div class="cart-checkout-fields">
              <div class="form-group" style="margin-bottom: 10px;">
                <label for="cartCustomerName" class="form-label">Nama Pemesan</label>
                <input
                  id="cartCustomerName"
                  name="customerName"
                  type="text"
                  class="form-input"
                  placeholder="Contoh: Nadia"
                  required
                />
              </div>

              <div class="form-group" style="margin-bottom: 10px;">
                <label for="cartOrderType" class="form-label">Tipe Pesanan</label>
                <select id="cartOrderType" name="orderType" class="form-select">
                  <option value="Dine-in (Makan di Kedai)">Dine-in (Makan di Kedai)</option>
                  <option value="Take Away (Ambil di Kedai)">Take Away (Ambil di Kedai)</option>
                  <option value="Delivery Area Surakarta">Delivery Area Surakarta</option>
                </select>
              </div>

              <div class="form-group" style="margin-bottom: 14px;">
                <label for="cartOrderNote" class="form-label">Catatan (Opsional)</label>
                <input
                  id="cartOrderNote"
                  name="orderNote"
                  type="text"
                  class="form-input"
                  placeholder="Misal: gula sedikit / es terpisah"
                />
              </div>
            </div>

            <button type="submit" class="btn btn-primary" style="width: 100%;">
              PESAN VIA WHATSAPP
            </button>
            <button type="button" class="cart-clear-btn" id="cartClearBtn">
              Kosongkan Keranjang
            </button>
          </form>
        </aside>

        <div class="cart-toast" id="cartToast" role="status" aria-live="polite" hidden></div>
      `;
    }
  }

  if (!customElements.get("site-header")) {
    customElements.define("site-header", SiteHeader);
  }
  if (!customElements.get("site-footer")) {
    customElements.define("site-footer", SiteFooter);
  }
})();
