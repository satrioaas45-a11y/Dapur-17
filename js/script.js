/* ==========================================================================
   1. KONFIGURASI TOKO (SILAKAN SESUAIKAN)
   ========================================================================== */
const STORE_CONFIG = {
  brandName: "Dapur 17", // Nama toko / brand
  whatsappNumber: "6283867616564", // Format kode negara (62...) tanpa + atau spasi
  phoneDisplay: "+62 838-6761-6564",
  address: "kelas 11 tkj 1 kelompok 2",
  storageKey: "dapur17_tekwan_esteller_cart_v1"
};

/* ==========================================================================
   2. DATA PRODUK (1 MAKANAN: TEKWAN & 1 MINUMAN: ES TELLER KEJU)
   ========================================================================== */
const PRODUCTS = [
  {
    id: "prod-tekwan-01",
    category: "Makanan Utama",
    name: "Tekwan Kuah Udang Segar",
    description:
      "Pentol ikan kenyal berpadu kuah kaldu udang yang gurih hangat, dilengkapi jamur kuping, soun, potongan timun, daun bawang, dan bawang goreng.",
    price: 10000,
    image: "assets/images/tekwan_2.jpeg"
  },
  {
    id: "prod-esteller-01",
    category: "Minuman Segar",
    name: "Es Teller Creamy Keju",
    description:
      "Minuman dingin manis gurih dengan kuah susu creamy, sagu mutiara merah, potongan cincau, dan parutan keju melimpah di bagian atas.",
    price: 18000,
    image: "assets/images/esteler_3.jpeg"
  }
];

/* ==========================================================================
   3. STATE KERANJANG & HELPER FUNCTIONS
   ========================================================================== */
let cart = JSON.parse(localStorage.getItem(STORE_CONFIG.storageKey)) || [];

function formatRupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}

function saveCart() {
  localStorage.setItem(STORE_CONFIG.storageKey, JSON.stringify(cart));
}

let toastTimeout;
function showToast(message) {
  const toastEl = document.getElementById("toast");
  toastEl.textContent = message;
  toastEl.classList.add("show");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2500);
}

/* ==========================================================================
   4. INISIALISASI TOKO & RENDER PRODUK
   ========================================================================== */
function initStoreInfo() {
  document.querySelectorAll("[data-brand-name]").forEach((el) => {
    el.textContent = STORE_CONFIG.brandName;
  });

  const addressEl = document.querySelector("[data-store-address]");
  if (addressEl) addressEl.textContent = STORE_CONFIG.address;

  const phoneEl = document.querySelector("[data-store-phone]");
  if (phoneEl) phoneEl.textContent = STORE_CONFIG.phoneDisplay;

  const footerWaLink = document.getElementById("footer-wa-link");
  if (footerWaLink) {
    footerWaLink.href = `https://wa.me/${STORE_CONFIG.whatsappNumber}`;
  }

  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const heroImg = document.getElementById("hero-main-img");
  if (heroImg && PRODUCTS[0]) {
    heroImg.src = PRODUCTS[0].image;
  }
}

function renderProducts() {
  const productListEl = document.getElementById("product-list");
  if (!productListEl) return;

  productListEl.innerHTML = PRODUCTS.map(
    (product, index) => `
      <article class="product-card tilt-card reveal-up delay-${index + 1}">
        <div class="product-image-wrap">
          <span class="product-category">${product.category}</span>
          <img src="${product.image}" alt="${product.name}" loading="lazy" />
        </div>
        <div class="product-body">
          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <div>
              <span class="product-price-label">Harga</span>
              <span class="product-price">${formatRupiah(product.price)}</span>
            </div>
            <button class="btn btn-primary btn-shine" onclick="addToCart('${product.id}')">
              + Tambah ke Keranjang
            </button>
          </div>
        </div>
      </article>
    `
  ).join("");

  init3DTiltCards();
}

/* ==========================================================================
   5. ANIMASI INTERAKTIF: 3D TILT, CURSOR GLOW & SCROLL PROGRESS
   ========================================================================== */
function init3DTiltCards() {
  const cards = document.querySelectorAll(".tilt-card");

  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      if (window.innerWidth < 768) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -4.5;
      const rotateY = ((x - centerX) / centerX) * 4.5;

      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0px)";
    });
  });
}

function initInteractiveEffects() {
  const progressBar = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = `${scrollPercent}%`;
  });

  const cursorGlow = document.getElementById("cursor-glow");
  if (cursorGlow) {
    window.addEventListener("mousemove", (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    });
  }
}

/* ==========================================================================
   6. LOGIKA KERANJANG BELANJA
   ========================================================================== */
function addToCart(productId, quantity = 1, silent = false) {
  const product = PRODUCTS.find((item) => item.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.qty += quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: quantity
    });
  }

  saveCart();
  updateCartUI();

  const badge = document.getElementById("cart-badge");
  badge.classList.remove("bump");
  void badge.offsetWidth;
  badge.classList.add("bump");

  if (!silent) {
    showToast(`✓ ${product.name} masuk keranjang`);
  }
}

function updateItemQuantity(productId, change) {
  const itemIndex = cart.findIndex((item) => item.id === productId);
  if (itemIndex === -1) return;

  cart[itemIndex].qty += change;

  if (cart[itemIndex].qty <= 0) {
    cart.splice(itemIndex, 1);
  }

  saveCart();
  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  updateCartUI();
  showToast("Item dihapus dari keranjang");
}

