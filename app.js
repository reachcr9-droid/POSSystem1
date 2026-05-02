'use strict';

/* ── Constants ──────────────────────────────────────────── */
const API_BASE = 'api';

const CATEGORY_COLORS = {
  'វ៉ែនតា':            'badge-blue',
  'នាឡិកា':            'badge-purple',
  'កងដៃ':              'badge-teal',
  'ពេជ្រ':              'badge-pink',
  'ចិញ្ចៀន':           'badge-coral',
  'កាបូប':             'badge-amber',
  'មួក':               'badge-gray',
  'ខ្សែក្រវ៉ាត់':      'badge-green',
  'វ៉ែនការពារពន្លឺ':    'badge-blue',
  'ផ្សេងៗ':            'badge-gray',
};

const CAT_ICONS = {
  'វ៉ែនតា':            '👓',
  'នាឡិកា':            '⌚',
  'កងដៃ':              '📿',
  'ពេជ្រ':              '💎',
  'ចិញ្ចៀន':           '💍',
  'កាបូប':             '👜',
  'មួក':               '🎩',
  'ខ្សែក្រវ៉ាត់':      '🪡',
  'វ៉ែនការពារពន្លឺ':    '🕶️',
  'ផ្សេងៗ':            '✨',
};

const CATS = [
  'វ៉ែនតា','វ៉ែនការពារពន្លឺ','នាឡិកា','កងដៃ',
  'ពេជ្រ','ចិញ្ចៀន','កាបូប','មួក','ខ្សែក្រវ៉ាត់','ផ្សេងៗ',
];

/* ── State ──────────────────────────────────────────────── */
let state = {
  products:  [],
  cart:      [],
  sales:     [],
  page:      'pos',
  search:    '',
  filterCat: 'ទាំងអស់',
  posTab:    'scan',
  posSearch: '',
  loading:   true,
};

/* ── API Helpers ────────────────────────────────────────── */
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}/${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'API error');
  }
  return res.json();
}

/* ── Bootstrap ──────────────────────────────────────────── */
async function loadState() {
  state.loading = true;
  render(); // show spinner
  try {
    const [products, sales] = await Promise.all([
      apiFetch('products.php'),
      apiFetch('sales.php'),
    ]);
    state.products = products;
    state.sales    = sales;
  } catch (e) {
    console.error('Failed to load data:', e);
    toast('ពុំអាចភ្ជាប់ Server បាន — ' + e.message, 'error');
  }
  state.loading = false;
  render();
}

/* ── Toast ──────────────────────────────────────────────── */
let _toastTimer;
function toast(msg, type = 'info') {
  const el = document.getElementById('toast');
  el.textContent  = msg;
  el.className    = `toast ${type}`;
  el.style.display = 'block';
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2400);
}

/* ── Navigation ─────────────────────────────────────────── */
function showPage(p) {
  state.page   = p;
  state.search = '';
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById('nav-' + p);
  if (btn) btn.classList.add('active');
  // Sync bottom nav (mobile)
  document.querySelectorAll('.bnav-btn').forEach(b => b.classList.remove('active'));
  const bnav = document.getElementById('bnav-' + p);
  if (bnav) bnav.classList.add('active');
  // Scroll main to top on page change (mobile UX)
  const main = document.getElementById('main-content');
  if (main) main.scrollTop = 0;
  render();
}

/* ── Helpers ────────────────────────────────────────────── */
function catIcon(c)  { return CAT_ICONS[c]       || '✨'; }
function catBadge(c) { return CATEGORY_COLORS[c] || 'badge-gray'; }
function usd(n)      { return '$' + Number(n).toFixed(2); }

function calcCart() {
  const sub   = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const disc  = sub >= 500 ? sub * 0.05 : 0;
  const tax   = (sub - disc) * 0.1;
  const total = sub - disc + tax;
  return { sub, disc, tax, total };
}

/* ── Render Router ──────────────────────────────────────── */
function render() {
  const el = document.getElementById('main-content');
  if (state.loading) {
    el.innerHTML = `
      <div class="empty-state" style="margin-top:6rem">
        <div class="empty-icon" style="animation:spin 1s linear infinite">⌛</div>
        <div class="empty-title">កំពុងទាញទិន្នន័យ...</div>
        <div class="empty-sub">ភ្ជាប់ទៅ Server</div>
      </div>`;
    return;
  }
  switch (state.page) {
    case 'pos':       el.innerHTML = renderPOS();      break;
    case 'quickadd':  el.innerHTML = renderQuickAdd(); break;
    case 'products':  el.innerHTML = renderProducts(); break;
    case 'sales':     el.innerHTML = renderSales();    break;
  }
  attachHandlers();
}

