/* =========================================================
   TOKO BEAUTY MEYSHA — app.js
   Logika Terpadu Pelanggan (SPA) & Dashboard Admin
   ========================================================= */

const SESSION_KEY = 'meysha_active_user';
let flashTimerInterval = null;
let appliedCoupon = null;

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else localStorage.removeItem(SESSION_KEY);
}

function showToast(msg, type = 'default') {
  let c = document.getElementById('toast-container');
  if (!c) {
    c = document.createElement('div');
    c.id = 'toast-container';
    document.body.appendChild(c);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function getEffectivePrice(product, variantAdj = 0) {
  const base = product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;
  return Number(base) + Number(variantAdj || 0);
}

function getDiscountPercent(product) {
  if (!product.discountPrice || product.discountPrice >= product.price) return 0;
  return Math.round(((product.price - product.discountPrice) / product.price) * 100);
}

function startFlashSaleTimer() {
  if (flashTimerInterval) clearInterval(flashTimerInterval);
  const target = Date.now() + (3 * 3600 + 25 * 60 + 40) * 1000;
  function tick() {
    const hEl = document.getElementById('fs-h');
    const mEl = document.getElementById('fs-m');
    const sEl = document.getElementById('fs-s');
    if (!hEl || !mEl || !sEl) return;
    const diff = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const h = String(Math.floor(diff / 3600)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const s = String(diff % 60).padStart(2, '0');
    hEl.textContent = h;
    mEl.textContent = m;
    sEl.textContent = s;
  }
  tick();
  flashTimerInterval = setInterval(tick, 1000);
}

function logout() {
  setCurrentUser(null);
  appliedCoupon = null;
  showToast('Berhasil keluar dari akun.', 'success');
  if (window.location.pathname.includes('admin.html')) {
    window.location.href = 'index.html';
  } else {
    updateCustomerNav();
    showCustomerView('home');
  }
}

/* =========================================================
   BAGIAN PELANGGAN (index.html)
   ========================================================= */
let activeCategory = 'Semua';
let activeSearch = '';
let activeProductDetail = null;
let selectedVariantIndex = 0;

function initCustomerApp() {
  updateCustomerNav();
  showCustomerView('home');
  startFlashSaleTimer();
}

function updateCustomerNav() {
  const user = getCurrentUser();
  const db = getDB();
  const cartCount = user && db.carts[user.id]
    ? db.carts[user.id].reduce((sum, i) => sum + i.qty, 0)
    : 0;
  const badge = document.getElementById('nav-cart-badge');
  if (badge) badge.textContent = cartCount;

  const authBox = document.getElementById('nav-auth-area');
  if (!authBox) return;
  if (user) {
    authBox.innerHTML = `
      <button class="nav-btn" onclick="showCustomerView('orders')">📦 Pesanan</button>
      <button class="nav-btn" onclick="showCustomerView('profile')">👤 ${user.name.split(' ')[0]}</button>
      ${user.role === 'admin' ? `<a href="admin.html" class="nav-btn" style="background:#222;">⚙️ Admin</a>` : ''}
      <button class="nav-btn" onclick="logout()">Keluar</button>
    `;
  } else {
    authBox.innerHTML = `
      <button class="nav-btn" onclick="showCustomerView('login')">Masuk / Daftar</button>
    `;
  }
}

function doSearch() {
  const input = document.getElementById('search-input');
  activeSearch = (input ? input.value : '').trim().toLowerCase();
  showCustomerView('catalog');
}

function selectCategory(catName) {
  activeCategory = catName;
  showCustomerView('catalog');
}

function showCustomerView(view, param = null) {
  const root = document.getElementById('app-root');
  if (!root) return;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (view === 'home') renderHome(root);
  else if (view === 'catalog') renderCatalog(root);
  else if (view === 'product') renderProductDetail(root, param);
  else if (view === 'cart') renderCart(root);
  else if (view === 'checkout') renderCheckout(root);
  else if (view === 'orders') renderOrders(root);
  else if (view === 'profile') renderProfile(root);
  else if (view === 'login') renderAuth(root, 'login');
  else if (view === 'register') renderAuth(root, 'register');
}

function productCardHTML(p) {
  const disc = getDiscountPercent(p);
  const priceNow = getEffectivePrice(p);
  return `
    <div class="product-card" onclick="showCustomerView('product', ${p.id})">
      <div class="product-img-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        ${disc > 0 ? `<div class="discount-tag">-${disc}%</div>` : ''}
      </div>
      <div class="product-body">
        <div class="product-name">${p.name}</div>
        <div class="price-row">
          <span class="price-now">${formatRupiah(priceNow)}</span>
          ${disc > 0 ? `<span class="price-old">${formatRupiah(p.price)}</span>` : ''}
        </div>
        <div class="product-meta">
          <span>⭐ ${p.rating}</span>
          <span>Terjual ${p.sold}</span>
        </div>
      </div>
    </div>
  `;
}

function renderHome(root) {
  const db = getDB();
  const activeProducts = db.products.filter(p => p.active);
  const flashProducts = activeProducts.filter(p => p.isFlashSale);
  const featuredProducts = activeProducts.filter(p => p.isFeatured);

  root.innerHTML = `
    <div class="hero-banner">
      <div>
        <h1>✨ Toko Beauty Meysha</h1>
        <p>${db.settings.tagline}. Temukan skincare, makeup, bodycare, dan parfum original dengan promo spesial ala Shopee setiap hari.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-shopee" onclick="selectCategory('Semua')">Belanja Sekarang</button>
          <button class="btn btn-outline" onclick="showCustomerView('catalog')">Lihat Semua Produk</button>
        </div>
      </div>
      <div style="background:#fff;padding:16px 20px;border-radius:10px;box-shadow:var(--shadow);">
        <div style="font-size:12px;color:var(--muted);font-weight:700;">KODE VOUCHER HARI INI</div>
        <div style="font-size:18px;font-weight:800;color:var(--primary);margin:4px 0;">MEYSHA10</div>
        <div style="font-size:12px;">Diskon 10% min. belanja Rp 100.000</div>
      </div>
    </div>

    <div class="section-card">
      <div class="section-header">
        <div class="section-title">Kategori Pilihan</div>
      </div>
      <div class="category-grid">
        <div class="category-item ${activeCategory === 'Semua' ? 'active' : ''}" onclick="selectCategory('Semua')">
          <div class="cat-icon">🛍️</div>
          <div class="cat-name">Semua</div>
        </div>
        ${db.categories.map(c => `
          <div class="category-item ${activeCategory === c.name ? 'active' : ''}" onclick="selectCategory('${c.name}')">
            <div class="cat-icon">${c.icon}</div>
            <div class="cat-name">${c.name}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="section-card">
      <div class="section-header">
        <div class="section-title">
          <span class="flash-badge">⚡ FLASH SALE</span>
          <div class="timer-box">
            <span id="fs-h">03</span>:<span id="fs-m">25</span>:<span id="fs-s">40</span>
          </div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="selectCategory('Semua')">Lihat Semua</button>
      </div>
      <div class="product-grid">
        ${flashProducts.map(productCardHTML).join('')}
      </div>
    </div>

    <div class="section-card">
      <div class="section-header">
        <div class="section-title">💖 Rekomendasi Unggulan</div>
      </div>
      <div class="product-grid">
        ${featuredProducts.map(productCardHTML).join('')}
      </div>
    </div>
  `;
  startFlashSaleTimer();
}

function renderCatalog(root) {
  const db = getDB();
  let list = db.products.filter(p => p.active);
  if (activeCategory !== 'Semua') list = list.filter(p => p.category === activeCategory);
  if (activeSearch) {
    list = list.filter(p =>
      p.name.toLowerCase().includes(activeSearch) ||
      p.category.toLowerCase().includes(activeSearch) ||
      p.brand.toLowerCase().includes(activeSearch)
    );
  }

  root.innerHTML = `
    <div class="section-card" style="margin-top:16px;">
      <div class="section-header">
        <div class="section-title">Katalog: ${activeCategory} ${activeSearch ? `— "${activeSearch}"` : ''} (${list.length})</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm ${activeCategory === 'Semua' ? 'btn-primary' : 'btn-outline'}" onclick="activeSearch='';selectCategory('Semua')">Semua</button>
          ${db.categories.map(c => `
            <button class="btn btn-sm ${activeCategory === c.name ? 'btn-primary' : 'btn-outline'}" onclick="selectCategory('${c.name}')">${c.name}</button>
          `).join('')}
        </div>
      </div>
      ${list.length ? `<div class="product-grid">${list.map(productCardHTML).join('')}</div>` : `<p style="padding:24px;text-align:center;color:var(--muted);">Produk tidak ditemukan.</p>`}
    </div>
  `;
}

function renderProductDetail(root, productId) {
  const db = getDB();
  const p = db.products.find(x => x.id === productId);
  if (!p) {
    showCustomerView('home');
    return;
  }
  activeProductDetail = p;
  selectedVariantIndex = 0;
  const variant = p.variants[0];
  const priceNow = getEffectivePrice(p, variant.priceAdj);
  const disc = getDiscountPercent(p);
  const reviews = db.reviews.filter(r => r.productId === p.id);

  root.innerHTML = `
    <div class="section-card" style="margin-top:16px;">
      <button class="btn btn-outline btn-sm" style="margin-bottom:14px;" onclick="showCustomerView('catalog')">← Kembali ke Katalog</button>
      <div class="grid-2">
        <div>
          <img src="${p.image}" alt="${p.name}" style="width:100%;border-radius:10px;border:1px solid var(--border);aspect-ratio:1/1;object-fit:cover;">
        </div>
        <div>
          <div style="font-size:12px;color:var(--primary);font-weight:700;">${p.category} • ${p.brand}</div>
          <h2 style="margin:6px 0 10px;">${p.name}</h2>
          <div style="font-size:13px;color:var(--muted);margin-bottom:12px;">⭐ ${p.rating} (${reviews.length} ulasan) | Terjual ${p.sold} | Berat ${p.weight}g</div>
          <div style="background:var(--primary-light);padding:14px;border-radius:8px;margin-bottom:14px;">
            <span id="detail-price" class="price-now" style="font-size:26px;">${formatRupiah(priceNow)}</span>
            ${disc > 0 ? `<span class="price-old" style="font-size:15px;margin-left:8px;">${formatRupiah(p.price)}</span> <span class="flash-badge" style="margin-left:6px;">-${disc}%</span>` : ''}
          </div>
          <p style="font-size:14px;margin-bottom:16px;color:#444;">${p.description}</p>
          <div class="form-group">
            <label>Pilih Varian (Shade / Ukuran)</label>
            <div id="variant-buttons">
              ${p.variants.map((v, idx) => `
                <button type="button" class="variant-btn ${idx === 0 ? 'active' : ''}" onclick="chooseVariant(${idx})">
                  ${v.label} (Stok: ${v.stock})
                </button>
              `).join('')}
            </div>
          </div>
          <div class="form-group" style="max-width:120px;">
            <label>Jumlah</label>
            <input type="number" id="detail-qty" class="form-control" value="1" min="1" max="${variant.stock}">
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
            <button class="btn btn-primary" onclick="addToCart(${p.id}, false)">🛒 Tambah ke Keranjang</button>
            <button class="btn btn-shopee" onclick="addToCart(${p.id}, true)">Beli Sekarang</button>
            <button class="btn btn-outline" onclick="toggleWishlist(${p.id})">❤️ Wishlist</button>
          </div>
        </div>
      </div>
    </div>

    <div class="section-card">
      <div class="section-title" style="margin-bottom:12px;">Ulasan Pembeli (${reviews.length})</div>
      ${reviews.length ? reviews.map(r => `
        <div style="border-bottom:1px solid var(--border);padding:10px 0;">
          <div style="font-weight:700;font-size:14px;">${r.userName} <span style="color:#f59f00;">${'★'.repeat(r.rating)}</span></div>
          <div style="font-size:12px;color:var(--muted);">${r.createdAt}</div>
          <p style="font-size:14px;margin-top:4px;">${r.comment}</p>
        </div>
      `).join('') : '<p style="color:var(--muted);">Belum ada ulasan untuk produk ini.</p>'}
    </div>
  `;
}

function chooseVariant(idx) {
  selectedVariantIndex = idx;
  const p = activeProductDetail;
  const v = p.variants[idx];
  document.querySelectorAll('#variant-buttons .variant-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === idx);
  });
  document.getElementById('detail-price').textContent = formatRupiah(getEffectivePrice(p, v.priceAdj));
  const qtyEl = document.getElementById('detail-qty');
  qtyEl.max = v.stock;
  if (Number(qtyEl.value) > v.stock) qtyEl.value = Math.max(1, v.stock);
}

function addToCart(productId, goCheckout = false) {
  const user = getCurrentUser();
  if (!user) {
    showToast('Silakan login terlebih dahulu untuk menambah ke keranjang!', 'error');
    showCustomerView('login');
    return;
  }
  const db = getDB();
  const p = db.products.find(x => x.id === productId);
  const v = p.variants[selectedVariantIndex];
  const qty = Math.max(1, Number(document.getElementById('detail-qty')?.value || 1));
  if (v.stock < qty) {
    showToast('Stok varian tidak mencukupi!', 'error');
    return;
  }
  if (!db.carts[user.id]) db.carts[user.id] = [];
  const existing = db.carts[user.id].find(i => i.productId === p.id && i.variantSku === v.sku);
  if (existing) existing.qty = Math.min(v.stock, existing.qty + qty);
  else db.carts[user.id].push({ productId: p.id, variantSku: v.sku, variantLabel: v.label, qty });
  saveDB(db);
  updateCustomerNav();
  showToast('Produk ditambahkan ke keranjang!', 'success');
  if (goCheckout) showCustomerView('cart');
}

function toggleWishlist(productId) {
  const user = getCurrentUser();
  if (!user) {
    showToast('Silakan login untuk menyimpan wishlist.', 'error');
    showCustomerView('login');
    return;
  }
  const db = getDB();
  if (!db.wishlists[user.id]) db.wishlists[user.id] = [];
  const idx = db.wishlists[user.id].indexOf(productId);
  if (idx >= 0) {
    db.wishlists[user.id].splice(idx, 1);
    showToast('Dihapus dari wishlist.');
  } else {
    db.wishlists[user.id].push(productId);
    showToast('Disimpan ke wishlist!', 'success');
  }
  saveDB(db);
}

function renderCart(root) {
  const user = getCurrentUser();
  if (!user) {
    showToast('Wajib login untuk membuka keranjang.', 'error');
    showCustomerView('login');
    return;
  }
  const db = getDB();
  const items = db.carts[user.id] || [];
  let subtotal = 0;

  const rows = items.map((item, idx) => {
    const p = db.products.find(x => x.id === item.productId);
    if (!p) return '';
    const v = p.variants.find(vr => vr.sku === item.variantSku) || p.variants[0];
    const price = getEffectivePrice(p, v.priceAdj);
    const total = price * item.qty;
    subtotal += total;
    return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <img src="${p.image}" style="width:52px;height:52px;object-fit:cover;border-radius:6px;">
            <div><strong>${p.name}</strong><div style="font-size:12px;color:var(--muted);">Varian: ${item.variantLabel}</div></div>
          </div>
        </td>
        <td>${formatRupiah(price)}</td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="updateCartQty(${idx}, -1)">-</button>
          <span style="margin:0 8px;font-weight:700;">${item.qty}</span>
          <button class="btn btn-outline btn-sm" onclick="updateCartQty(${idx}, 1)">+</button>
        </td>
        <td style="font-weight:700;color:var(--shopee-orange);">${formatRupiah(total)}</td>
        <td><button class="btn btn-danger btn-sm" onclick="removeCartItem(${idx})">Hapus</button></td>
      </tr>
    `;
  }).join('');

  root.innerHTML = `
    <div class="section-card" style="margin-top:16px;">
      <div class="section-title" style="margin-bottom:14px;">🛒 Keranjang Belanja</div>
      ${items.length ? `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Produk</th><th>Harga</th><th>Jumlah</th><th>Subtotal</th><th>Aksi</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px;flex-wrap:wrap;gap:12px;">
          <div style="font-size:18px;font-weight:800;">Total Belanja: <span style="color:var(--shopee-orange);">${formatRupiah(subtotal)}</span></div>
          <button class="btn btn-shopee" onclick="showCustomerView('checkout')">Lanjut ke Checkout →</button>
        </div>
      ` : `<p style="color:var(--muted);">Keranjang Anda masih kosong. <button class="btn btn-primary btn-sm" onclick="showCustomerView('catalog')">Belanja Sekarang</button></p>`}
    </div>
  `;
}

function updateCartQty(idx, delta) {
  const user = getCurrentUser();
  const db = getDB();
  const item = db.carts[user.id][idx];
  const p = db.products.find(x => x.id === item.productId);
  const v = p.variants.find(vr => vr.sku === item.variantSku) || p.variants[0];
  item.qty = Math.max(1, Math.min(v.stock, item.qty + delta));
  saveDB(db);
  updateCustomerNav();
  renderCart(document.getElementById('app-root'));
}

function removeCartItem(idx) {
  const user = getCurrentUser();
  const db = getDB();
  db.carts[user.id].splice(idx, 1);
  saveDB(db);
  updateCustomerNav();
  renderCart(document.getElementById('app-root'));
}

function renderCheckout(root) {
  const user = getCurrentUser();
  if (!user) return showCustomerView('login');
  const db = getDB();
  const items = db.carts[user.id] || [];
  if (!items.length) return showCustomerView('cart');

  let subtotal = 0;
  let totalWeight = 0;
  items.forEach(item => {
    const p = db.products.find(x => x.id === item.productId);
    const v = p.variants.find(vr => vr.sku === item.variantSku) || p.variants[0];
    subtotal += getEffectivePrice(p, v.priceAdj) * item.qty;
    totalWeight += (p.weight || 100) * item.qty;
  });

  const weightKg = Math.max(1, Math.ceil(totalWeight / 1000));
  const shippingCost = weightKg * db.settings.shippingRatePerKg;
  let discount = 0;
  if (appliedCoupon && subtotal >= appliedCoupon.minSpend) {
    discount = appliedCoupon.type === 'percent'
      ? Math.round(subtotal * (appliedCoupon.value / 100))
      : appliedCoupon.value;
  }
  const grandTotal = Math.max(0, subtotal + shippingCost - discount);
  const uFull = db.users.find(u => u.id === user.id);
  const defAddr = uFull?.addresses?.[0]?.fullAddress || '';

  root.innerHTML = `
    <div class="section-card" style="margin-top:16px;">
      <div class="section-title" style="margin-bottom:16px;">💳 Checkout Pesanan</div>
      <form onsubmit="submitOrder(event)">
        <div class="grid-2">
          <div>
            <div class="form-group">
              <label>Nama Penerima</label>
              <input id="co-name" class="form-control" required value="${user.name}">
            </div>
            <div class="form-group">
              <label>No. HP / WhatsApp</label>
              <input id="co-phone" class="form-control" required value="${uFull?.phone || ''}">
            </div>
            <div class="form-group">
              <label>Alamat Pengiriman Lengkap</label>
              <textarea id="co-address" class="form-control" rows="3" required>${defAddr}</textarea>
            </div>
            <div class="form-group">
              <label>Jasa Pengiriman</label>
              <select id="co-courier" class="form-control">
                <option value="JNE Reguler">JNE Reguler (2-3 hari)</option>
                <option value="J&T Express">J&T Express (2-3 hari)</option>
                <option value="SiCepat BEST">SiCepat BEST (1-2 hari)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Metode Pembayaran</label>
              <select id="co-payment" class="form-control">
                <option value="Transfer Bank BCA">Transfer Bank BCA</option>
                <option value="DANA / OVO">DANA / OVO</option>
                <option value="COD (Bayar di Tempat)">COD (Bayar di Tempat)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Info Rekening Pembayaran</label>
              <div style="background:var(--primary-light);padding:10px;border-radius:6px;font-size:13px;">${db.settings.bankInfo}</div>
            </div>
          </div>
          <div>
            <div class="form-group">
              <label>Kode Kupon Promo (contoh: MEYSHA10 / CANTIK20K)</label>
              <div style="display:flex;gap:8px;">
                <input id="co-coupon" class="form-control" placeholder="Masukkan kode kupon" value="${appliedCoupon ? appliedCoupon.code : ''}">
                <button type="button" class="btn btn-outline" onclick="applyCouponCode(${subtotal})">Pakai</button>
              </div>
            </div>
            <div style="background:#fafafa;border:1px solid var(--border);border-radius:8px;padding:14px;margin-top:14px;">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Subtotal (${items.length} jenis produk)</span><strong>${formatRupiah(subtotal)}</strong></div>
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span>Ongkos Kirim (${weightKg} kg)</span><strong>${formatRupiah(shippingCost)}</strong></div>
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:var(--success);"><span>Diskon Kupon</span><strong>- ${formatRupiah(discount)}</strong></div>
              <hr style="margin:10px 0;border:none;border-top:1px solid var(--border);">
              <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:800;"><span>Total Tagihan</span><span style="color:var(--shopee-orange);">${formatRupiah(grandTotal)}</span></div>
            </div>
            <button type="submit" class="btn btn-shopee" style="width:100%;margin-top:16px;padding:12px;">Buat Pesanan Sekarang</button>
          </div>
        </div>
      </form>
    </div>
  `;
}

function applyCouponCode(subtotal) {
  const code = (document.getElementById('co-coupon').value || '').trim().toUpperCase();
  const db = getDB();
  const found = db.coupons.find(c => c.code === code && c.active);
  if (!found) {
    appliedCoupon = null;
    showToast('Kode kupon tidak valid atau sudah nonaktif.', 'error');
  } else if (subtotal < found.minSpend) {
    appliedCoupon = null;
    showToast(`Minimal belanja ${formatRupiah(found.minSpend)} untuk kupon ini.`, 'error');
  } else {
    appliedCoupon = found;
    showToast(`Kupon ${found.code} berhasil digunakan!`, 'success');
  }
  renderCheckout(document.getElementById('app-root'));
}

function submitOrder(e) {
  e.preventDefault();
  const user = getCurrentUser();
  const db = getDB();
  const items = db.carts[user.id] || [];
  if (!items.length) return;

  let subtotal = 0;
  let totalWeight = 0;
  const orderItems = items.map(item => {
    const p = db.products.find(x => x.id === item.productId);
    const v = p.variants.find(vr => vr.sku === item.variantSku) || p.variants[0];
    const price = getEffectivePrice(p, v.priceAdj);
    subtotal += price * item.qty;
    totalWeight += (p.weight || 100) * item.qty;
    v.stock = Math.max(0, v.stock - item.qty);
    return {
      productId: p.id,
      productName: p.name,
      variantSku: v.sku,
      variantLabel: v.label,
      price,
      qty: item.qty
    };
  });

  const weightKg = Math.max(1, Math.ceil(totalWeight / 1000));
  const shippingCost = weightKg * db.settings.shippingRatePerKg;
  const discount = appliedCoupon && subtotal >= appliedCoupon.minSpend
    ? (appliedCoupon.type === 'percent' ? Math.round(subtotal * appliedCoupon.value / 100) : appliedCoupon.value)
    : 0;
  const total = Math.max(0, subtotal + shippingCost - discount);

  const order = {
    id: 'MSY-' + Date.now().toString().slice(-6),
    userId: user.id,
    customerName: document.getElementById('co-name').value.trim(),
    phone: document.getElementById('co-phone').value.trim(),
    address: document.getElementById('co-address').value.trim(),
    courier: document.getElementById('co-courier').value,
    paymentMethod: document.getElementById('co-payment').value,
    subtotal,
    shippingCost,
    discount,
    total,
    status: 'pending',
    trackingNumber: '',
    paymentProof: '',
    items: orderItems,
    createdAt: new Date().toISOString().slice(0, 10)
  };

  db.orders.unshift(order);
  db.carts[user.id] = [];
  appliedCoupon = null;
  saveDB(db);
  updateCustomerNav();
  showToast(`Pesanan ${order.id} berhasil dibuat!`, 'success');
  showCustomerView('orders');
}

function statusBadge(status) {
  const map = {
    pending: ['status-pending', 'Menunggu Bayar'],
    paid: ['status-paid', 'Dibayar / Diproses'],
    shipped: ['status-shipped', 'Dikirim'],
    completed: ['status-completed', 'Selesai'],
    cancelled: ['status-cancelled', 'Dibatalkan']
  };
  const [cls, label] = map[status] || ['status-pending', status];
  return `<span class="status-badge ${cls}">${label}</span>`;
}

function renderOrders(root) {
  const user = getCurrentUser();
  if (!user) return showCustomerView('login');
  const db = getDB();
  const list = db.orders.filter(o => o.userId === user.id);

  root.innerHTML = `
    <div class="section-card" style="margin-top:16px;">
      <div class="section-title" style="margin-bottom:14px;">📦 Pesanan Saya (${list.length})</div>
      ${list.length ? list.map(o => `
        <div style="border:1px solid var(--border);border-radius:8px;padding:14px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <div><strong>${o.id}</strong> • <span style="font-size:12px;color:var(--muted);">${o.createdAt}</span></div>
            ${statusBadge(o.status)}
          </div>
          <div style="font-size:13px;margin-bottom:8px;">
            ${o.items.map(i => `${i.productName} (${i.variantLabel}) x${i.qty}`).join('<br>')}
          </div>
          <div style="font-size:13px;color:var(--muted);margin-bottom:8px;">
            Kurir: ${o.courier} ${o.trackingNumber ? `• Resi: <strong>${o.trackingNumber}</strong>` : ''} • Bayar: ${o.paymentMethod}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <strong style="color:var(--shopee-orange);">Total: ${formatRupiah(o.total)}</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${o.status === 'pending' ? `
                <button class="btn btn-primary btn-sm" onclick="uploadProofPrompt('${o.id}')">${o.paymentProof ? '✅ Bukti Terkirim' : '📤 Upload Bukti'}</button>
                <button class="btn btn-danger btn-sm" onclick="cancelOrder('${o.id}')">Batalkan</button>
              ` : ''}
              ${o.status === 'shipped' ? `<button class="btn btn-success btn-sm" onclick="confirmReceived('${o.id}')">Konfirmasi Terima Barang</button>` : ''}
              ${o.status === 'completed' ? `<button class="btn btn-outline btn-sm" onclick="writeReviewPrompt(${o.items[0].productId})">⭐ Tulis Ulasan</button>` : ''}
            </div>
          </div>
        </div>
      `).join('') : '<p style="color:var(--muted);">Belum ada riwayat pesanan.</p>'}
    </div>
  `;
}

function uploadProofPrompt(orderId) {
  const note = prompt('Masukkan nomor referensi / catatan bukti transfer Anda:', 'Transfer BCA a/n Nadia');
  if (!note) return;
  const db = getDB();
  const o = db.orders.find(x => x.id === orderId);
  if (o) o.paymentProof = note;
  saveDB(db);
  showToast('Bukti pembayaran terkirim! Menunggu verifikasi Admin.', 'success');
  renderOrders(document.getElementById('app-root'));
}

function cancelOrder(orderId) {
  if (!confirm('Batalkan pesanan ini? Stok akan dikembalikan.')) return;
  const db = getDB();
  const o = db.orders.find(x => x.id === orderId);
  if (o && o.status === 'pending') {
    o.status = 'cancelled';
    o.items.forEach(item => {
      const p = db.products.find(x => x.id === item.productId);
      const v = p?.variants.find(vr => vr.sku === item.variantSku);
      if (v) v.stock += item.qty;
    });
    saveDB(db);
    showToast('Pesanan dibatalkan.');
    renderOrders(document.getElementById('app-root'));
  }
}

function confirmReceived(orderId) {
  const db = getDB();
  const o = db.orders.find(x => x.id === orderId);
  if (o) o.status = 'completed';
  saveDB(db);
  showToast('Terima kasih! Pesanan selesai.', 'success');
  renderOrders(document.getElementById('app-root'));
}

function writeReviewPrompt(productId) {
  const user = getCurrentUser();
  const comment = prompt('Tulis ulasan Anda untuk produk ini:');
  if (!comment) return;
  const db = getDB();
  db.reviews.unshift({
    id: Date.now(),
    productId,
    userName: user.name,
    rating: 5,
    comment,
    createdAt: new Date().toISOString().slice(0, 10)
  });
  saveDB(db);
  showToast('Ulasan berhasil ditambahkan!', 'success');
}

function renderProfile(root) {
  const user = getCurrentUser();
  if (!user) return showCustomerView('login');
  const db = getDB();
  const wishIds = db.wishlists[user.id] || [];
  const wishProducts = db.products.filter(p => wishIds.includes(p.id));

  root.innerHTML = `
    <div class="section-card" style="margin-top:16px;">
      <div class="section-title" style="margin-bottom:10px;">👤 Profil Akun</div>
      <p><strong>Nama:</strong> ${user.name}</p>
      <p><strong>Email:</strong> ${user.email}</p>
      <p><strong>Role:</strong> ${user.role}</p>
    </div>
    <div class="section-card">
      <div class="section-title" style="margin-bottom:12px;">❤️ Wishlist Saya (${wishProducts.length})</div>
      ${wishProducts.length ? `<div class="product-grid">${wishProducts.map(productCardHTML).join('')}</div>` : '<p style="color:var(--muted);">Belum ada produk di wishlist.</p>'}
    </div>
  `;
}

function renderAuth(root, mode = 'login') {
  root.innerHTML = `
    <div class="section-card" style="max-width:440px;margin:28px auto;">
      <div class="section-title" style="margin-bottom:14px;">${mode === 'login' ? 'Masuk ke Akun' : 'Daftar Akun Baru'}</div>
      ${mode === 'login' ? `
        <form onsubmit="handleLogin(event)">
          <div class="form-group"><label>Email</label><input id="auth-email" type="email" class="form-control" required placeholder="pelanggan@meysha.test"></div>
          <div class="form-group"><label>Password</label><input id="auth-pass" type="password" class="form-control" required placeholder="password"></div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Masuk</button>
        </form>
        <div style="margin-top:12px;font-size:12px;color:var(--muted);background:var(--primary-light);padding:10px;border-radius:6px;">
          <strong>Akun Demo:</strong><br>
          Pelanggan: <code>pelanggan@meysha.test</code> / <code>password</code><br>
          Admin: <code>admin@meysha.test</code> / <code>password</code>
        </div>
        <p style="margin-top:12px;font-size:13px;text-align:center;">Belum punya akun? <a href="#" style="color:var(--primary);font-weight:700;" onclick="showCustomerView('register');return false;">Daftar di sini</a></p>
      ` : `
        <form onsubmit="handleRegister(event)">
          <div class="form-group"><label>Nama Lengkap</label><input id="reg-name" class="form-control" required></div>
          <div class="form-group"><label>Email</label><input id="reg-email" type="email" class="form-control" required></div>
          <div class="form-group"><label>Password</label><input id="reg-pass" type="password" class="form-control" required></div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Daftar Sekarang</button>
        </form>
        <p style="margin-top:12px;font-size:13px;text-align:center;">Sudah punya akun? <a href="#" style="color:var(--primary);font-weight:700;" onclick="showCustomerView('login');return false;">Masuk di sini</a></p>
      `}
    </div>
  `;
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('auth-email').value.trim().toLowerCase();
  const pass = document.getElementById('auth-pass').value;
  const db = getDB();
  const user = db.users.find(u => u.email.toLowerCase() === email && u.password === pass);
  if (!user) {
    showToast('Email atau password salah!', 'error');
    return;
  }
  setCurrentUser(user);
  updateCustomerNav();
  showToast(`Selamat datang, ${user.name}!`, 'success');
  if (user.role === 'admin') {
    window.location.href = 'admin.html';
  } else {
    showCustomerView('home');
  }
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const password = document.getElementById('reg-pass').value;
  const db = getDB();
  if (db.users.some(u => u.email.toLowerCase() === email)) {
    showToast('Email sudah terdaftar!', 'error');
    return;
  }
  const newUser = { id: Date.now(), name, email, password, role: 'customer', status: 'active', phone: '', addresses: [] };
  db.users.push(newUser);
  saveDB(db);
  setCurrentUser(newUser);
  updateCustomerNav();
  showToast('Registrasi berhasil!', 'success');
  showCustomerView('home');
}

/* =========================================================
   BAGIAN ADMIN (admin.html)
   ========================================================= */
function initAdminApp() {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    document.getElementById('admin-root').innerHTML = `
      <div class="section-card" style="max-width:440px;margin:40px auto;text-align:center;">
        <h2>Akses Khusus Admin</h2>
        <p style="color:var(--muted);margin:10px 0 18px;">Silakan login menggunakan akun Admin (<code>admin@meysha.test</code> / <code>password</code>).</p>
        <a href="index.html" class="btn btn-primary">Kembali ke Toko & Login</a>
      </div>
    `;
    return;
  }
  showAdminTab('dashboard');
}