function updateCartUI() {
  const cartItemsContainer = document.getElementById("cart-items-container");
  const cartFooter = document.getElementById("cart-footer");
  const cartBadge = document.getElementById("cart-badge");
  const cartSubtotalEl = document.getElementById("cart-subtotal");
  const cartTotalEl = document.getElementById("cart-total");

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartBadge.textContent = totalItems;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🥣</div>
        <h4>Keranjang Masih Kosong</h4>
        <p>Pilih Tekwan atau Es Teller Creamy Keju untuk mulai memesan.</p>
        <button class="btn btn-primary" onclick="closeCartDrawer()">Lihat Menu</button>
      </div>
    `;
    cartFooter.style.display = "none";
    return;
  }

  cartFooter.style.display = "block";
  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img" />
        <div class="cart-item-info">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">${formatRupiah(item.price)}</div>
          <div class="cart-item-controls">
            <div class="qty-box">
              <button class="qty-btn" aria-label="Kurangi" onclick="updateItemQuantity('${item.id}', -1)">−</button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-btn" aria-label="Tambah" onclick="updateItemQuantity('${item.id}', 1)">+</button>
            </div>
            <button class="remove-item-btn" onclick="removeFromCart('${item.id}')">Hapus</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");

  cartSubtotalEl.textContent = formatRupiah(totalPrice);
  cartTotalEl.textContent = formatRupiah(totalPrice);
}

/* ==========================================================================
   7. DRAWER KERANJANG, MODAL CHECKOUT & WHATSAPP ORDER
   ========================================================================== */
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const checkoutModal = document.getElementById("checkout-modal");

function openCartDrawer() {
  cartDrawer.classList.add("active");
  cartOverlay.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeCartDrawer() {
  cartDrawer.classList.remove("active");
  cartOverlay.classList.remove("active");
  document.body.style.overflow = "";
}

function openCheckoutModal() {
  if (cart.length === 0) return;

  const summaryList = document.getElementById("checkout-summary-list");
  const checkoutTotalPrice = document.getElementById("checkout-total-price");
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  summaryList.innerHTML = cart
    .map(
      (item) => `
      <li>
        <span>${item.name} <strong>(x${item.qty})</strong></span>
        <span>${formatRupiah(item.price * item.qty)}</span>
      </li>
    `
    )
    .join("");

  checkoutTotalPrice.textContent = formatRupiah(totalPrice);

  closeCartDrawer();
  checkoutModal.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeCheckoutModal() {
  checkoutModal.classList.remove("active");
  document.body.style.overflow = "";
}

function handleWhatsAppCheckout(event) {
  event.preventDefault();

  if (cart.length === 0) {
    showToast("Keranjang masih kosong!");
    return;
  }

  const customerName = document.getElementById("customer-name").value.trim();
  const customerAddress = document.getElementById("customer-address").value.trim();
  const customerNote = document.getElementById("customer-note").value.trim();

  if (!customerName || !customerAddress) {
    showToast("Mohon lengkapi nama dan alamat pengiriman.");
    return;
  }

  let orderLines = "";
  let grandTotal = 0;

  cart.forEach((item) => {
    const subtotal = item.price * item.qty;
    grandTotal += subtotal;
    orderLines += `- ${item.name} x ${item.qty} = ${formatRupiah(subtotal)}\n`;
  });

  let message = `Halo ${STORE_CONFIG.brandName}, saya ingin memesan:\n\n`;
  message += `Nama: ${customerName}\n`;
  message += `Alamat: ${customerAddress}\n`;
  if (customerNote) {
    message += `Catatan: ${customerNote}\n`;
  }
  message += `\nPesanan:\n${orderLines}`;
  message += `\nTotal: ${formatRupiah(grandTotal)}\n\n`;
  message += `Mohon konfirmasi pesanan saya. Terima kasih!`;

  const encodedMessage = encodeURIComponent(message);
  const whatsappURL = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodedMessage}`;

  window.open(whatsappURL, "_blank", "noopener");
}

/* ==========================================================================
   8. EVENT LISTENERS & SCROLL REVEAL OBSERVER
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initStoreInfo();
  renderProducts();
  updateCartUI();
  initInteractiveEffects();

  document.getElementById("cart-open-btn").addEventListener("click", openCartDrawer);
  document.getElementById("cart-close-btn").addEventListener("click", closeCartDrawer);
  cartOverlay.addEventListener("click", closeCartDrawer);

  document.getElementById("checkout-btn").addEventListener("click", openCheckoutModal);
  document.getElementById("modal-close-btn").addEventListener("click", closeCheckoutModal);
  checkoutModal.addEventListener("click", (e) => {
    if (e.target === checkoutModal) closeCheckoutModal();
  });

  document
    .getElementById("whatsapp-checkout-form")
    .addEventListener("submit", handleWhatsAppCheckout);

  document.getElementById("add-bundle-btn").addEventListener("click", () => {
    PRODUCTS.forEach((product) => addToCart(product.id, 1, true));
    showToast("✓ Tekwan & Es Teller masuk ke keranjang");
    openCartDrawer();
  });

  const hamburgerBtn = document.getElementById("hamburger-btn");
  const navMenu = document.getElementById("nav-menu");

  hamburgerBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("active");
    hamburgerBtn.classList.toggle("active");
    hamburgerBtn.setAttribute("aria-expanded", isOpen);
  });

  document.querySelectorAll(".nav-link, .close-menu-trigger").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("active");
      hamburgerBtn.classList.remove("active");
      hamburgerBtn.setAttribute("aria-expanded", "false");
    });
  });

  const revealElements = document.querySelectorAll(".reveal-up, .reveal-scale");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
});