/* ── POS Page ───────────────────────────────────────────── */
function renderPOS() {
  const { sub, disc, tax, total } = calcCart();

  const cartHTML = state.cart.length === 0
    ? `<div class="empty-state">
        <div class="empty-icon">🛒</div>
        <div class="empty-title">កន្ត្រកទទេ</div>
        <div class="empty-sub">ស្គែនបាកូដ ឬ ស្វែងរកទំនិញ<br>ដើម្បីចាប់ផ្ដើម</div>
       </div>`
    : `<div class="cart-items">
        ${state.cart.map(item => `
        <div class="cart-item">
          <div class="item-icon">${catIcon(item.category)}</div>
          <div class="item-info">
            <div class="item-name">${item.name}</div>
            <div class="item-code">${item.barcode}</div>
          </div>
          <div class="qty-ctrl">
            <button class="qty-btn" onclick="changeQty('${item.id}',-1)">−</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn" onclick="changeQty('${item.id}',1)">+</button>
          </div>
          <div class="item-price">${usd(item.price * item.qty)}</div>
          <button class="btn btn-sm btn-ghost btn-danger" onclick="removeItem('${item.id}')">✕</button>
        </div>`).join('')}
       </div>`;

  const promoNote = sub >= 400 && sub < 500
    ? `<div class="promo-banner">✦ ទិញបន្ថែម ${usd(500 - sub)} ទៀត ដើម្បីបញ្ចុះ 5%</div>`
    : disc > 0
    ? `<div class="promo-banner">✦ បានបញ្ចុះ 5% ប្រូម៉ូសិន — ${usd(disc)} សន្សំ</div>`
    : '';

  const scanTab = state.posTab === 'scan';

  return `
  <div class="page-header">
    <div>
      <div class="page-title">គណនេយ្យ</div>
      <div class="page-sub">ចុច ✦ ស្គែន ✦ ឬ ✦ ស្វែងរក ✦ ដើម្បីបន្ថែមទំនិញ</div>
    </div>
  </div>

  <div class="cart-layout">
    <div>
      <div class="tabs">
        <button class="tab ${scanTab ? 'active' : ''}" onclick="state.posTab='scan';render()">☰ ស្គែនបាកូដ</button>
        <button class="tab ${!scanTab ? 'active' : ''}" onclick="state.posTab='search';render()">◎ ស្វែងរកទំនិញ</button>
      </div>

      ${scanTab ? `
      <div class="scanner-wrap">
        <svg class="scanner-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2"/>
          <line x1="7" y1="12" x2="17" y2="12"/>
        </svg>
        <input class="input" id="barcode-input" placeholder="ស្គែន ឬ វាយបាកូដ (ឧ. ACC-WCH-001)" autocomplete="off"/>
        <button class="btn btn-primary" onclick="scanBarcode()">បន្ថែម</button>
      </div>` : `
      <div class="search-bar">
        <div class="search-wrap" style="flex:1">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input class="input" id="pos-search" placeholder="ស្វែងរកតាមឈ្មោះ ឬ ប្រភេទ..." value="${state.posSearch || ''}"
            oninput="state.posSearch=this.value;renderPOSItems()"/>
        </div>
      </div>
      <div id="pos-items-grid"></div>`}

      <div class="card" style="margin-top:0">
        <div class="cart-header">
          <div class="cart-title">
            កន្ត្រក <span class="cart-count">${state.cart.length}</span>
          </div>
          ${state.cart.length > 0 ? `<button class="btn btn-sm btn-danger" onclick="clearCart()">× លុបទាំងអស់</button>` : ''}
        </div>
        ${cartHTML}
      </div>
    </div>

    <div>
      <div class="card order-panel">
        <div class="order-summary-title">✦ សង្ខេបការបញ្ជា</div>
        <div class="order-row"><span>តម្លៃសរុប</span><span class="mono">${usd(sub)}</span></div>
        ${disc > 0 ? `<div class="order-row discount"><span>បញ្ចុះតម្លៃ 5%</span><span class="mono">−${usd(disc)}</span></div>` : ''}
        <div class="order-row"><span>ពន្ធ (10%)</span><span class="mono">${usd(tax)}</span></div>
        <div class="order-divider"></div>
        <div class="order-total">
          <span>សរុប</span>
          <span class="order-total-amount">${usd(total)}</span>
        </div>
        ${promoNote}
        <div class="payment-section">
          <button class="btn btn-primary" onclick="checkout('សាច់ប្រាក់')">💵 &nbsp;បង់សាច់ប្រាក់</button>
          <button class="btn" onclick="checkout('កាតធនាគារ')">💳 &nbsp;បង់តាមកាត</button>
          <button class="btn" onclick="checkout('QR / អនឡាញ')">📱 &nbsp;QR / អនឡាញ</button>
        </div>
      </div>
    </div>
  </div>`;
}