function showAdminTab(tab) {
  const root = document.getElementById('admin-root');
  if (!root) return;
  if (tab === 'dashboard') renderAdminDashboard(root);
  else if (tab === 'products') renderAdminProducts(root);
  else if (tab === 'orders') renderAdminOrders(root);
  else if (tab === 'reports') renderAdminReports(root);
}

function renderAdminDashboard(root) {
  const db = getDB();
  const revenue = db.orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  const pendingCount = db.orders.filter(o => o.status === 'pending').length;
  const lowStockCount = db.products.reduce((acc, p) => acc + p.variants.filter(v => v.stock <= 10).length, 0);

  root.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-label">Total Pendapatan</div><div class="stat-value">${formatRupiah(revenue)}</div></div>
      <div class="stat-card"><div class="stat-label">Total Pesanan</div><div class="stat-value">${db.orders.length}</div></div>
      <div class="stat-card"><div class="stat-label">Menunggu Pembayaran</div><div class="stat-value">${pendingCount}</div></div>
      <div class="stat-card"><div class="stat-label">Varian Stok Menipis (≤10)</div><div class="stat-value">${lowStockCount}</div></div>
    </div>
    <div class="section-card">
      <div class="section-title" style="margin-bottom:12px;">Pesanan Terbaru</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Pelanggan</th><th>Total</th><th>Status</th><th>Tanggal</th></tr></thead>
          <tbody>
            ${db.orders.slice(0, 6).map(o => `
              <tr>
                <td><strong>${o.id}</strong></td>
                <td>${o.customerName}</td>
                <td>${formatRupiah(o.total)}</td>
                <td>${statusBadge(o.status)}</td>
                <td>${o.createdAt}</td>
              </tr>
            `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted);">Belum ada pesanan.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminProducts(root) {
  const db = getDB();
  root.innerHTML = `
    <div class="section-card">
      <div class="section-title" style="margin-bottom:12px;">+ Tambah Produk Baru</div>
      <form onsubmit="adminAddProduct(event)">
        <div class="grid-2">
          <div class="form-group"><label>Nama Produk</label><input id="ap-name" class="form-control" required></div>
          <div class="form-group"><label>Kategori</label><select id="ap-cat" class="form-control">${db.categories.map(c => `<option value="${c.name}">${c.name}</option>`).join('')}</select></div>
          <div class="form-group"><label>Harga Normal (Rp)</label><input id="ap-price" type="number" class="form-control" required></div>
          <div class="form-group"><label>Harga Diskon (Rp, opsional)</label><input id="ap-disc" type="number" class="form-control" value="0"></div>
          <div class="form-group"><label>Stok Awal</label><input id="ap-stock" type="number" class="form-control" value="20" required></div>
          <div class="form-group"><label>URL Gambar Produk</label><input id="ap-img" class="form-control" value="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80"></div>
        </div>
        <button type="submit" class="btn btn-primary">Simpan Produk</button>
      </form>
    </div>
    <div class="section-card">
      <div class="section-title" style="margin-bottom:12px;">Daftar Produk (${db.products.length})</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Stok Total</th><th>Aksi</th></tr></thead>
          <tbody>
            ${db.products.map(p => `
              <tr>
                <td><strong>${p.name}</strong></td>
                <td>${p.category}</td>
                <td>${formatRupiah(getEffectivePrice(p))}</td>
                <td>${p.variants.reduce((s, v) => s + v.stock, 0)}</td>
                <td><button class="btn btn-danger btn-sm" onclick="adminDeleteProduct(${p.id})">Hapus</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function adminAddProduct(e) {
  e.preventDefault();
  const db = getDB();
  const id = Date.now();
  const price = Number(document.getElementById('ap-price').value);
  const disc = Number(document.getElementById('ap-disc').value || 0);
  const stock = Number(document.getElementById('ap-stock').value || 0);
  db.products.unshift({
    id,
    sku: 'MS-' + String(id).slice(-4),
    name: document.getElementById('ap-name').value.trim(),
    category: document.getElementById('ap-cat').value,
    brand: 'Meysha Beauty',
    price,
    discountPrice: disc > 0 ? disc : 0,
    weight: 150,
    sold: 0,
    rating: 5.0,
    isFlashSale: disc > 0,
    isFeatured: true,
    active: true,
    image: document.getElementById('ap-img').value.trim(),
    description: 'Produk kecantikan original Toko Beauty Meysha.',
    variants: [{ sku: 'VAR-' + String(id).slice(-4), label: 'Standard', stock, priceAdj: 0 }]
  });
  saveDB(db);
  showToast('Produk baru berhasil ditambahkan!', 'success');
  renderAdminProducts(document.getElementById('admin-root'));
}

function adminDeleteProduct(id) {
  if (!confirm('Hapus produk ini?')) return;
  const db = getDB();
  db.products = db.products.filter(p => p.id !== id);
  saveDB(db);
  showToast('Produk dihapus.');
  renderAdminProducts(document.getElementById('admin-root'));
}

function renderAdminOrders(root) {
  const db = getDB();
  root.innerHTML = `
    <div class="section-card">
      <div class="section-title" style="margin-bottom:12px;">Kelola Pesanan & Verifikasi Pembayaran</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Pelanggan</th><th>Total</th><th>Bukti Bayar</th><th>Resi</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${db.orders.map(o => `
              <tr>
                <td><strong>${o.id}</strong></td>
                <td>${o.customerName}<div style="font-size:11px;color:var(--muted);">${o.courier}</div></td>
                <td>${formatRupiah(o.total)}</td>
                <td>${o.paymentProof || '<span style="color:var(--muted);">Belum ada</span>'}</td>
                <td>${o.trackingNumber || '-'}</td>
                <td>${statusBadge(o.status)}</td>
                <td style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${o.status === 'pending' ? `<button class="btn btn-primary btn-sm" onclick="adminVerifyOrder('${o.id}')">Verifikasi</button>` : ''}
                  ${o.status === 'paid' ? `<button class="btn btn-shopee btn-sm" onclick="adminShipOrder('${o.id}')">Input Resi</button>` : ''}
                </td>
              </tr>
            `).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--muted);">Belum ada pesanan masuk.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function adminVerifyOrder(orderId) {
  const db = getDB();
  const o = db.orders.find(x => x.id === orderId);
  if (o) {
    o.status = 'paid';
    o.items.forEach(item => {
      const p = db.products.find(x => x.id === item.productId);
      if (p) p.sold += item.qty;
    });
    saveDB(db);
    showToast(`Pesanan ${orderId} diverifikasi (Paid).`, 'success');
    renderAdminOrders(document.getElementById('admin-root'));
  }
}

function adminShipOrder(orderId) {
  const resi = prompt('Masukkan nomor resi pengiriman:');
  if (!resi) return;
  const db = getDB();
  const o = db.orders.find(x => x.id === orderId);
  if (o) {
    o.trackingNumber = resi.trim();
    o.status = 'shipped';
    saveDB(db);
    showToast(`Resi ${resi} disimpan! Status diubah ke Dikirim.`, 'success');
    renderAdminOrders(document.getElementById('admin-root'));
  }
}

function renderAdminReports(root) {
  const db = getDB();
  root.innerHTML = `
    <div class="section-card">
      <div class="section-header">
        <div class="section-title">Laporan Penjualan & Kupon Promo</div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-outline btn-sm" onclick="window.print()">🖨️ Cetak / PDF</button>
          <button class="btn btn-success btn-sm" onclick="exportOrdersCSV()">📥 Ekspor CSV</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID Pesanan</th><th>Tanggal</th><th>Pelanggan</th><th>Status</th><th>Total</th></tr></thead>
          <tbody>
            ${db.orders.map(o => `
              <tr><td>${o.id}</td><td>${o.createdAt}</td><td>${o.customerName}</td><td>${o.status}</td><td>${formatRupiah(o.total)}</td></tr>
            `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--muted);">Belum ada data transaksi.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function exportOrdersCSV() {
  const db = getDB();
  const rows = [['ID', 'Tanggal', 'Pelanggan', 'Kurir', 'Status', 'Total']];
  db.orders.forEach(o => rows.push([o.id, o.createdAt, o.customerName, o.courier, o.status, o.total]));
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'laporan-toko-beauty-meysha.csv';
  link.click();
}