/* ── POS Items Grid ─────────────────────────────────────── */
function renderPOSItems() {
  const grid = document.getElementById('pos-items-grid');
  if (!grid) return;
  const q     = (state.posSearch || '').toLowerCase();
  const items = state.products.filter(p =>
    (p.name.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    && p.stock > 0
  );
  grid.innerHTML = items.length === 0
    ? `<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text-muted)">រកមិនឃើញទំនិញ</div>`
    : items.map(p => `
      <div class="product-card" onclick="addToCartDirect('${p.id}')">
        <span class="p-icon">${catIcon(p.category)}</span>
        <div class="p-name">${p.name}</div>
        <div class="p-price">${usd(p.price)}</div>
        <div class="p-stock">ស្តុក: ${p.stock}</div>
      </div>`).join('');
}

/* ── Quick Add Page ─────────────────────────────────────── */
function renderQuickAdd() {
  const cats     = ['ទាំងអស់', ...new Set(state.products.map(p => p.category))];
  const filtered = state.products.filter(p => {
    const q  = state.search.toLowerCase();
    const mQ = !q || p.name.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q);
    const mC = state.filterCat === 'ទាំងអស់' || p.category === state.filterCat;
    return mQ && mC && p.stock > 0;
  });

  return `
  <div class="page-header">
    <div>
      <div class="page-title">បន្ថែមរហ័ស</div>
      <div class="page-sub">ចុចលើទំនិញដើម្បីបន្ថែមទៅកន្ត្រក</div>
    </div>
    <button class="btn" onclick="showPage('pos')">← ត្រលប់</button>
  </div>

  <div class="search-bar">
    <div class="search-wrap" style="flex:1">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
      </svg>
      <input class="input" placeholder="ស្វែងរក..." value="${state.search}" oninput="state.search=this.value;render()"/>
    </div>
  </div>

  <div class="filter-pills">
    ${cats.map(c => `
    <button class="pill ${state.filterCat === c ? 'active' : ''}" onclick="state.filterCat='${c}';render()">
      ${c === 'ទាំងអស់' ? '✦ ទាំងអស់' : catIcon(c) + ' ' + c}
    </button>`).join('')}
  </div>

  <div class="product-grid">
    ${filtered.length === 0
      ? `<div style="grid-column:1/-1;text-align:center;padding:2.5rem;color:var(--text-muted)">រកមិនឃើញទំនិញ</div>`
      : filtered.map(p => `
        <div class="product-card" onclick="addToCartDirect('${p.id}')">
          <span class="p-icon">${catIcon(p.category)}</span>
          <div class="p-name">${p.name}</div>
          <div class="p-price">${usd(p.price)}</div>
          <div class="p-stock">ស្តុក: ${p.stock}</div>
        </div>`).join('')}
  </div>`;
}

/* ── Products Page ──────────────────────────────────────── */
function renderProducts() {
  const cats     = ['ទាំងអស់', ...new Set(state.products.map(p => p.category))];
  const filtered = state.products.filter(p => {
    const q  = state.search.toLowerCase();
    const mQ = !q || p.name.toLowerCase().includes(q) || p.barcode.toLowerCase().includes(q);
    const mC = state.filterCat === 'ទាំងអស់' || p.category === state.filterCat;
    return mQ && mC;
  });
  const totalVal = state.products.reduce((s, p) => s + p.price * p.stock, 0);
  const totalQty = state.products.reduce((s, p) => s + p.stock, 0);
  const lowCount = state.products.filter(p => p.stock < 5).length;

  return `
  <div class="page-header">
    <div>
      <div class="page-title">ទំនិញ</div>
      <div class="page-sub">${state.products.length} ប្រភេទ • ${new Set(state.products.map(p => p.category)).size} ប្រភេទផ្សេងៗ</div>
    </div>
    <button class="btn btn-primary" onclick="openAddProduct()">+ បន្ថែមទំនិញ</button>
  </div>

  <div class="stats-grid">
    <div class="stat-card"><div class="stat-label">ទំនិញសរុប</div><div class="stat-value">${state.products.length}</div></div>
    <div class="stat-card"><div class="stat-label">ស្តុកសរុប</div><div class="stat-value">${totalQty}</div></div>
    <div class="stat-card"><div class="stat-label">តម្លៃស្តុក</div><div class="stat-value stat-gold" style="font-size:20px">${usd(totalVal)}</div></div>
    <div class="stat-card"><div class="stat-label">ស្តុកស្ទើរអស់</div><div class="stat-value ${lowCount > 0 ? 'stat-danger' : ''}">${lowCount}</div></div>
  </div>

  <div class="search-bar">
    <div class="search-wrap" style="flex:1">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
      </svg>
      <input class="input" placeholder="ស្វែងរកតាមឈ្មោះ ឬ បាកូដ..." value="${state.search}"
        oninput="state.search=this.value;render()"/>
    </div>
  </div>

  <div class="filter-pills">
    ${cats.map(c => `
    <button class="pill ${state.filterCat === c ? 'active' : ''}" onclick="state.filterCat='${c}';render()">
      ${c}
    </button>`).join('')}
  </div>

  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th>ឈ្មោះទំនិញ</th><th>បាកូដ</th><th>ប្រភេទ</th><th>តម្លៃ</th><th>ស្តុក</th><th style="width:110px"></th>
        </tr>
      </thead>
      <tbody>
        ${filtered.length === 0
          ? `<tr><td colspan="6" style="text-align:center;padding:2.5rem;color:var(--text-muted)">រកមិនឃើញទំនិញ</td></tr>`
          : filtered.map(p => `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:12px">
              <span style="font-size:22px">${catIcon(p.category)}</span>
              <span class="fw-600">${p.name}</span>
            </div>
          </td>
          <td class="mono text-muted" style="font-size:12px">${p.barcode}</td>
          <td><span class="badge ${catBadge(p.category)}">${p.category}</span></td>
          <td class="mono fw-600 text-gold">${usd(p.price)}</td>
          <td>
            <span class="badge ${p.stock >= 10 ? 'badge-green' : p.stock >= 5 ? 'badge-amber' : 'badge-red'}">
              ${p.stock} នៅសល់
            </span>
          </td>
          <td>
            <div class="flex-gap-6" style="justify-content:flex-end">
              <button class="btn btn-sm" onclick="openEditProduct('${p.id}')">កែ</button>
              <button class="btn btn-sm btn-danger" onclick="deleteProduct('${p.id}')">លុប</button>
            </div>
          </td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

/* ── Sales Page ─────────────────────────────────────────── */
function renderSales() {
  const rev      = state.sales.reduce((s, x) => s + x.total, 0);
  const avg      = state.sales.length ? rev / state.sales.length : 0;
  const today    = new Date().toLocaleDateString();
  const todayRev = state.sales
    .filter(s => s.date && s.date.startsWith(today))
    .reduce((s, x) => s + x.total, 0);

  return `
  <div class="page-header">
    <div>
      <div class="page-title">ប្រវត្តិការលក់</div>
      <div class="page-sub">ការទូទាត់ និង ចំណូលទាំងអស់</div>
    </div>
    <button class="btn" onclick="loadState()" title="ផ្ទុកឡើងវិញ">↻ ផ្ទុកឡើងវិញ</button>
  </div>

  <div class="stats-grid">
    <div class="stat-card"><div class="stat-label">ប្រតិបត្តិការ</div><div class="stat-value">${state.sales.length}</div></div>
    <div class="stat-card"><div class="stat-label">ចំណូលសរុប</div><div class="stat-value stat-gold" style="font-size:20px">${usd(rev)}</div></div>
    <div class="stat-card"><div class="stat-label">មធ្យមមួយការបញ្ជា</div><div class="stat-value" style="font-size:20px">${usd(avg)}</div></div>
    <div class="stat-card"><div class="stat-label">ចំណូលថ្ងៃនេះ</div><div class="stat-value stat-gold" style="font-size:20px">${usd(todayRev)}</div></div>
  </div>

  <div class="table-container">
    ${state.sales.length === 0
      ? `<div class="empty-state">
           <div class="empty-icon">📋</div>
           <div class="empty-title">មិនទាន់មានការលក់ទេ</div>
           <div class="empty-sub">បញ្ចប់ការទូទាត់ដំបូង<br>ដើម្បីឃើញប្រវត្តិនៅទីនេះ</div>
         </div>`
      : `<table>
           <thead>
             <tr>
               <th>វិក្កយបត្រ</th><th>កាលបរិច្ឆេទ</th><th>ទំនិញ</th>
               <th>វិធីទូទាត់</th><th>បញ្ចុះ</th><th style="text-align:right">សរុប</th><th></th>
             </tr>
           </thead>
           <tbody>
             ${[...state.sales].map(s => `
             <tr>
               <td class="mono text-muted" style="font-size:11px;white-space:nowrap">${s.invoiceNo || '—'}</td>
               <td class="text-muted" style="font-size:12px;white-space:nowrap">${s.date || ''}</td>
               <td style="font-size:12.5px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                 ${(s.items || []).map(i => i.name + ' ×' + i.qty).join(', ')}
               </td>
               <td>
                 <span class="badge ${s.method === 'សាច់ប្រាក់' ? 'badge-green' : s.method === 'កាតធនាគារ' ? 'badge-blue' : 'badge-purple'}">
                   ${s.method}
                 </span>
               </td>
               <td class="mono" style="font-size:12px;color:#50C8A0">
                 ${s.discount > 0 ? '−' + usd(s.discount) : '<span class="text-muted">—</span>'}
               </td>
               <td class="mono fw-600 text-gold" style="text-align:right">${usd(s.total)}</td>
               <td>
                 ${s.invoiceNo ? `<button class="btn btn-sm" onclick="showInvoice(state.sales.find(x=>x.invoiceNo==='${s.invoiceNo}'))">🧾</button>` : ''}
               </td>
             </tr>`).join('')}
           </tbody>
         </table>`}
  </div>`;
}

/* ── Attach Handlers ────────────────────────────────────── */
function attachHandlers() {
  const inp = document.getElementById('barcode-input');
  if (inp) {
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') scanBarcode(); });
    inp.focus();
  }
  if (state.posTab === 'search') renderPOSItems();
}

/* ── Cart Actions ───────────────────────────────────────── */
function scanBarcode() {
  const inp  = document.getElementById('barcode-input');
  const code = inp.value.trim();
  if (!code) return;
  const p = state.products.find(x => x.barcode.toLowerCase() === code.toLowerCase());
  if (!p)           { toast('រកមិនឃើញបាកូដ: ' + code, 'error'); inp.value = ''; return; }
  if (p.stock <= 0) { toast('ទំនិញអស់ស្តុក!', 'error');          inp.value = ''; return; }
  addToCart(p);
  inp.value = '';
  inp.focus();
}

function addToCartDirect(id) {
  const p = state.products.find(x => x.id === id);
  if (!p || p.stock <= 0) return;
  addToCart(p);
}

function addToCart(p) {
  const ex = state.cart.find(i => i.id === p.id);
  if (ex) {
    if (ex.qty >= p.stock) { toast('ដល់ស្តុកអតិបរិមា', 'info'); return; }
    ex.qty++;
  } else {
    state.cart.push({ ...p, qty: 1 });
  }
  toast('✓ បានបន្ថែម: ' + p.name, 'success');
  render();
}

function changeQty(id, delta) {
  const idx = state.cart.findIndex(i => i.id === id);
  if (idx < 0) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
  render();
}

function removeItem(id) {
  state.cart = state.cart.filter(i => i.id !== id);
  render();
}

function clearCart() {
  state.cart = [];
  render();
}

/* ── Checkout ───────────────────────────────────────────── */
async function checkout(method) {
  if (!state.cart.length) return;
  const { sub, disc, tax, total } = calcCart();

  const invoiceNo = 'INV-' + Date.now().toString().slice(-6);
  const sale = {
    invoiceNo,
    date:     new Date().toLocaleString(),
    items:    state.cart.map(i => ({ id: i.id, name: i.name, qty: i.qty, price: i.price, category: i.category })),
    method,
    subtotal: sub,
    discount: disc,
    tax,
    total,
  };

  // Optimistically update local stock
  state.cart.forEach(ci => {
    const p = state.products.find(x => x.id === ci.id);
    if (p) p.stock -= ci.qty;
  });

  state.cart = [];
  state.sales.unshift(sale);
  render();
  showInvoice(sale);

  // Persist to backend (server handles stock decrement transactionally)
  try {
    await apiFetch('sales.php', {
      method: 'POST',
      body: JSON.stringify(sale),
    });
    toast('✓ ការទូទាត់ត្រូវបានរក្សាទុក', 'success');
  } catch (e) {
    toast('⚠ រក្សាទុកបរាជ័យ — ' + e.message, 'error');
  }
}

/* ── Invoice Modal ──────────────────────────────────────── */
function showInvoice(sale) {
  const itemRows = (sale.items || []).map(i => `
    <tr>
      <td style="padding:8px 0;border-bottom:1px solid #2A2A2A">
        <span style="margin-right:6px">${catIcon(i.category)}</span>${i.name}
      </td>
      <td style="padding:8px 0;border-bottom:1px solid #2A2A2A;text-align:center">${i.qty}</td>
      <td style="padding:8px 0;border-bottom:1px solid #2A2A2A;text-align:right">${usd(i.price)}</td>
      <td style="padding:8px 0;border-bottom:1px solid #2A2A2A;text-align:right;font-weight:600">${usd(i.price * i.qty)}</td>
    </tr>`).join('');

  const html = `
  <div class="invoice-header">
    <div class="invoice-logo"><img width="40" height="40" src="src/logo.png" alt=""></div>
    <div class="invoice-shop">Roth Shop</div>
    <div class="invoice-tagline">POS System</div>
  </div>

  <div class="invoice-meta">
    <div class="invoice-meta-row"><span class="inv-label">វិក្កយបត្រ #</span><span class="inv-value mono">${sale.invoiceNo}</span></div>
    <div class="invoice-meta-row"><span class="inv-label">កាលបរិច្ឆេទ</span><span class="inv-value">${sale.date}</span></div>
    <div class="invoice-meta-row"><span class="inv-label">វិធីទូទាត់</span><span class="inv-value">${sale.method}</span></div>
  </div>

  <div class="invoice-divider"></div>

  <table style="width:100%;border-collapse:collapse;font-size:13.5px">
    <thead>
      <tr style="color:var(--text-secondary);font-size:11px;text-transform:uppercase;letter-spacing:.5px">
        <th style="padding-bottom:8px;text-align:left;font-weight:500">ទំនិញ</th>
        <th style="padding-bottom:8px;text-align:center;font-weight:500">ចំនួន</th>
        <th style="padding-bottom:8px;text-align:right;font-weight:500">តម្លៃ</th>
        <th style="padding-bottom:8px;text-align:right;font-weight:500">សរុប</th>
      </tr>
    </thead>
    <tbody>${itemRows}</tbody>
  </table>

  <div class="invoice-totals">
    <div class="inv-total-row"><span>តម្លៃសរុប</span><span class="mono">${usd(sale.subtotal)}</span></div>
    ${sale.discount > 0 ? `
    <div class="inv-total-row inv-discount"><span>បញ្ចុះតម្លៃ 5%</span><span class="mono">−${usd(sale.discount)}</span></div>` : ''}
    <div class="inv-total-row"><span>ពន្ធ (10%)</span><span class="mono">${usd(sale.tax)}</span></div>
    <div class="inv-total-row inv-grand-total"><span>សរុបទូទាត់</span><span class="mono">${usd(sale.total)}</span></div>
  </div>

  <div class="invoice-divider"></div>
  <div class="invoice-thanks">✦ អរគុណសម្រាប់ការទិញ ✦</div>

  <div class="invoice-actions">
    <button class="btn" onclick="closeModal()">បិទ</button>
    <button class="btn btn-primary" onclick="printInvoice()">🖨️ &nbsp;បោះពុម្ព</button>
  </div>`;

  showModal(html, 'invoice-modal');
}

function printInvoice() {
  window.print();
}

/* ── Product CRUD (API-backed) ──────────────────────────── */
async function deleteProduct(id) {
  if (!confirm('លុបទំនិញនេះ?')) return;
  try {
    await apiFetch(`products.php?id=${id}`, { method: 'DELETE' });
    state.products = state.products.filter(p => p.id !== id);
    toast('✓ ទំនិញបានលុប', 'success');
    render();
  } catch (e) {
    toast('លុបបរាជ័យ — ' + e.message, 'error');
  }
}

function openAddProduct() {
  showModal(buildModal('បន្ថែមទំនិញថ្មី', '', '', '', '', CATS[0], false));
}

function openEditProduct(id) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;
  showModal(buildModal('កែប្រែទំនិញ', p.name, p.barcode, p.price, p.stock, p.category, true, id));
}

function buildModal(title, name, barcode, price, stock, cat, isEdit, id = '') {
  return `
  <div class="modal-title">${title}</div>
  <div class="form-row">
    <label class="label">ឈ្មោះទំនិញ</label>
    <input class="input" id="f-name" placeholder="ឧ. វ៉ែនតា Aviator" value="${name}"/>
  </div>
  <div class="form-row">
    <label class="label">បាកូដ / SKU</label>
    <input class="input" id="f-barcode" placeholder="ឧ. ACC-SUN-003" value="${barcode}" style="font-family:var(--font-mono)"/>
  </div>
  <div class="grid2">
    <div class="form-row">
      <label class="label">តម្លៃ ($)</label>
      <input class="input" id="f-price" type="number" step="0.01" min="0" placeholder="0.00" value="${price}"/>
    </div>
    <div class="form-row">
      <label class="label">ចំនួនស្តុក</label>
      <input class="input" id="f-stock" type="number" min="0" placeholder="0" value="${stock}"/>
    </div>
  </div>
  <div class="form-row">
    <label class="label">ប្រភេទ</label>
    <select class="input" id="f-cat">
      ${CATS.map(c => `<option value="${c}" ${c === cat ? 'selected' : ''}>${catIcon(c)} ${c}</option>`).join('')}
    </select>
  </div>
  ${isEdit ? `<input type="hidden" id="f-id" value="${id}"/>` : ''}
  <div class="modal-footer">
    <button class="btn" onclick="closeModal()">បោះបង់</button>
    <button class="btn btn-primary" onclick="saveProduct(${isEdit})">${isEdit ? 'រក្សាទុក' : 'បន្ថែម'}</button>
  </div>`;
}

async function saveProduct(isEdit = false) {
  const name     = document.getElementById('f-name').value.trim();
  const barcode  = document.getElementById('f-barcode').value.trim();
  const price    = parseFloat(document.getElementById('f-price').value);
  const stock    = parseInt(document.getElementById('f-stock').value);
  const category = document.getElementById('f-cat').value;

  if (!name || !barcode || isNaN(price) || isNaN(stock)) {
    toast('សូមបំពេញព័ត៌មានទាំងអស់', 'error');
    return;
  }

  const payload = { name, barcode, price, stock, category };

  try {
    if (isEdit) {
      const id = document.getElementById('f-id').value;
      const updated = await apiFetch(`products.php?id=${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      const p = state.products.find(x => x.id === id);
      if (p) Object.assign(p, updated);
      toast('✓ ទំនិញបានកែប្រែ', 'success');
    } else {
      const created = await apiFetch('products.php', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      state.products.push(created);
      toast('✓ ទំនិញបានបន្ថែម', 'success');
    }
    closeModal();
    render();
  } catch (e) {
    toast('រក្សាទុកបរាជ័យ — ' + e.message, 'error');
  }
}

/* ── Modal Helpers ──────────────────────────────────────── */
function showModal(html, extraClass = '') {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id        = 'modal-overlay';
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
  const box = document.createElement('div');
  box.className = 'modal' + (extraClass ? ' ' + extraClass : '');
  box.innerHTML = html;
  overlay.appendChild(box);
  document.body.appendChild(overlay);
  const first = box.querySelector('input, select');
  if (first) first.focus();
}

function closeModal() {
  const el = document.getElementById('modal-overlay');
  if (el) el.remove();
}

/* ── Init ───────────────────────────────────────────────── */
loadState();
