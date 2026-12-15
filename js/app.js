/**
 * js/app.js
 * M/S DUTTA ENTERPRISE - GST Billing, Stock Management & Web Control Panel
 */

(function () {
  'use strict';

  // =========================================================================
  // CONSTANTS & CATEGORY DEFAULTS
  // =========================================================================
  const CATEGORY_DEFAULTS = {
    'Bike / Scooter Tyre': { hsn: '40114010', gst: 18, warranty: 0 },
    'Cycle Tyre': { hsn: '401150', gst: 5, warranty: 0 },
    'Inner Tube': { hsn: '401390', gst: 18, warranty: 0 },
    'Two-Wheeler Battery': { hsn: '850710', gst: 18, warranty: 48 },
    'Engine Oil / Lubricants': { hsn: '271019', gst: 18, warranty: 0 },
    'Cycle Spare Parts & Tools': { hsn: '87149910', gst: 5, warranty: 0 }
  };

  const DEFAULT_SHOP = {
    id: 'default',
    shop_name: 'M/S DUTTA ENTERPRISE',
    gstin: '19CTHPD7177B1ZN',
    phone: '9733046215',
    address: 'Bohar, Memari, Purba Bardhaman, West Bengal - 713146',
    state_name: 'West Bengal',
    state_code: '19',
    invoice_prefix: 'DE',
    default_print_size: 'A5',
    scrap_battery_stock: 0,
    last_backup_at: null
  };

  const SEED_PRODUCTS = [
    { id: 'sku-ceat-90-90-12', category: 'Bike / Scooter Tyre', brand: 'CEAT', model_name: 'Milaze TL', size_spec: '90/90-12', hsn: '40114010', gst_rate: 18, mrp: 1450, buy_rate: 1180, stock: 8, min_alert: 3, warranty_months: 0 },
    { id: 'sku-ceat-275-18', category: 'Bike / Scooter Tyre', brand: 'CEAT', model_name: 'Secura Zoom', size_spec: '2.75-18', hsn: '40114010', gst_rate: 18, mrp: 1680, buy_rate: 1380, stock: 6, min_alert: 3, warranty_months: 0 },
    { id: 'sku-mrf-300-17', category: 'Bike / Scooter Tyre', brand: 'MRF', model_name: 'NyloGrip Zapper', size_spec: '3.00-17', hsn: '40114010', gst_rate: 18, mrp: 1890, buy_rate: 1550, stock: 2, min_alert: 3, warranty_months: 0 },
    { id: 'sku-ralco-28-15', category: 'Cycle Tyre', brand: 'Ralco', model_name: 'Super Heavy Duty', size_spec: '28x1.5', hsn: '401150', gst_rate: 5, mrp: 340, buy_rate: 250, stock: 14, min_alert: 5, warranty_months: 0 },
    { id: 'sku-ceat-tube-18', category: 'Inner Tube', brand: 'CEAT', model_name: 'Butyl Bike Tube', size_spec: '2.75/3.00-18', hsn: '401390', gst_rate: 18, mrp: 290, buy_rate: 210, stock: 12, min_alert: 4, warranty_months: 0 },
    { id: 'sku-ralco-tube-28', category: 'Inner Tube', brand: 'Ralco', model_name: 'Cycle Tube', size_spec: '28x1.5', hsn: '401320', gst_rate: 5, mrp: 130, buy_rate: 85, stock: 20, min_alert: 5, warranty_months: 0 },
    { id: 'sku-exide-xltz4', category: 'Two-Wheeler Battery', brand: 'Exide', model_name: 'Xplore XLTZ4', size_spec: '12V 4Ah', hsn: '850710', gst_rate: 18, mrp: 1350, buy_rate: 1050, stock: 5, min_alert: 2, warranty_months: 48 },
    { id: 'sku-amaron-4lb', category: 'Two-Wheeler Battery', brand: 'Amaron', model_name: 'Pro Bike Rider', size_spec: '12V 4Ah', hsn: '850710', gst_rate: 18, mrp: 1390, buy_rate: 1090, stock: 4, min_alert: 2, warranty_months: 48 },
    { id: 'sku-castrol-activ-900', category: 'Engine Oil / Lubricants', brand: 'Castrol', model_name: 'Activ 4T 20W-40', size_spec: '900ml', hsn: '271019', gst_rate: 18, mrp: 420, buy_rate: 335, stock: 18, min_alert: 6, warranty_months: 0 },
    { id: 'sku-castrol-power1-1l', category: 'Engine Oil / Lubricants', brand: 'Castrol', model_name: 'Power1 Cruise 20W-50', size_spec: '1L', hsn: '271019', gst_rate: 18, mrp: 540, buy_rate: 430, stock: 10, min_alert: 4, warranty_months: 0 },
    { id: 'sku-hero-chain', category: 'Cycle Spare Parts & Tools', brand: 'Rolon', model_name: 'Cycle Chain Heavy', size_spec: '112 Links', hsn: '87149910', gst_rate: 5, mrp: 180, buy_rate: 125, stock: 9, min_alert: 3, warranty_months: 0 },
    { id: 'sku-godrej-lock', category: 'Cycle Spare Parts & Tools', brand: 'Link', model_name: 'Cycle Ring Lock', size_spec: 'Standard', hsn: '87149910', gst_rate: 18, mrp: 220, buy_rate: 155, stock: 2, min_alert: 3, warranty_months: 0 }
  ];

  // =========================================================================
  // APPLICATION STATE
  // =========================================================================
  const state = {
    currentScreen: 'dashboard',
    dashSubView: 'overview',
    stockSubView: 'cards',
    shop: { ...DEFAULT_SHOP },
    products: [],
    customers: [],
    invoices: [],
    warranties: [],
    purchases: [],
    cart: [],
    paymentMode: 'Cash',
    stockPage: 1,
    stockPageSize: 25,
    stockSortBy: 'updated_at',
    stockSortDir: 'desc',
    khataPage: 1,
    khataPageSize: 25,
    khataSortBy: 'date',
    khataSortDir: 'desc',
    invoicePage: 1,
    invoicePageSize: 25,
    invoiceSortBy: 'date',
    invoiceSortDir: 'desc',
    dirSubTab: 'Customer',
    dirPage: 1,
    dirPageSize: 25,
    dirSortBy: 'date',
    dirSortDir: 'desc',
    deferredInstallPrompt: null
  };

  // =========================================================================
  // VALIDATION HELPERS (STRICT RULES)
  // =========================================================================
  function validateCustomerName(name) {
    const trimmed = (name || '').trim();
    if (!trimmed) return { valid: false, msg: 'Customer name is required.' };
    if (!/^[A-Za-z\s.'/-]+$/.test(trimmed)) {
      return { valid: false, msg: 'Name must contain letters, spaces, and . \' / - only (no digits).' };
    }
    if (!/[A-Za-z]/.test(trimmed)) {
      return { valid: false, msg: 'Name must contain at least one letter.' };
    }
    return { valid: true, value: trimmed };
  }

  function validateIndianMobile(phone) {
    const trimmed = (phone || '').trim();
    if (!/^[6-9]\d{9}$/.test(trimmed)) {
      return { valid: false, msg: 'Enter a valid 10-digit Indian mobile number starting with 6-9.' };
    }
    if (/^(\d)\1{9}$/.test(trimmed)) {
      return { valid: false, msg: 'Repeated-digit mobile numbers (e.g. 9999999999) are not allowed.' };
    }
    const dummySeq = ['1234567890', '0123456789', '9876543210', '6789012345', '7890123456', '8901234567'];
    if (dummySeq.includes(trimmed)) {
      return { valid: false, msg: 'Sequential dummy mobile numbers are not allowed.' };
    }
    return { valid: true, value: trimmed };
  }

  function validateGSTIN(gstin) {
    const trimmed = (gstin || '').trim().toUpperCase();
    if (!trimmed) return { valid: true, value: '' };
    const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!regex.test(trimmed)) {
      return { valid: false, msg: 'Invalid 15-character Indian GSTIN format (e.g. 19CTHPD7177B1ZN).' };
    }
    return { valid: true, value: trimmed };
  }

  function validateIntegerStock(rawVal, label = 'Stock count', min = 0) {
    const str = String(rawVal ?? '').trim();
    if (!/^\d+$/.test(str)) {
      return { valid: false, msg: `${label} must be a whole integer (no decimals or negatives).` };
    }
    const n = Number(str);
    if (!Number.isInteger(n) || n < min) {
      return { valid: false, msg: `${label} must be an integer >= ${min}.` };
    }
    return { valid: true, value: n };
  }

  function validateMRPAndBuyRate(mrpRaw, buyRateRaw = 0) {
    const mrp = Number(mrpRaw);
    const buyRate = Number(buyRateRaw || 0);
    if (!Number.isFinite(mrp) || mrp <= 0) {
      return { valid: false, msg: 'MRP must be greater than 0.' };
    }
    if (!Number.isFinite(buyRate) || buyRate < 0) {
      return { valid: false, msg: 'Purchase price cannot be negative.' };
    }
    if (buyRate > 0 && mrp < buyRate) {
      return { valid: false, msg: `MRP (${fmtINR(mrp)}) cannot be less than purchase price (${fmtINR(buyRate)}).` };
    }
    return { valid: true, mrp, buyRate };
  }

  function validateEmail(email) {
    const trimmed = (email || '').trim().toLowerCase();
    if (!trimmed) return { valid: true, value: '' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return { valid: false, msg: 'Enter a valid Email ID (e.g. name@example.com).' };
    }
    return { valid: true, value: trimmed };
  }

  function getNextPartyId(prefix, existingIds = []) {
    const set = new Set(existingIds.map((x) => String(x || '').toUpperCase().replace(/-/g, '')));
    let seq = 1;
    let candidate = `${prefix}${String(seq).padStart(4, '0')}`;
    while (set.has(candidate)) {
      seq++;
      candidate = `${prefix}${String(seq).padStart(4, '0')}`;
    }
    return candidate;
  }

  function validateUniqueParty({ type, excludeId = '', name = '', phone = '', email = '', gstin = '' }) {
    const cleanName = (name || '').trim().toLowerCase();
    const cleanPhone = (phone || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanGstin = (gstin || '').trim().toUpperCase();

    // Check against ALL Customers
    for (const c of state.customers) {
      if (type === 'Customer' && c.id === excludeId) continue;
      if (cleanPhone && c.phone === cleanPhone) {
        return { valid: false, msg: `Customer already registered with this Mobile No (${cleanPhone} — ${c.name}).` };
      }
      if (cleanEmail && (c.email || '').trim().toLowerCase() === cleanEmail) {
        return { valid: false, msg: `Customer already registered with this Email ID (${cleanEmail} — ${c.name}).` };
      }
      if (cleanGstin && (c.gstin || '').trim().toUpperCase() === cleanGstin) {
        return { valid: false, msg: `Customer already registered with this GSTIN (${cleanGstin} — ${c.name}).` };
      }
      if (type === 'Customer' && cleanName && (c.name || '').trim().toLowerCase() === cleanName) {
        return { valid: false, msg: `Customer already registered with this Name ("${c.name}" — ${c.phone}).` };
      }
    }

    // Check against ALL Distributors / Suppliers
    const meta = getDistributorsMeta();
    const supNames = getUniqueSuppliers();
    for (const sName of supNames) {
      const key = sName.toLowerCase();
      if (type === 'Distributor' && key === excludeId) continue;
      const m = meta[key] || {};
      if (type === 'Distributor' && cleanName && key === cleanName) {
        return { valid: false, msg: `Distributor already registered with this Name ("${sName}").` };
      }
      if (cleanPhone && m.phone === cleanPhone) {
        return { valid: false, msg: `Distributor already registered with this Mobile No (${cleanPhone} — ${sName}).` };
      }
      if (cleanEmail && (m.email || '').trim().toLowerCase() === cleanEmail) {
        return { valid: false, msg: `Distributor already registered with this Email ID (${cleanEmail} — ${sName}).` };
      }
      if (cleanGstin && (m.gstin || '').trim().toUpperCase() === cleanGstin) {
        return { valid: false, msg: `Distributor already registered with this GSTIN (${cleanGstin} — ${sName}).` };
      }
    }
    return { valid: true };
  }

  // =========================================================================
  // FORMATTING & INDIAN RUPEE WORDS
  // =========================================================================
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtINR(num) {
    const n = Number(num || 0);
    return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  const IST_TIMEZONE = 'Asia/Kolkata';

  function fmtDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('en-IN', {
      timeZone: IST_TIMEZONE,
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function fmtDateTimeIST(dateInput = new Date()) {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleString('en-IN', {
      timeZone: IST_TIMEZONE,
      dateStyle: 'medium',
      timeStyle: 'short'
    }) + ' IST';
  }

  function numberToIndianWords(amount) {
    const num = Math.round(Number(amount || 0));
    if (num === 0) return 'Zero Rupees Only';
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seven' + 'ty', 'Eighty', 'Ninety'];

    function twoDigits(n) {
      if (n < 20) return ones[n];
      return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    }

    function threeDigits(n) {
      if (n === 0) return '';
      if (n < 100) return twoDigits(n);
      return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + twoDigits(n % 100) : '');
    }

    let n = num;
    const crore = Math.floor(n / 10000000); n %= 10000000;
    const lakh = Math.floor(n / 100000); n %= 100000;
    const thousand = Math.floor(n / 1000); n %= 1000;
    const rest = n;

    const parts = [];
    if (crore) parts.push(threeDigits(crore) + ' Crore');
    if (lakh) parts.push(twoDigits(lakh) + ' Lakh');
    if (thousand) parts.push(twoDigits(thousand) + ' Thousand');
    if (rest) parts.push(threeDigits(rest));

    return parts.join(' ') + ' Rupees Only';
  }

  const activeLocks = new Set();

  async function withActionLock(key, asyncFn) {
    if (activeLocks.has(key)) return;
    activeLocks.add(key);
    try {
      return await asyncFn();
    } finally {
      activeLocks.delete(key);
    }
  }

  async function withFormLock(formEl, key, asyncFn) {
    if (activeLocks.has(key)) return;
    activeLocks.add(key);
    const submitBtns = formEl ? Array.from(formEl.querySelectorAll('button[type="submit"], input[type="submit"]')) : [];
    submitBtns.forEach((b) => { b.disabled = true; b.classList.add('opacity-60', 'cursor-not-allowed'); });
    try {
      return await asyncFn();
    } finally {
      activeLocks.delete(key);
      submitBtns.forEach((b) => { b.disabled = false; b.classList.remove('opacity-60', 'cursor-not-allowed'); });
    }
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const colors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-rose-600 text-white',
      warning: 'bg-amber-500 text-slate-900',
      info: 'bg-slate-900 text-white'
    };
    const el = document.createElement('div');
    el.className = `${colors[type] || colors.info} px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold pointer-events-auto transition-all`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 250);
    }, 3200);
  }

  // =========================================================================
  // INITIALIZATION & DATA LOADING
  // =========================================================================
  async function init() {
    registerServiceWorker();
    setupInstallPrompt();
    setupEventListeners();

    await DuttaSync.openDB();
    await loadAllFromIDB();

    // Seed defaults on very first run
    if (!state.shop || !state.shop.shop_name) {
      state.shop = { ...DEFAULT_SHOP };
      await DuttaSync.saveRecord('shop_settings', state.shop);
    }
    if (state.products.length === 0) {
      for (const p of SEED_PRODUCTS) {
        await DuttaSync.saveRecord('products', p);
      }
      state.products = await DuttaSync.idbGetAll('products');
    }

    applyShopHeader();
    populateCategoryFilters();
    updateNextInvoiceLabel();
    renderAll();
    updateSyncStatusUI();
    checkBackupReminder();
    updateStorageStatusBox();

    // Try background sync if configured & online
    if (navigator.onLine && DuttaSync.isSupabaseConfigured()) {
      syncWithCloud(false);
    }

    if (window.lucide) lucide.createIcons();
  }

  async function loadAllFromIDB() {
    const [shops, products, customers, invoices, warranties, purchases] = await Promise.all([
      DuttaSync.idbGetAll('shop_settings'),
      DuttaSync.idbGetAll('products'),
      DuttaSync.idbGetAll('customers'),
      DuttaSync.idbGetAll('invoices'),
      DuttaSync.idbGetAll('warranties'),
      DuttaSync.idbGetAll('purchases')
    ]);
    state.shop = shops.find((s) => s.id === 'default') || shops[0] || { ...DEFAULT_SHOP };
    state.products = products.sort((a, b) => (a.brand + a.model_name).localeCompare(b.brand + b.model_name));
    state.customers = customers.sort((a, b) => (b.balance_due || 0) - (a.balance_due || 0));
    state.invoices = invoices.sort((a, b) => new Date(b.date_iso) - new Date(a.date_iso));
    state.warranties = warranties.sort((a, b) => new Date(b.purchase_date) - new Date(a.purchase_date));
    state.purchases = purchases.sort((a, b) => new Date(b.date_iso) - new Date(a.date_iso));
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('SW registration failed:', err);
      });
    }
  }

  function setupInstallPrompt() {
    const btn = document.getElementById('btn-install-pwa');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      btn.classList.remove('hidden');
    });
    btn.addEventListener('click', async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      const { outcome } = await state.deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        btn.classList.add('hidden');
      }
      state.deferredInstallPrompt = null;
    });
  }

  // =========================================================================
  // NAVIGATION & EVENT LISTENERS
  // =========================================================================
  function navigate(screenName) {
    state.currentScreen = screenName;
    document.querySelectorAll('.screen-section').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `screen-${screenName}`);
    });
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      const active = btn.dataset.nav === screenName;
      btn.classList.toggle('bg-amber-100', active);
      btn.classList.toggle('text-amber-950', active);
      btn.classList.toggle('border', active);
      btn.classList.toggle('border-amber-300', active);
      btn.classList.toggle('shadow-xs', active);
      btn.classList.toggle('text-slate-600', !active);
      btn.classList.toggle('hover:bg-slate-100', !active);
    });
    document.querySelectorAll('.mob-nav-btn').forEach((btn) => {
      const active = btn.dataset.nav === screenName;
      btn.classList.toggle('text-amber-700', active);
      btn.classList.toggle('bg-amber-50', active);
      btn.classList.toggle('rounded-xl', active);
      btn.classList.toggle('font-bold', active);
      btn.classList.toggle('text-slate-500', !active);
    });

    if (screenName === 'settings') {
      populateSettingsForm();
      updateStorageStatusBox();
    }
    if (window.lucide) lucide.createIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const PAYMENT_MODE_STYLES = {
    'Cash': {
      active: 'bg-emerald-600 text-white border-emerald-600 shadow-xs',
      inactive: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
      badge: 'bg-emerald-100 text-emerald-800 border border-emerald-200'
    },
    'UPI': {
      active: 'bg-blue-600 text-white border-blue-600 shadow-xs',
      inactive: 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100',
      badge: 'bg-blue-100 text-blue-800 border border-blue-200'
    },
    'Card': {
      active: 'bg-purple-600 text-white border-purple-600 shadow-xs',
      inactive: 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100',
      badge: 'bg-purple-100 text-purple-800 border border-purple-200'
    },
    'Credit / Udhar': {
      active: 'bg-rose-600 text-white border-rose-600 shadow-xs',
      inactive: 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100',
      badge: 'bg-rose-100 text-rose-800 border border-rose-200'
    }
  };

  function getPaymentModeBadgeClass(mode) {
    return (PAYMENT_MODE_STYLES[mode] || PAYMENT_MODE_STYLES['Cash']).badge;
  }

  function setupEventListeners() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });

    // Dashboard sub-views (Overview / Profit & Loss)
    document.querySelectorAll('[data-dash-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dashSubView = btn.dataset.dashTab;
        document.querySelectorAll('.dash-tab-btn').forEach((b) => {
          const active = b.dataset.dashTab === state.dashSubView;
          b.className = active
            ? 'dash-tab-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white shrink-0 flex items-center gap-1.5'
            : 'dash-tab-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 shrink-0 flex items-center gap-1.5';
        });
        document.getElementById('dash-view-overview').classList.toggle('hidden', state.dashSubView !== 'overview');
        document.getElementById('dash-view-pnl').classList.toggle('hidden', state.dashSubView !== 'pnl');
        if (state.dashSubView === 'pnl') renderProfitLoss();
        if (window.lucide) lucide.createIcons();
      });
    });

    // Stock sub-views
    document.querySelectorAll('[data-stock-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.stockSubView = btn.dataset.stockTab;
        document.querySelectorAll('.stock-tab-btn').forEach((b) => {
          const active = b.dataset.stockTab === state.stockSubView;
          b.className = active
            ? 'stock-tab-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white shrink-0'
            : 'stock-tab-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 shrink-0';
        });
        document.getElementById('stock-view-cards').classList.toggle('hidden', state.stockSubView !== 'cards');
        document.getElementById('stock-view-bulk').classList.toggle('hidden', state.stockSubView !== 'bulk');
        document.getElementById('stock-view-distributor').classList.toggle('hidden', state.stockSubView !== 'distributor');
        renderStock();
      });
    });

    // POS Product Search Autocomplete
    const posSearch = document.getElementById('pos-product-search');
    const posClear = document.getElementById('pos-search-clear');
    posSearch.addEventListener('input', () => {
      posClear.classList.toggle('hidden', !posSearch.value);
      renderPosAutocomplete(posSearch.value);
    });
    posSearch.addEventListener('focus', () => {
      if (posSearch.value.trim()) renderPosAutocomplete(posSearch.value);
    });
    posClear.addEventListener('click', () => {
      posSearch.value = '';
      posClear.classList.add('hidden');
      document.getElementById('pos-autocomplete-list').classList.add('hidden');
    });

    // POS Customer Autocomplete (Name + 10-digit Mobile)
    const custNameInput = document.getElementById('pos-cust-name');
    custNameInput.addEventListener('input', () => renderCustomerAutocomplete(custNameInput.value, 'pos-cust-dropdown'));
    custNameInput.addEventListener('focus', () => renderCustomerAutocomplete(custNameInput.value, 'pos-cust-dropdown'));

    const custPhoneInput = document.getElementById('pos-cust-phone');
    custPhoneInput.addEventListener('input', () => {
      const val = custPhoneInput.value.trim();
      renderCustomerAutocomplete(val, 'pos-phone-dropdown');
      if (/^\d{10}$/.test(val)) {
        const match = state.customers.find((c) => c.phone === val);
        if (match) {
          selectCustomer(match.id);
          showToast(`Auto-filled customer: ${match.name}`, 'info');
        }
      }
    });
    custPhoneInput.addEventListener('focus', () => renderCustomerAutocomplete(custPhoneInput.value, 'pos-phone-dropdown'));

    // Close dropdowns on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#pos-product-search') && !e.target.closest('#pos-autocomplete-list')) {
        document.getElementById('pos-autocomplete-list').classList.add('hidden');
      }
      if (!e.target.closest('#pos-cust-name') && !e.target.closest('#pos-cust-dropdown')) {
        document.getElementById('pos-cust-dropdown').classList.add('hidden');
      }
      if (!e.target.closest('#pos-cust-phone') && !e.target.closest('#pos-phone-dropdown')) {
        document.getElementById('pos-phone-dropdown').classList.add('hidden');
      }
      if (!e.target.closest('#dist-supplier-name') && !e.target.closest('#dist-supplier-dropdown')) {
        document.getElementById('dist-supplier-dropdown').classList.add('hidden');
      }
      if (!e.target.closest('#dist-item-search') && !e.target.closest('#dist-item-dropdown')) {
        document.getElementById('dist-item-dropdown').classList.add('hidden');
      }
    });

    // POS Pricing, Tax, Exchange listeners
    ['pos-pricing-mode', 'pos-tax-type', 'pos-exchange-qty', 'pos-exchange-amt'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderPosTotals);
    });

    // POS Payment Mode buttons
    document.querySelectorAll('.pay-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.paymentMode = btn.dataset.pay;
        document.querySelectorAll('.pay-mode-btn').forEach((b) => {
          const active = b.dataset.pay === state.paymentMode;
          const st = PAYMENT_MODE_STYLES[b.dataset.pay] || PAYMENT_MODE_STYLES['Cash'];
          b.className = `pay-mode-btn px-2 py-2 rounded-xl border text-xs font-bold transition ${active ? st.active : st.inactive}`;
        });
        const isUdhar = state.paymentMode === 'Credit / Udhar';
        document.getElementById('lbl-name-req').classList.toggle('hidden', !isUdhar);
        document.getElementById('lbl-phone-req').classList.toggle('hidden', !isUdhar);
      });
    });

    // Distributor Autocompletes
    const distSup = document.getElementById('dist-supplier-name');
    distSup.addEventListener('input', () => renderSupplierAutocomplete(distSup.value));
    distSup.addEventListener('focus', () => renderSupplierAutocomplete(distSup.value));

    const distItem = document.getElementById('dist-item-search');
    distItem.addEventListener('input', () => renderDistItemAutocomplete(distItem.value));
    distItem.addEventListener('focus', () => renderDistItemAutocomplete(distItem.value));

    // Enforce max=today (IST) on all date pickers so future dates cannot be selected
    const enforceMaxToday = (el) => {
      if (!el) return;
      const today = getLocalDateStr();
      el.max = today;
      if (el.value && el.value > today) {
        el.value = today;
        showToast('Future date is not allowed.', 'warning');
      }
    };
    document.querySelectorAll('input[type="date"]').forEach(enforceMaxToday);
    document.addEventListener('focusin', (e) => {
      if (e.target && e.target.matches('input[type="date"]')) {
        e.target.max = getLocalDateStr();
      }
    });
    document.addEventListener('change', (e) => {
      if (e.target && e.target.matches('input[type="date"]')) {
        enforceMaxToday(e.target);
      }
    });

    // Filters
    const dashDatePicker = document.getElementById('dash-date-picker');
    if (dashDatePicker) {
      if (!dashDatePicker.value) dashDatePicker.value = getLocalDateStr();
      dashDatePicker.addEventListener('change', renderDashboard);
    }
    const dashTodayBtn = document.getElementById('dash-date-today-btn');
    if (dashTodayBtn) {
      dashTodayBtn.addEventListener('click', () => {
        if (dashDatePicker) dashDatePicker.value = getLocalDateStr();
        renderDashboard();
      });
    }
    document.getElementById('stock-filter-search').addEventListener('input', () => {
      state.stockPage = 1;
      renderStock();
    });
    document.getElementById('stock-filter-category').addEventListener('change', () => {
      state.stockPage = 1;
      renderStock();
    });
    const stockDateEl = document.getElementById('stock-date-filter');
    if (stockDateEl) {
      stockDateEl.addEventListener('change', () => {
        state.stockPage = 1;
        renderStock();
      });
    }
    document.getElementById('khata-search').addEventListener('input', () => {
      state.khataPage = 1;
      renderKhata();
    });
    const khataDateEl = document.getElementById('khata-date-filter');
    if (khataDateEl) {
      khataDateEl.addEventListener('change', () => {
        state.khataPage = 1;
        renderKhata();
      });
    }
    document.getElementById('invoice-search').addEventListener('input', () => {
      state.invoicePage = 1;
      renderInvoices();
    });
    document.getElementById('invoice-status-filter').addEventListener('change', () => {
      state.invoicePage = 1;
      renderInvoices();
    });
    const invDateEl = document.getElementById('invoice-date-filter');
    if (invDateEl) {
      invDateEl.addEventListener('change', () => {
        state.invoicePage = 1;
        renderInvoices();
      });
    }
    const dirSearch = document.getElementById('dir-search');
    if (dirSearch) {
      dirSearch.addEventListener('input', () => {
        state.dirPage = 1;
        renderDirectory();
      });
    }
    document.querySelectorAll('[data-dir-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.dirSubTab = btn.dataset.dirTab;
        state.dirPage = 1;
        document.querySelectorAll('.dir-tab-btn').forEach((b) => {
          const active = b.dataset.dirTab === state.dirSubTab;
          b.className = active
            ? 'dir-tab-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white shrink-0'
            : 'dir-tab-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 shrink-0';
        });
        renderDirectory();
      });
    });
    const dirDateEl = document.getElementById('dir-date-filter');
    if (dirDateEl) {
      dirDateEl.addEventListener('change', () => {
        state.dirPage = 1;
        renderDirectory();
      });
    }
    document.getElementById('warranty-search').addEventListener('input', renderWarranties);

    // Online/Offline & Sync Now
    window.addEventListener('online', () => {
      updateSyncStatusUI();
      syncWithCloud(false);
    });
    window.addEventListener('offline', updateSyncStatusUI);
    document.getElementById('btn-sync-now').addEventListener('click', () => syncWithCloud(true));

    // Modal backdrop close
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });
  }

  // =========================================================================
  // RENDER ORCHESTRATION
  // =========================================================================
  function renderAll() {
    renderDashboard();
    renderCart();
    renderPosTotals();
    renderStock();
    renderKhata();
    renderInvoices();
    renderDirectory();
    renderWarranties();
    if (window.lucide) lucide.createIcons();
  }

  function applyShopHeader() {
    document.getElementById('hdr-shop-name').textContent = state.shop.shop_name || DEFAULT_SHOP.shop_name;
    document.getElementById('hdr-gstin').textContent = state.shop.gstin || DEFAULT_SHOP.gstin;
    document.body.classList.toggle('print-a5', state.shop.default_print_size !== 'A4');
    document.body.classList.toggle('print-a4', state.shop.default_print_size === 'A4');
  }

  function populateCategoryFilters() {
    const sel = document.getElementById('stock-filter-category');
    const current = sel.value || 'ALL';
    sel.innerHTML = '<option value="ALL">All Categories</option>' +
      Object.keys(CATEGORY_DEFAULTS).map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    sel.value = current;
  }

  // =========================================================================
  // SCREEN 1: DASHBOARD (DAYWISE SUMMARY)
  // =========================================================================
  function getLocalDateStr(dateObj = new Date()) {
    const d = new Date(dateObj);
    if (isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: IST_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(d);
  }

  function renderDashboard() {
    const todayStr = getLocalDateStr();
    const picker = document.getElementById('dash-date-picker');
    if (picker && !picker.value) picker.value = todayStr;
    const selectedDate = (picker && picker.value) || todayStr;
    const selectedMonth = selectedDate.slice(0, 7);
    const isToday = selectedDate === todayStr;

    let daySales = 0, dayCount = 0, dayGST = 0;
    let monthSales = 0, monthGST = 0;
    const payBreakdown = { 'Cash': 0, 'UPI': 0, 'Card': 0, 'Credit / Udhar': 0 };
    const catSales = {};
    const dayInvoices = [];

    state.invoices.forEach((inv) => {
      const dStr = inv.date_iso ? getLocalDateStr(inv.date_iso) : '';
      const mStr = dStr.slice(0, 7);
      const net = Number(inv.net_payable || 0);
      const gst = Number(inv.cgst_total || 0) + Number(inv.sgst_total || 0) + Number(inv.igst_total || 0);

      if (dStr === selectedDate) {
        daySales += net;
        dayGST += gst;
        dayCount++;
        dayInvoices.push(inv);

        const mode = inv.payment_mode || 'Cash';
        payBreakdown[mode] = (payBreakdown[mode] || 0) + net;

        (inv.items || []).forEach((it) => {
          const cat = it.category || 'Other';
          catSales[cat] = (catSales[cat] || 0) + Number(it.line_total || 0);
        });
      }
      if (mStr === selectedMonth) {
        monthSales += net;
        monthGST += gst;
      }
    });

    const udharCustomers = state.customers.filter((c) => Number(c.balance_due || 0) > 0);
    const totalUdhar = udharCustomers.reduce((s, c) => s + Number(c.balance_due || 0), 0);
    const lowStockItems = state.products.filter((p) => Number(p.stock) <= Number(p.min_alert));

    document.getElementById('kpi-day-label').textContent = isToday ? "Today's Sales" : `Sales (${fmtDate(selectedDate)})`;
    document.getElementById('kpi-today-sales').textContent = fmtINR(daySales);
    document.getElementById('kpi-today-count').textContent = `${dayCount} bill${dayCount === 1 ? '' : 's'} • GST ${fmtINR(dayGST)}`;
    document.getElementById('kpi-month-sales').textContent = fmtINR(monthSales);
    document.getElementById('kpi-month-gst').textContent = `GST: ${fmtINR(monthGST)}`;
    document.getElementById('kpi-udhar-pending').textContent = fmtINR(totalUdhar);
    document.getElementById('kpi-udhar-customers').textContent = `${udharCustomers.length} customer${udharCustomers.length === 1 ? '' : 's'}`;
    document.getElementById('kpi-low-stock').textContent = lowStockItems.length;
    document.getElementById('kpi-scrap-battery').textContent = state.shop.scrap_battery_stock || 0;

    // Payment Mode Breakdown (Cash first)
    const payOrder = ['Cash', 'UPI', 'Card', 'Credit / Udhar'];
    const totalAllPay = Math.max(1, payOrder.reduce((s, k) => s + (payBreakdown[k] || 0), 0));
    document.getElementById('dash-payment-breakdown').innerHTML = payOrder.map((mode) => {
      const val = payBreakdown[mode] || 0;
      const pct = Math.round((val / totalAllPay) * 100);
      const badgeColor = mode === 'Cash' ? 'bg-emerald-500' : mode === 'UPI' ? 'bg-blue-500' : mode === 'Card' ? 'bg-purple-500' : 'bg-rose-500';
      return `
        <div>
          <div class="flex justify-between text-xs font-semibold mb-1">
            <span>${esc(mode)}</span>
            <span>${fmtINR(val)}</span>
          </div>
          <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full ${badgeColor} rounded-full" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }).join('');

    // Sales by Category bars
    const catEntries = Object.entries(catSales).sort((a, b) => b[1] - a[1]);
    const maxCat = Math.max(1, ...catEntries.map((e) => e[1]));
    document.getElementById('dash-category-bars').innerHTML = catEntries.length
      ? catEntries.map(([cat, val]) => {
          const pct = Math.round((val / maxCat) * 100);
          return `
            <div>
              <div class="flex justify-between text-xs font-semibold mb-1">
                <span class="truncate pr-2">${esc(cat)}</span>
                <span class="shrink-0">${fmtINR(val)}</span>
              </div>
              <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-amber-500 rounded-full" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        }).join('')
      : '<div class="text-xs text-slate-400 py-6 text-center">No sales recorded yet. Create your first bill in Quick Bill!</div>';

    // Low-Stock Watchlist
    document.getElementById('dash-low-stock-list').innerHTML = lowStockItems.length
      ? lowStockItems.map((p) => `
          <div class="flex items-center justify-between p-2.5 rounded-xl bg-amber-50 border border-amber-200">
            <div class="min-w-0">
              <div class="text-xs font-bold text-slate-900 truncate">${esc(p.brand)} ${esc(p.model_name)} <span class="text-slate-500 font-normal">(${esc(p.size_spec)})</span></div>
              <div class="text-[11px] text-amber-800">Stock: <b>${p.stock}</b> (Min: ${p.min_alert})</div>
            </div>
            <button onclick="App.openStockInModal('${esc(p.id)}')" class="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-900 text-[11px] font-bold shrink-0">+ Stock In</button>
          </div>
        `).join('')
      : '<div class="text-xs text-emerald-600 font-medium py-4 text-center">All SKUs are well-stocked!</div>';

    // Daywise Invoices
    const recent = dayInvoices.slice(0, 10);
    document.getElementById('dash-recent-invoices').innerHTML = recent.length
      ? recent.map((inv) => `
          <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div class="min-w-0">
              <div class="text-xs font-bold text-slate-900">${esc(inv.invoice_no)} — ${esc(inv.customer_name)}</div>
              <div class="text-[11px] text-slate-500">${fmtDate(inv.date_iso)} • <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${getPaymentModeBadgeClass(inv.payment_mode)}">${esc(inv.payment_mode)}</span></div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <div class="text-right">
                <div class="text-xs font-extrabold text-slate-900">${fmtINR(inv.net_payable)}</div>
                <span class="text-[10px] font-bold px-1.5 py-0.5 rounded ${inv.payment_status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${esc(inv.payment_status)}</span>
              </div>
              <div class="inline-flex items-center gap-1">
                <button onclick="App.openEditInvoiceModal('${esc(inv.id)}')" title="Edit Invoice" aria-label="Edit Invoice" class="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200">
                  <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                </button>
                <button onclick="App.openInvoiceModal('${esc(inv.id)}')" title="Open / Print / PDF" aria-label="Print Invoice" class="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white">
                  <i data-lucide="printer" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </div>
          </div>
        `).join('')
      : `<div class="text-xs text-slate-400 py-4 text-center">No invoices on ${isToday ? 'today' : fmtDate(selectedDate)}.</div>`;

    renderProfitLoss();
  }

  function computePnLStats(invoicesSubset) {
    let taxableSales = 0, gstTotal = 0, grossSales = 0, cogs = 0, exchangeDed = 0;
    const catMap = new Map();
    const itemMap = new Map();

    invoicesSubset.forEach((inv) => {
      const invGst = Number(inv.cgst_total || 0) + Number(inv.sgst_total || 0) + Number(inv.igst_total || 0);
      taxableSales += Number(inv.taxable_total || 0);
      gstTotal += invGst;
      grossSales += Number(inv.net_payable || 0);
      exchangeDed += Number(inv.old_battery_deduction || 0);

      (inv.items || []).forEach((it) => {
        const prod = state.products.find((p) => p.id === it.product_id);
        const qty = Number(it.qty || 0);
        const buyRate = prod ? Number(prod.buy_rate || 0) : 0;
        const itemCost = qty * buyRate;
        const itemSales = Number(it.taxable_value || 0);
        const itemProfit = itemSales - itemCost;
        cogs += itemCost;

        const cat = it.category || 'Other';
        if (!catMap.has(cat)) catMap.set(cat, { category: cat, qty: 0, sales: 0, cost: 0, profit: 0 });
        const cRow = catMap.get(cat);
        cRow.qty += qty;
        cRow.sales += itemSales;
        cRow.cost += itemCost;
        cRow.profit += itemProfit;

        const itemKey = `${it.product_id || it.name}`;
        const label = `${it.name || ''}${it.size_spec ? ' (' + it.size_spec + ')' : ''}`;
        if (!itemMap.has(itemKey)) itemMap.set(itemKey, { label, category: cat, qty: 0, sales: 0, cost: 0, profit: 0 });
        const iRow = itemMap.get(itemKey);
        iRow.qty += qty;
        iRow.sales += itemSales;
        iRow.cost += itemCost;
        iRow.profit += itemProfit;
      });
    });

    const netProfit = taxableSales - cogs - exchangeDed;
    const marginPct = taxableSales > 0 ? ((netProfit / taxableSales) * 100) : 0;
    return {
      taxableSales,
      gstTotal,
      grossSales,
      cogs,
      exchangeDed,
      netProfit,
      marginPct,
      categories: Array.from(catMap.values()).sort((a, b) => b.profit - a.profit),
      items: Array.from(itemMap.values()).sort((a, b) => b.profit - a.profit)
    };
  }

  function getPnLContext() {
    const todayStr = getLocalDateStr();
    const picker = document.getElementById('dash-date-picker');
    const selectedDate = (picker && picker.value) || todayStr;
    const selectedMonth = selectedDate.slice(0, 7);
    const period = (document.getElementById('pnl-period-select')?.value) || 'month';

    const dayInvoices = state.invoices.filter((inv) => (inv.date_iso ? getLocalDateStr(inv.date_iso) : '') === selectedDate);
    const monthInvoices = state.invoices.filter((inv) => (inv.date_iso ? getLocalDateStr(inv.date_iso).slice(0, 7) : '') === selectedMonth);

    return {
      todayStr,
      selectedDate,
      selectedMonth,
      period,
      dayStats: computePnLStats(dayInvoices),
      monthStats: computePnLStats(monthInvoices),
      activeStats: period === 'day' ? computePnLStats(dayInvoices) : computePnLStats(monthInvoices)
    };
  }

  function renderProfitLoss() {
    if (!document.getElementById('pnl-day-net')) return;
    const ctx = getPnLContext();
    const { dayStats, monthStats, activeStats, selectedDate, todayStr } = ctx;

    document.getElementById('pnl-day-label').textContent = selectedDate === todayStr ? "Today's Net Profit / Loss" : `Net P&L (${fmtDate(selectedDate)})`;
    const dayNetEl = document.getElementById('pnl-day-net');
    dayNetEl.textContent = fmtINR(dayStats.netProfit);
    dayNetEl.className = `text-xl sm:text-2xl font-extrabold mt-1 ${dayStats.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`;
    document.getElementById('pnl-day-margin').textContent = `Margin: ${dayStats.marginPct.toFixed(1)}%${dayStats.exchangeDed > 0 ? ` • Exch: -${fmtINR(dayStats.exchangeDed)}` : ''}`;
    document.getElementById('pnl-day-sales').textContent = `Sales: ${fmtINR(dayStats.taxableSales)}`;
    document.getElementById('pnl-day-cost').textContent = `Cost: ${fmtINR(dayStats.cogs)} • GST: ${fmtINR(dayStats.gstTotal)}`;

    const monthNetEl = document.getElementById('pnl-month-net');
    monthNetEl.textContent = fmtINR(monthStats.netProfit);
    monthNetEl.className = `text-xl sm:text-2xl font-extrabold mt-1 ${monthStats.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`;
    document.getElementById('pnl-month-margin').textContent = `Margin: ${monthStats.marginPct.toFixed(1)}%${monthStats.exchangeDed > 0 ? ` • Exch: -${fmtINR(monthStats.exchangeDed)}` : ''}`;
    document.getElementById('pnl-month-sales').textContent = `Sales: ${fmtINR(monthStats.taxableSales)}`;
    document.getElementById('pnl-month-cost').textContent = `Cost: ${fmtINR(monthStats.cogs)} • GST: ${fmtINR(monthStats.gstTotal)}`;

    // Category-wise P&L Table
    document.getElementById('pnl-category-table').innerHTML = activeStats.categories.length
      ? `
        <table class="dt-table text-left">
          <thead>
            <tr>
              <th>Sl No</th>
              <th>Category</th>
              <th class="text-right">Qty Sold</th>
              <th class="text-right">Taxable Sales</th>
              <th class="text-right">Purchase Cost</th>
              <th class="text-right">Profit / Loss</th>
              <th class="text-right">Margin %</th>
            </tr>
          </thead>
          <tbody>
            ${activeStats.categories.map((c, i) => {
              const mPct = c.sales > 0 ? ((c.profit / c.sales) * 100).toFixed(1) : '0.0';
              return `
                <tr>
                  <td class="font-semibold text-slate-500">${i + 1}</td>
                  <td class="font-semibold text-slate-900">${esc(c.category)}</td>
                  <td class="text-right">${c.qty}</td>
                  <td class="text-right">${fmtINR(c.sales)}</td>
                  <td class="text-right text-slate-600">${fmtINR(c.cost)}</td>
                  <td class="text-right font-bold ${c.profit >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${fmtINR(c.profit)}</td>
                  <td class="text-right">${mPct}%</td>
                </tr>
              `;
            }).join('')}
          </tbody>
          <tfoot class="bg-slate-50 font-bold text-xs text-slate-800 border-t border-slate-300">
            <tr>
              <td colspan="3" class="text-right">TOTAL (Exch Ded: -${fmtINR(activeStats.exchangeDed)})</td>
              <td class="text-right">${fmtINR(activeStats.taxableSales)}</td>
              <td class="text-right">${fmtINR(activeStats.cogs)}</td>
              <td class="text-right ${activeStats.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${fmtINR(activeStats.netProfit)}</td>
              <td class="text-right">${activeStats.marginPct.toFixed(1)}%</td>
            </tr>
          </tfoot>
        </table>
      `
      : '<div class="text-xs text-slate-400 py-6 text-center">No sales in this period to calculate Profit &amp; Loss.</div>';

    // Item-wise P&L Table
    document.getElementById('pnl-item-table').innerHTML = activeStats.items.length
      ? `
        <table class="dt-table text-left">
          <thead>
            <tr>
              <th>Sl No</th>
              <th>Item / Variant</th>
              <th>Category</th>
              <th class="text-right">Qty</th>
              <th class="text-right">Taxable Sales</th>
              <th class="text-right">Cost</th>
              <th class="text-right">Profit / Loss</th>
            </tr>
          </thead>
          <tbody>
            ${activeStats.items.map((it, i) => `
              <tr>
                <td class="font-semibold text-slate-500">${i + 1}</td>
                <td class="font-semibold text-slate-900">${esc(it.label)}</td>
                <td class="text-slate-600">${esc(it.category)}</td>
                <td class="text-right">${it.qty}</td>
                <td class="text-right">${fmtINR(it.sales)}</td>
                <td class="text-right text-slate-600">${fmtINR(it.cost)}</td>
                <td class="text-right font-bold ${it.profit >= 0 ? 'text-emerald-700' : 'text-rose-600'}">${fmtINR(it.profit)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `
      : '<div class="text-xs text-slate-400 py-6 text-center">No items sold in this period.</div>';
  }

  function buildPnLReportHTML(forExcel = false) {
    const ctx = getPnLContext();
    const s = ctx.activeStats;
    const periodLabel = ctx.period === 'day' ? fmtDate(ctx.selectedDate) : ctx.selectedMonth;
    const nowStr = fmtDateTimeIST();

    return `
      <div style="font-family:Arial,Helvetica,sans-serif; color:#0f172a;">
        <div style="display:flex; justify-content:space-between; border-bottom:2px solid #0f172a; padding-bottom:8px; margin-bottom:10px;">
          <div>
            <div style="font-size:16px; font-weight:800;">${esc(state.shop.shop_name)} — PROFIT &amp; LOSS REPORT</div>
            <div style="font-size:11px; color:#475569;">Period: <b>${esc(periodLabel)}</b> | GSTIN: ${esc(state.shop.gstin)}</div>
          </div>
          <div style="text-align:right; font-size:11px;">
            <div><b>Generated:</b> ${esc(nowStr)}</div>
            <div><b>Net P&amp;L:</b> <span style="color:${s.netProfit >= 0 ? '#15803d' : '#b91c1c'}; font-weight:800;">${fmtINR(s.netProfit)} (${s.marginPct.toFixed(1)}%)</span></div>
          </div>
        </div>
        <table border="${forExcel ? '1' : '0'}" style="width:100%; border-collapse:collapse; font-size:11px;">
          <thead>
            <tr style="background:#f8fafc; color:#334155; border-bottom:1.5px solid #94a3b8;">
              <th style="padding:6px; text-align:left;">Sl No</th>
              <th style="padding:6px; text-align:left;">Item / Variant</th>
              <th style="padding:6px; text-align:left;">Category</th>
              <th style="padding:6px; text-align:right;">Qty</th>
              <th style="padding:6px; text-align:right;">Taxable Sales ₹</th>
              <th style="padding:6px; text-align:right;">Cost ₹</th>
              <th style="padding:6px; text-align:right;">Profit / Loss ₹</th>
            </tr>
          </thead>
          <tbody>
            ${s.items.map((it, i) => `
              <tr style="background:${it.profit >= 0 ? '#f0fdf4' : '#fef2f2'}; border-bottom:1px solid #cbd5e1;">
                <td style="padding:5px;">${i + 1}</td>
                <td style="padding:5px; font-weight:700;">${esc(it.label)}</td>
                <td style="padding:5px;">${esc(it.category)}</td>
                <td style="padding:5px; text-align:right;">${it.qty}</td>
                <td style="padding:5px; text-align:right;">${it.sales.toFixed(2)}</td>
                <td style="padding:5px; text-align:right;">${it.cost.toFixed(2)}</td>
                <td style="padding:5px; text-align:right; font-weight:800; color:${it.profit >= 0 ? '#15803d' : '#b91c1c'};">${it.profit.toFixed(2)}</td>
              </tr>
            `).join('')}
            <tr style="background:#e2e8f0; font-weight:800; border-top:2px solid #0f172a;">
              <td colspan="4" style="padding:6px; text-align:right;">NET TOTAL (Old Battery Exch: -${s.exchangeDed.toFixed(2)})</td>
              <td style="padding:6px; text-align:right;">${s.taxableSales.toFixed(2)}</td>
              <td style="padding:6px; text-align:right;">${s.cogs.toFixed(2)}</td>
              <td style="padding:6px; text-align:right; color:${s.netProfit >= 0 ? '#15803d' : '#b91c1c'};">${s.netProfit.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function exportPnLExcel() {
    const s = getPnLContext().activeStats;
    if (s.items.length === 0) {
      showToast('No P&L data to export for this period.', 'warning');
      return;
    }
    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>${buildPnLReportHTML(true)}</body>
      </html>
    `;
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile('\uFEFF' + html, `Dutta_Enterprise_PnL_${stamp}.xls`, 'application/vnd.ms-excel;charset=utf-8');
    showToast('Profit & Loss Excel (.xls) downloaded!', 'success');
  }

  function printPnLPDF() {
    const s = getPnLContext().activeStats;
    if (s.items.length === 0) {
      showToast('No P&L data to print for this period.', 'warning');
      return;
    }
    document.getElementById('print-area').innerHTML = buildPnLReportHTML(false);
    window.print();
  }

  function exportPnLCSV() {
    const s = getPnLContext().activeStats;
    if (s.items.length === 0) {
      showToast('No P&L data to export for this period.', 'warning');
      return;
    }
    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['Sl No', 'Item / Variant', 'Category', 'Qty', 'Taxable Sales (INR)', 'Purchase Cost (INR)', 'Profit / Loss (INR)'];
    const rows = s.items.map((it, i) => [
      i + 1,
      csvEsc(it.label),
      csvEsc(it.category),
      it.qty,
      it.sales.toFixed(2),
      it.cost.toFixed(2),
      it.profit.toFixed(2)
    ]);
    rows.push(['"NET TOTAL"', `"Exch Ded: -${s.exchangeDed.toFixed(2)}"`, '""', '', s.taxableSales.toFixed(2), s.cogs.toFixed(2), s.netProfit.toFixed(2)]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile(csv, `Dutta_Enterprise_PnL_${stamp}.csv`, 'text/csv;charset=utf-8');
    showToast('Profit & Loss CSV exported!', 'success');
  }

  // =========================================================================
  // SCREEN 2: QUICK BILL (POS)
  // =========================================================================
  function getNextInvoiceNo() {
    const prefix = (state.shop.invoice_prefix || 'DE').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const localDate = getLocalDateStr(); // YYYY-MM-DD
    const yymmdd = localDate.slice(2, 4) + localDate.slice(5, 7) + localDate.slice(8, 10);
    const dayPrefix = `${prefix}${yymmdd}`;
    const existingSet = new Set(state.invoices.map((inv) => String(inv.invoice_no || '').toUpperCase()));

    let maxSeq = 0;
    state.invoices.forEach((inv) => {
      const no = String(inv.invoice_no || '').toUpperCase();
      if (no.startsWith(dayPrefix)) {
        const tail = no.slice(dayPrefix.length);
        if (/^\d+$/.test(tail)) {
          maxSeq = Math.max(maxSeq, parseInt(tail, 10));
        }
      }
    });

    let seq = maxSeq + 1;
    let candidate = `${dayPrefix}${String(seq).padStart(5, '0')}`;
    while (existingSet.has(candidate)) {
      seq++;
      candidate = `${dayPrefix}${String(seq).padStart(5, '0')}`;
    }
    return candidate;
  }

  function updateNextInvoiceLabel() {
    document.getElementById('pos-next-invoice-no').textContent = getNextInvoiceNo();
  }

  function renderPosAutocomplete(query) {
    const box = document.getElementById('pos-autocomplete-list');
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      box.classList.add('hidden');
      return;
    }
    const matches = state.products.filter((p) => {
      const hay = `${p.brand} ${p.model_name} ${p.size_spec} ${p.hsn} ${p.category}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 15);

    if (matches.length === 0) {
      box.innerHTML = `<div class="p-3 text-xs text-slate-500 text-center">No matching products found.</div>`;
    } else {
      box.innerHTML = matches.map((p) => `
        <div class="flex items-center justify-between p-3 hover:bg-amber-50 transition gap-2">
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-bold text-slate-900 truncate">
              ${esc(p.brand)} ${esc(p.model_name)} <span class="text-amber-700">${esc(p.size_spec)}</span>
            </div>
            <div class="text-[11px] text-slate-500">
              HSN: ${esc(p.hsn)} • GST ${p.gst_rate}% • MRP ${fmtINR(p.mrp)} •
              <span class="${p.stock <= p.min_alert ? 'text-rose-600 font-bold' : 'text-emerald-700 font-semibold'}">Stock: ${p.stock}</span>
            </div>
          </div>
          <button type="button" onclick="App.addToCart('${esc(p.id)}')" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-amber-500 hover:text-slate-900 text-white text-xs font-bold shrink-0">
            + Add
          </button>
        </div>
      `).join('');
    }
    box.classList.remove('hidden');
  }

  function renderCustomerAutocomplete(query, dropdownId = 'pos-cust-dropdown') {
    const box = document.getElementById(dropdownId);
    if (!box) return;
    const q = (query || '').trim().toLowerCase();
    const matches = state.customers.filter((c) => {
      if (!q) return true;
      return (c.name || '').toLowerCase().includes(q) || (c.phone || '').includes(q) || (c.vehicle_no || '').toLowerCase().includes(q);
    }).slice(0, 8);

    if (matches.length === 0) {
      box.classList.add('hidden');
      return;
    }
    box.innerHTML = matches.map((c) => `
      <button type="button" onclick="App.selectCustomer('${esc(c.id)}')" class="w-full text-left px-3 py-2 hover:bg-amber-50 flex items-center justify-between">
        <div>
          <div class="text-xs font-bold text-slate-900">${esc(c.name)}</div>
          <div class="text-[11px] text-slate-500">${esc(c.phone)} ${c.vehicle_no ? '• ' + esc(c.vehicle_no) : ''}</div>
        </div>
        ${c.balance_due > 0 ? `<span class="text-[10px] font-bold text-rose-600">Due: ${fmtINR(c.balance_due)}</span>` : ''}
      </button>
    `).join('');
    box.classList.remove('hidden');
  }

  function selectCustomer(id) {
    const c = state.customers.find((x) => x.id === id);
    if (!c) return;
    document.getElementById('pos-cust-name').value = c.name || '';
    document.getElementById('pos-cust-phone').value = c.phone || '';
    document.getElementById('pos-cust-vehicle').value = c.vehicle_no || '';
    document.getElementById('pos-cust-gstin').value = c.gstin || '';
    document.getElementById('pos-cust-dropdown').classList.add('hidden');
    const phoneBox = document.getElementById('pos-phone-dropdown');
    if (phoneBox) phoneBox.classList.add('hidden');
  }

  function addToCart(productId) {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;
    if (prod.stock <= 0) {
      showToast(`"${prod.brand} ${prod.model_name}" is out of stock!`, 'warning');
      return;
    }
    const existing = state.cart.find((item) => item.product_id === productId);
    if (existing) {
      if (existing.qty >= prod.stock) {
        showToast(`Only ${prod.stock} in stock!`, 'warning');
        return;
      }
      existing.qty += 1;
    } else {
      const isBattery = prod.category === 'Two-Wheeler Battery';
      state.cart.push({
        product_id: prod.id,
        category: prod.category,
        name: `${prod.brand} ${prod.model_name}`,
        size_spec: prod.size_spec,
        hsn: prod.hsn,
        gst_rate: Number(prod.gst_rate),
        rate: Number(prod.mrp),
        qty: 1,
        max_stock: prod.stock,
        is_battery: isBattery,
        serial_no: '',
        warranty_months: isBattery ? (prod.warranty_months || 48) : 0
      });
    }
    document.getElementById('pos-autocomplete-list').classList.add('hidden');
    document.getElementById('pos-product-search').value = '';
    document.getElementById('pos-search-clear').classList.add('hidden');
    renderCart();
    renderPosTotals();
  }

  function updateCartItem(index, field, value) {
    const item = state.cart[index];
    if (!item) return;
    if (field === 'qty') {
      const next = Number(value);
      if (next <= 0) {
        state.cart.splice(index, 1);
      } else if (next > item.max_stock) {
        showToast(`Only ${item.max_stock} available in stock.`, 'warning');
        item.qty = item.max_stock;
      } else {
        item.qty = next;
      }
    } else if (field === 'rate') {
      item.rate = Math.max(0, Number(value) || 0);
    } else if (field === 'serial_no') {
      item.serial_no = value.trim();
    } else if (field === 'warranty_months') {
      item.warranty_months = Math.max(0, parseInt(value, 10) || 0);
    }
    renderCart();
    renderPosTotals();
  }

  function clearCart() {
    state.cart = [];
    document.getElementById('pos-exchange-qty').value = 0;
    document.getElementById('pos-exchange-amt').value = 0;
    renderCart();
    renderPosTotals();
  }

  function renderCart() {
    const container = document.getElementById('pos-cart-items');
    document.getElementById('pos-cart-count').textContent = state.cart.reduce((s, i) => s + i.qty, 0);

    if (state.cart.length === 0) {
      container.innerHTML = '<div class="text-center py-8 text-slate-400 text-sm">Search and tap "+ Add" on items above to start billing.</div>';
      return;
    }

    container.innerHTML = state.cart.map((item, idx) => `
      <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-bold text-slate-900">${esc(item.name)} <span class="text-amber-700">${esc(item.size_spec)}</span></div>
            <div class="text-[11px] text-slate-500">HSN: ${esc(item.hsn)} • GST: ${item.gst_rate}% • Stock: ${item.max_stock}</div>
          </div>
          <button type="button" onclick="App.updateCartItem(${idx}, 'qty', 0)" class="text-rose-500 hover:text-rose-700 text-xs font-bold">Remove</button>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="App.updateCartItem(${idx}, 'qty', ${item.qty - 1})" class="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold text-sm">-</button>
            <span class="w-8 text-center text-xs font-bold">${item.qty}</span>
            <button type="button" onclick="App.updateCartItem(${idx}, 'qty', ${item.qty + 1})" class="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold text-sm">+</button>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="text-[11px] text-slate-500">Rate ₹</span>
            <input type="number" min="0" step="0.01" value="${item.rate}" onchange="App.updateCartItem(${idx}, 'rate', this.value)" class="w-24 px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold text-right" />
          </div>
        </div>

        ${item.is_battery ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200">
            <div>
              <label class="block text-[10px] font-bold text-blue-800 mb-0.5">Battery Serial No *</label>
              <input type="text" placeholder="e.g. EXD-994821" value="${esc(item.serial_no)}" oninput="App.updateCartItem(${idx}, 'serial_no', this.value)" class="w-full px-2.5 py-1.5 rounded-lg border border-blue-200 bg-white text-xs uppercase" />
            </div>
            <div>
              <label class="block text-[10px] font-bold text-blue-800 mb-0.5">Warranty (Months)</label>
              <input type="number" min="0" value="${item.warranty_months}" onchange="App.updateCartItem(${idx}, 'warranty_months', this.value)" class="w-full px-2.5 py-1.5 rounded-lg border border-blue-200 bg-white text-xs" />
            </div>
          </div>
        ` : ''}
      </div>
    `).join('');
  }

  function calculateInvoiceTotals() {
    const pricingMode = document.getElementById('pos-pricing-mode').value;
    const taxType = document.getElementById('pos-tax-type').value;
    const exchangeQty = Math.max(0, parseInt(document.getElementById('pos-exchange-qty').value, 10) || 0);
    const exchangeAmt = Math.max(0, Number(document.getElementById('pos-exchange-amt').value) || 0);

    let taxableTotal = 0;
    let cgstTotal = 0;
    let sgstTotal = 0;
    let igstTotal = 0;

    const computedItems = state.cart.map((item) => {
      const rate = Number(item.rate);
      const qty = Number(item.qty);
      const gstPct = Number(item.gst_rate);
      let lineTaxable = 0;
      let lineTax = 0;
      let lineTotal = 0;

      if (pricingMode === 'inclusive') {
        lineTotal = rate * qty;
        lineTaxable = lineTotal / (1 + gstPct / 100);
        lineTax = lineTotal - lineTaxable;
      } else {
        lineTaxable = rate * qty;
        lineTax = lineTaxable * (gstPct / 100);
        lineTotal = lineTaxable + lineTax;
      }

      let cgst = 0, sgst = 0, igst = 0;
      if (taxType === 'IGST') {
        igst = lineTax;
      } else {
        cgst = lineTax / 2;
        sgst = lineTax / 2;
      }

      taxableTotal += lineTaxable;
      cgstTotal += cgst;
      sgstTotal += sgst;
      igstTotal += igst;

      return {
        ...item,
        taxable_value: Number(lineTaxable.toFixed(2)),
        cgst: Number(cgst.toFixed(2)),
        sgst: Number(sgst.toFixed(2)),
        igst: Number(igst.toFixed(2)),
        line_total: Number(lineTotal.toFixed(2))
      };
    });

    const grandTotal = taxableTotal + cgstTotal + sgstTotal + igstTotal;
    const netPayable = Math.max(0, grandTotal - exchangeAmt);

    return {
      pricingMode,
      taxType,
      exchangeQty,
      exchangeAmt,
      computedItems,
      taxableTotal: Number(taxableTotal.toFixed(2)),
      cgstTotal: Number(cgstTotal.toFixed(2)),
      sgstTotal: Number(sgstTotal.toFixed(2)),
      igstTotal: Number(igstTotal.toFixed(2)),
      grandTotal: Number(grandTotal.toFixed(2)),
      netPayable: Number(netPayable.toFixed(2))
    };
  }

  function renderPosTotals() {
    const t = calculateInvoiceTotals();
    document.getElementById('pos-sum-taxable').textContent = fmtINR(t.taxableTotal);
    document.getElementById('pos-sum-cgst').textContent = fmtINR(t.cgstTotal);
    document.getElementById('pos-sum-sgst').textContent = fmtINR(t.sgstTotal);
    document.getElementById('pos-sum-igst').textContent = fmtINR(t.igstTotal);
    document.getElementById('pos-sum-grand').textContent = fmtINR(t.grandTotal);
    document.getElementById('pos-sum-exchange').textContent = '-' + fmtINR(t.exchangeAmt);
    document.getElementById('pos-sum-net').textContent = fmtINR(t.netPayable);

    document.getElementById('pos-row-cgst').classList.toggle('hidden', t.taxType === 'IGST');
    document.getElementById('pos-row-sgst').classList.toggle('hidden', t.taxType === 'IGST');
    document.getElementById('pos-row-igst').classList.toggle('hidden', t.taxType !== 'IGST');
    document.getElementById('pos-row-exchange').classList.toggle('hidden', t.exchangeAmt <= 0);
  }

  let isGeneratingInvoice = false;

  async function generateInvoice() {
    if (isGeneratingInvoice) return;
    if (state.cart.length === 0) {
      showToast('Add at least one item to the cart.', 'warning');
      return;
    }

    const rawName = document.getElementById('pos-cust-name').value.trim();
    const rawPhone = document.getElementById('pos-cust-phone').value.trim();
    const rawVehicle = document.getElementById('pos-cust-vehicle').value.trim().toUpperCase();
    const rawGstin = document.getElementById('pos-cust-gstin').value.trim().toUpperCase();
    const isUdhar = state.paymentMode === 'Credit / Udhar';

    // Strict Validation
    let finalName = 'Walk-in Customer';
    if (isUdhar || rawName) {
      const nameCheck = validateCustomerName(rawName);
      if (!nameCheck.valid) {
        showToast(nameCheck.msg, 'error');
        return;
      }
      finalName = nameCheck.value;
    }

    let finalPhone = '';
    if (isUdhar || rawPhone) {
      const phoneCheck = validateIndianMobile(rawPhone);
      if (!phoneCheck.valid) {
        showToast(phoneCheck.msg, 'error');
        return;
      }
      finalPhone = phoneCheck.value;
    }

    const gstinCheck = validateGSTIN(rawGstin);
    if (!gstinCheck.valid) {
      showToast(gstinCheck.msg, 'error');
      return;
    }

    // Battery serial check
    for (const item of state.cart) {
      if (item.is_battery && !item.serial_no) {
        showToast(`Enter Battery Serial Number for ${item.name}`, 'error');
        return;
      }
    }

    const totals = calculateInvoiceTotals();
    const invoiceNo = getNextInvoiceNo();
    if (state.invoices.some((inv) => String(inv.invoice_no || '').toUpperCase() === invoiceNo.toUpperCase())) {
      showToast(`Duplicate invoice number ${invoiceNo} blocked!`, 'error');
      return;
    }

    // Prevent accidental duplicate Quick Bill submission (same customer + items + net payable within 60s)
    const nowMs = Date.now();
    const cartSig = totals.computedItems.map((i) => `${i.product_id}:${i.qty}:${i.rate}`).sort().join('|');
    const recentDup = state.invoices.find((inv) => {
      const ageMs = nowMs - new Date(inv.date_iso || 0).getTime();
      if (ageMs < 0 || ageMs > 60000) return false;
      if ((inv.customer_phone || '') !== finalPhone || (inv.customer_name || '') !== finalName) return false;
      if (Number(inv.net_payable || 0) !== totals.netPayable) return false;
      const invSig = (inv.items || []).map((i) => `${i.product_id}:${i.qty}:${i.rate}`).sort().join('|');
      return invSig === cartSig;
    });
    if (recentDup) {
      showToast(`Duplicate Quick Bill blocked! Identical bill ${recentDup.invoice_no} was just saved.`, 'error');
      return;
    }

    const genBtn = document.getElementById('btn-generate-bill');
    isGeneratingInvoice = true;
    if (genBtn) genBtn.disabled = true;

    try {
      const nowIso = new Date().toISOString();

    // Upsert Customer if phone is provided
    let customerId = null;
    if (finalPhone) {
      let cust = state.customers.find((c) => c.phone === finalPhone);
      if (!cust) {
        const uniq = validateUniqueParty({
          type: 'Customer',
          name: finalName,
          phone: finalPhone,
          gstin: gstinCheck.value
        });
        if (!uniq.valid) {
          showToast(uniq.msg, 'error');
          return;
        }
        const existingCustIds = state.customers.map((x) => x.party_id).filter(Boolean);
        cust = {
          id: 'cust-' + finalPhone,
          party_id: getNextPartyId('CUST', existingCustIds),
          name: finalName,
          phone: finalPhone,
          email: '',
          address: '',
          vehicle_no: rawVehicle,
          gstin: gstinCheck.value,
          total_billed: 0,
          total_paid: 0,
          balance_due: 0,
          payment_history: []
        };
      } else {
        cust.name = finalName;
        if (!cust.party_id) {
          cust.party_id = getNextPartyId('CUST', state.customers.map((x) => x.party_id).filter(Boolean));
        }
        if (rawVehicle) cust.vehicle_no = rawVehicle;
        if (gstinCheck.value) cust.gstin = gstinCheck.value;
      }
      cust.total_billed = Number((Number(cust.total_billed || 0) + totals.netPayable).toFixed(2));
      if (isUdhar) {
        cust.balance_due = Number((Number(cust.balance_due || 0) + totals.netPayable).toFixed(2));
      } else {
        cust.total_paid = Number((Number(cust.total_paid || 0) + totals.netPayable).toFixed(2));
      }
      customerId = cust.id;
      await DuttaSync.saveRecord('customers', cust);
    }

    // Deduct Stock & Create Warranties
    for (const item of totals.computedItems) {
      const prod = state.products.find((p) => p.id === item.product_id);
      if (prod) {
        prod.stock = Math.max(0, Number(prod.stock) - Number(item.qty));
        await DuttaSync.saveRecord('products', prod);
      }
      if (item.is_battery && item.serial_no) {
        const pDate = nowIso.slice(0, 10);
        const expDateObj = new Date(nowIso);
        expDateObj.setMonth(expDateObj.getMonth() + (item.warranty_months || 48));
        const warrantyRec = {
          id: 'warr-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          serial_no: item.serial_no.toUpperCase(),
          product_id: item.product_id,
          product_name: `${item.name} (${item.size_spec})`,
          invoice_no: invoiceNo,
          customer_name: finalName,
          customer_phone: finalPhone || 'N/A',
          purchase_date: pDate,
          warranty_months: item.warranty_months || 48,
          expiry_date: expDateObj.toISOString().slice(0, 10),
          notes: rawVehicle ? `Vehicle: ${rawVehicle}` : ''
        };
        await DuttaSync.saveRecord('warranties', warrantyRec);
      }
    }

    // Increment Scrap Battery Stock if Old Battery Buyback used
    if (totals.exchangeQty > 0) {
      state.shop.scrap_battery_stock = Number(state.shop.scrap_battery_stock || 0) + totals.exchangeQty;
      await DuttaSync.saveRecord('shop_settings', state.shop);
    }

    const invoice = {
      id: 'inv-' + Date.now(),
      invoice_no: invoiceNo,
      date_iso: nowIso,
      customer_id: customerId,
      customer_name: finalName,
      customer_phone: finalPhone,
      vehicle_no: rawVehicle,
      buyer_gstin: gstinCheck.value,
      pricing_mode: totals.pricingMode,
      tax_type: totals.taxType,
      payment_mode: state.paymentMode,
      payment_status: isUdhar ? 'Pending' : 'Paid',
      paid_amount: isUdhar ? 0 : totals.netPayable,
      items: totals.computedItems,
      taxable_total: totals.taxableTotal,
      cgst_total: totals.cgstTotal,
      sgst_total: totals.sgstTotal,
      igst_total: totals.igstTotal,
      old_battery_exchange_count: totals.exchangeQty,
      old_battery_deduction: totals.exchangeAmt,
      grand_total: totals.grandTotal,
      net_payable: totals.netPayable
    };

    await DuttaSync.saveRecord('invoices', invoice);
    await loadAllFromIDB();

    clearCart();
    document.getElementById('pos-cust-name').value = '';
    document.getElementById('pos-cust-phone').value = '';
    document.getElementById('pos-cust-vehicle').value = '';
    document.getElementById('pos-cust-gstin').value = '';

      updateNextInvoiceLabel();
      renderAll();
      checkBackupReminder();
      showToast(`Invoice ${invoiceNo} saved!`, 'success');
      openInvoiceModal(invoice.id);
    } finally {
      isGeneratingInvoice = false;
      if (genBtn) genBtn.disabled = false;
    }
  }

  // =========================================================================
  // SCREEN 3: STOCK & PRICE CONTROL
  // =========================================================================
  function sortArrow(activeKey, currentKey, dir) {
    if (activeKey !== currentKey) return '<span class="text-slate-300 ml-1">↕</span>';
    return dir === 'asc' ? '<span class="text-slate-900 ml-1">↑</span>' : '<span class="text-slate-900 ml-1">↓</span>';
  }

  function toggleStockSort(col) {
    if (state.stockSortBy === col) {
      state.stockSortDir = state.stockSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      state.stockSortBy = col;
      state.stockSortDir = col === 'name' || col === 'hsn' ? 'asc' : 'desc';
    }
    state.stockPage = 1;
    renderStock();
  }

  function clearStockDate() {
    const el = document.getElementById('stock-date-filter');
    if (el) el.value = '';
    state.stockPage = 1;
    renderStock();
  }

  function setStockPage(page) {
    state.stockPage = Math.max(1, Number(page) || 1);
    renderStock();
  }

  function setStockPageSize(size) {
    state.stockPageSize = Math.max(1, Number(size) || 10);
    state.stockPage = 1;
    renderStock();
  }

  function renderStock() {
    const q = (document.getElementById('stock-filter-search').value || '').trim().toLowerCase();
    const cat = document.getElementById('stock-filter-category').value;
    const df = (document.getElementById('stock-date-filter')?.value || '').trim();
    const pagBox = document.getElementById('stock-pagination');

    const filtered = state.products.filter((p) => {
      if (cat !== 'ALL' && p.category !== cat) return false;
      if (df) {
        const pDate = p.updated_at ? getLocalDateStr(p.updated_at) : '';
        if (pDate !== df) return false;
      }
      if (!q) return true;
      return `${p.brand} ${p.model_name} ${p.size_spec} ${p.hsn} ${p.category} ${p.supplier_name || ''}`.toLowerCase().includes(q);
    });

    // Auto-sort based on selected column & direction
    const dir = state.stockSortDir === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      switch (state.stockSortBy) {
        case 'name':
          return dir * `${a.brand} ${a.model_name}`.localeCompare(`${b.brand} ${b.model_name}`);
        case 'supplier':
          return dir * String(a.supplier_name || '').localeCompare(String(b.supplier_name || ''));
        case 'hsn':
          return dir * String(a.hsn || '').localeCompare(String(b.hsn || ''));
        case 'buy_rate':
          return dir * (Number(a.buy_rate || 0) - Number(b.buy_rate || 0));
        case 'mrp':
          return dir * (Number(a.mrp || 0) - Number(b.mrp || 0));
        case 'stock':
          return dir * (Number(a.stock || 0) - Number(b.stock || 0));
        case 'updated_at':
        default:
          return dir * (new Date(a.updated_at || 0) - new Date(b.updated_at || 0));
      }
    });

    // 1. Inventory Data Table
    if (filtered.length === 0) {
      document.getElementById('stock-cards-grid').innerHTML =
        '<div class="text-center py-8 text-slate-400 text-sm">No matching products found.</div>';
      if (pagBox) pagBox.innerHTML = '';
    } else {
      const totalPages = Math.max(1, Math.ceil(filtered.length / state.stockPageSize));
      if (state.stockPage > totalPages) state.stockPage = totalPages;
      const startIdx = (state.stockPage - 1) * state.stockPageSize;
      const pageItems = filtered.slice(startIdx, startIdx + state.stockPageSize);

      let totQty = 0, totBuyVal = 0, totMrpVal = 0;
      filtered.forEach((p) => {
        const qty = Number(p.stock || 0);
        totQty += qty;
        totBuyVal += qty * Number(p.buy_rate || 0);
        totMrpVal += qty * Number(p.mrp || 0);
      });

      const rowsHtml = pageItems.map((p, idx) => {
        const slNo = startIdx + idx + 1;
        const qty = Number(p.stock || 0);
        const min = Number(p.min_alert || 0);
        const isCrit = qty === 0 || qty <= Math.floor(min / 2);
        const isLow = qty <= min;
        const rowBg = isCrit ? 'bg-rose-50/40' : isLow ? 'bg-amber-50/40' : 'bg-white';
        const badgeCls = isCrit
          ? 'bg-rose-100 text-rose-700'
          : isLow
            ? 'bg-amber-100 text-amber-800'
            : 'bg-emerald-100 text-emerald-700';

        return `
          <tr class="${rowBg}">
            <td class="font-semibold text-slate-500">${slNo}</td>
            <td>
              <span class="font-semibold text-slate-900">${esc(p.brand)} ${esc(p.model_name)}</span>
              ${p.size_spec ? `<span class="text-amber-700 font-medium">(${esc(p.size_spec)})</span>` : ''}
              <span class="text-[10px] text-slate-400 ml-1">${esc(p.category)}</span>
            </td>
            <td class="text-slate-700 font-medium">${esc(p.supplier_name || '-')}</td>
            <td class="text-slate-600">${esc(p.hsn)} <span class="text-[10px] text-slate-400">(${p.gst_rate}%)</span></td>
            <td class="text-slate-600">${fmtDate(p.updated_at)}</td>
            <td class="text-right text-slate-600">${fmtINR(p.buy_rate || 0)}</td>
            <td class="text-right font-semibold text-slate-900">${fmtINR(p.mrp)}</td>
            <td class="text-center">
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeCls}">
                ${qty} <span class="font-normal text-[10px]">(Min ${min})</span>
              </span>
            </td>
            <td class="text-right">
              <div class="inline-flex items-center justify-end gap-1">
                <button onclick="App.openStockInModal('${esc(p.id)}')" title="Stock In" aria-label="Stock In" class="p-1.5 rounded-lg bg-slate-900 hover:bg-amber-500 hover:text-slate-900 text-white">
                  <i data-lucide="package-plus" class="w-3.5 h-3.5"></i>
                </button>
                <button onclick="App.openEditSkuModal('${esc(p.id)}')" title="Edit SKU / Price" aria-label="Edit SKU" class="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200">
                  <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      document.getElementById('stock-cards-grid').innerHTML = `
        <table class="dt-table text-left">
          <thead>
            <tr>
              <th>Sl No</th>
              <th class="sortable" onclick="App.toggleStockSort('name')">Item / Variant ${sortArrow(state.stockSortBy, 'name', state.stockSortDir)}</th>
              <th class="sortable" onclick="App.toggleStockSort('supplier')">Distributor / Supplier ${sortArrow(state.stockSortBy, 'supplier', state.stockSortDir)}</th>
              <th class="sortable" onclick="App.toggleStockSort('hsn')">HSN / GST ${sortArrow(state.stockSortBy, 'hsn', state.stockSortDir)}</th>
              <th class="sortable" onclick="App.toggleStockSort('updated_at')">Updated ${sortArrow(state.stockSortBy, 'updated_at', state.stockSortDir)}</th>
              <th class="sortable text-right" onclick="App.toggleStockSort('buy_rate')">Buy Rate ${sortArrow(state.stockSortBy, 'buy_rate', state.stockSortDir)}</th>
              <th class="sortable text-right" onclick="App.toggleStockSort('mrp')">MRP ${sortArrow(state.stockSortBy, 'mrp', state.stockSortDir)}</th>
              <th class="sortable text-center" onclick="App.toggleStockSort('stock')">Stock ${sortArrow(state.stockSortBy, 'stock', state.stockSortDir)}</th>
              <th class="text-right">Action</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
          <tfoot class="bg-slate-50 font-bold text-xs text-slate-800 border-t border-slate-300">
            <tr>
              <td colspan="5" class="text-right">TOTAL (${filtered.length} SKUs)</td>
              <td class="text-right text-slate-700">${fmtINR(totBuyVal)}</td>
              <td class="text-right text-emerald-700">${fmtINR(totMrpVal)}</td>
              <td class="text-center">${totQty} pcs</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      `;

      if (pagBox) {
        const endIdx = Math.min(filtered.length, startIdx + state.stockPageSize);
        pagBox.innerHTML = `
          <div class="flex items-center gap-2">
            <span>Showing <b>${startIdx + 1}–${endIdx}</b> of <b>${filtered.length}</b></span>
            <select onchange="App.setStockPageSize(this.value)" class="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold">
              <option value="25" ${state.stockPageSize === 25 ? 'selected' : ''}>25 / page</option>
              <option value="50" ${state.stockPageSize === 50 ? 'selected' : ''}>50 / page</option>
              <option value="100" ${state.stockPageSize === 100 ? 'selected' : ''}>100 / page</option>
            </select>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="App.setStockPage(${state.stockPage - 1})" ${state.stockPage <= 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold disabled:opacity-40">
              ← Prev
            </button>
            <span class="px-2 font-semibold">Page ${state.stockPage} / ${totalPages}</span>
            <button type="button" onclick="App.setStockPage(${state.stockPage + 1})" ${state.stockPage >= totalPages ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold disabled:opacity-40">
              Next →
            </button>
          </div>
        `;
      }
      if (window.lucide) lucide.createIcons();
    }

    // 2. Bulk Price Editor (Desktop Table + Mobile Stacked Cards)
    document.getElementById('bulk-editor-tbody').innerHTML = state.products.map((p) => `
      <tr class="hover:bg-slate-50">
        <td class="px-4 py-2.5">
          <div class="font-bold text-slate-900">${esc(p.brand)} ${esc(p.model_name)}</div>
          <div class="text-[11px] text-slate-500">${esc(p.size_spec)} • ${esc(p.category)}</div>
        </td>
        <td class="px-3 py-2.5 text-slate-600">${esc(p.hsn)}</td>
        <td class="px-3 py-2.5 font-bold">${p.stock}</td>
        <td class="px-3 py-2.5">
          <input type="number" step="0.01" min="0" data-bulk-id="${esc(p.id)}" data-field="mrp" value="${p.mrp}" class="bulk-input w-24 px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold" />
        </td>
        <td class="px-3 py-2.5">
          <input type="number" step="1" min="0" max="28" data-bulk-id="${esc(p.id)}" data-field="gst_rate" value="${p.gst_rate}" class="bulk-input w-16 px-2 py-1 rounded-lg border border-slate-300 text-xs" />
        </td>
        <td class="px-3 py-2.5">
          <input type="number" step="1" min="0" data-bulk-id="${esc(p.id)}" data-field="min_alert" value="${p.min_alert}" class="bulk-input w-16 px-2 py-1 rounded-lg border border-slate-300 text-xs" />
        </td>
      </tr>
    `).join('');

    document.getElementById('bulk-editor-mobile').innerHTML = state.products.map((p) => `
      <div class="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2">
        <div class="font-bold text-xs text-slate-900">${esc(p.brand)} ${esc(p.model_name)} (${esc(p.size_spec)})</div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block text-[10px] text-slate-500 font-semibold">MRP (₹)</label>
            <input type="number" step="0.01" min="0" data-bulk-mob-id="${esc(p.id)}" data-field="mrp" value="${p.mrp}" class="bulk-mob-input w-full px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-bold" />
          </div>
          <div>
            <label class="block text-[10px] text-slate-500 font-semibold">GST %</label>
            <input type="number" step="1" min="0" max="28" data-bulk-mob-id="${esc(p.id)}" data-field="gst_rate" value="${p.gst_rate}" class="bulk-mob-input w-full px-2 py-1.5 rounded-lg border border-slate-300 text-xs" />
          </div>
          <div>
            <label class="block text-[10px] text-slate-500 font-semibold">Min Alert</label>
            <input type="number" step="1" min="0" data-bulk-mob-id="${esc(p.id)}" data-field="min_alert" value="${p.min_alert}" class="bulk-mob-input w-full px-2 py-1.5 rounded-lg border border-slate-300 text-xs" />
          </div>
        </div>
      </div>
    `).join('');

    // 3. Distributor Log List
    document.getElementById('distributor-log-list').innerHTML = state.purchases.length
      ? state.purchases.map((pur) => `
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-xs font-bold text-slate-900 truncate">${esc(pur.product_label)}</div>
              <div class="text-[11px] text-slate-500">${esc(pur.supplier_name)} • Bill: ${esc(pur.supplier_bill_no)} • ${fmtDate(pur.date_iso)}</div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-xs font-extrabold text-emerald-700">+${pur.qty_added} pcs</div>
              <div class="text-[10px] text-slate-500">Buy ${fmtINR(pur.buy_rate)} | MRP ${fmtINR(pur.selling_mrp)}</div>
            </div>
          </div>
        `).join('')
      : '<div class="text-xs text-slate-400 text-center py-8">No distributor purchase entries yet.</div>';
  }

  async function saveBulkPrices() {
    return withActionLock('bulk-prices', async () => {
      const isMobile = window.innerWidth < 768;
      const selector = isMobile ? '.bulk-mob-input' : '.bulk-input';
      const attr = isMobile ? 'bulkMobId' : 'bulkId';
      const updates = new Map();

      document.querySelectorAll(selector).forEach((inp) => {
        const id = inp.dataset[attr];
        const field = inp.dataset.field;
        if (!updates.has(id)) updates.set(id, {});
        updates.get(id)[field] = inp.value;
      });

      for (const [id, vals] of updates.entries()) {
        const prod = state.products.find((p) => p.id === id);
        if (prod) {
          const mrpCheck = validateMRPAndBuyRate(vals.mrp, prod.buy_rate || 0);
          if (!mrpCheck.valid) {
            showToast(`${prod.brand} ${prod.model_name}: ${mrpCheck.msg}`, 'error');
            return;
          }
          const minCheck = validateIntegerStock(vals.min_alert, `${prod.brand} ${prod.model_name} Min Alert`, 0);
          if (!minCheck.valid) {
            showToast(minCheck.msg, 'error');
            return;
          }
        }
      }

      for (const [id, vals] of updates.entries()) {
        const prod = state.products.find((p) => p.id === id);
        if (prod) {
          prod.mrp = Number(vals.mrp);
          prod.gst_rate = Number(vals.gst_rate) || 0;
          prod.min_alert = parseInt(vals.min_alert, 10);
          await DuttaSync.saveRecord('products', prod);
        }
      }
      await loadAllFromIDB();
      renderAll();
      showToast('All bulk prices & alerts updated!', 'success');
    });
  }

  function getUniqueSuppliers() {
    const map = new Map();
    const metaNames = Object.values(getDistributorsMeta()).map((m) => ({ supplier_name: m && m.name }));
    [...state.purchases, ...state.products, ...metaNames].forEach((p) => {
      const name = (p.supplier_name || '').trim();
      if (!name) return;
      const key = name.toLowerCase();
      if (!map.has(key)) map.set(key, name);
    });
    return Array.from(map.values());
  }

  function renderGenericSupplierAutocomplete(inputId, dropdownId) {
    const inp = document.getElementById(inputId);
    const box = document.getElementById(dropdownId);
    if (!inp || !box) return;
    const q = (inp.value || '').trim().toLowerCase();
    const matches = getUniqueSuppliers().filter((s) => !q || s.toLowerCase().includes(q)).slice(0, 8);
    if (matches.length === 0) {
      box.classList.add('hidden');
      return;
    }
    box.innerHTML = matches.map((s) => `
      <button type="button" onclick="document.getElementById('${inputId}').value='${esc(s)}';document.getElementById('${dropdownId}').classList.add('hidden')" class="w-full text-left px-3 py-2 text-xs font-semibold hover:bg-amber-50">
        ${esc(s)}
      </button>
    `).join('');
    box.classList.remove('hidden');
  }

  function renderSupplierAutocomplete(query) {
    const box = document.getElementById('dist-supplier-dropdown');
    const q = (query || '').trim().toLowerCase();
    const uniqueSuppliers = getUniqueSuppliers();
    const matches = uniqueSuppliers.filter((s) => !q || s.toLowerCase().includes(q)).slice(0, 8);
    if (matches.length === 0) {
      box.classList.add('hidden');
      return;
    }
    box.innerHTML = matches.map((s) => `
      <button type="button" onclick="document.getElementById('dist-supplier-name').value='${esc(s)}';document.getElementById('dist-supplier-dropdown').classList.add('hidden')" class="w-full text-left px-3 py-2 text-xs font-semibold hover:bg-amber-50">
        ${esc(s)}
      </button>
    `).join('');
    box.classList.remove('hidden');
  }

  function renderDistItemAutocomplete(query) {
    const box = document.getElementById('dist-item-dropdown');
    const q = (query || '').trim().toLowerCase();
    const matches = state.products.filter((p) => {
      if (!q) return true;
      return `${p.brand} ${p.model_name} ${p.size_spec}`.toLowerCase().includes(q);
    }).slice(0, 10);
    if (matches.length === 0) {
      box.classList.add('hidden');
      return;
    }
    box.innerHTML = matches.map((p) => `
      <button type="button" onclick="App.selectDistItem('${esc(p.id)}')" class="w-full text-left px-3 py-2 hover:bg-amber-50 flex justify-between items-center">
        <div>
          <div class="text-xs font-bold text-slate-900">${esc(p.brand)} ${esc(p.model_name)} (${esc(p.size_spec)})</div>
          <div class="text-[10px] text-slate-500">Current Stock: ${p.stock} • MRP ${fmtINR(p.mrp)}</div>
        </div>
      </button>
    `).join('');
    box.classList.remove('hidden');
  }

  function selectDistItem(id) {
    const p = state.products.find((x) => x.id === id);
    if (!p) return;
    document.getElementById('dist-item-id').value = p.id;
    document.getElementById('dist-item-search').value = `${p.brand} ${p.model_name} (${p.size_spec})`;
    document.getElementById('dist-buy-rate').value = p.buy_rate || 0;
    document.getElementById('dist-sell-mrp').value = p.mrp || 0;
    document.getElementById('dist-item-dropdown').classList.add('hidden');
  }

  async function submitDistributorLog(e) {
    e.preventDefault();
    return withFormLock(e.target, 'distributor-log', async () => {
      const supplierRaw = document.getElementById('dist-supplier-name').value;
      const supCheck = validateCustomerName(supplierRaw);
      if (!supCheck.valid) {
        showToast('Distributor / Supplier Name: ' + supCheck.msg, 'error');
        return;
      }
      const existingSup = getUniqueSuppliers().find((s) => s.toLowerCase() === supCheck.value.toLowerCase());
      const supplier = existingSup || supCheck.value;

      const billNo = document.getElementById('dist-bill-no').value.trim();
      const itemId = document.getElementById('dist-item-id').value;
      const qtyCheck = validateIntegerStock(document.getElementById('dist-qty').value, 'Qty Added', 1);
      if (!qtyCheck.valid) {
        showToast(qtyCheck.msg, 'error');
        return;
      }
      const priceCheck = validateMRPAndBuyRate(
        document.getElementById('dist-sell-mrp').value,
        document.getElementById('dist-buy-rate').value
      );
      if (!priceCheck.valid) {
        showToast(priceCheck.msg, 'error');
        return;
      }

      const qty = qtyCheck.value;
      const buyRate = priceCheck.buyRate;
      const sellMrp = priceCheck.mrp;

      const prod = state.products.find((p) => p.id === itemId);
      if (!prod) {
        showToast('Please select a valid Item / Variant from the dropdown.', 'error');
        return;
      }

      prod.stock = Number(prod.stock || 0) + qty;
      prod.buy_rate = buyRate;
      prod.mrp = sellMrp;
      prod.supplier_name = supplier;
      await DuttaSync.saveRecord('products', prod);

      const purchase = {
        id: 'pur-' + Date.now(),
        date_iso: new Date().toISOString(),
        supplier_name: supplier,
        supplier_bill_no: billNo,
        product_id: prod.id,
        product_label: `${prod.brand} ${prod.model_name} (${prod.size_spec})`,
        qty_added: qty,
        buy_rate: buyRate,
        selling_mrp: sellMrp
      };
      await DuttaSync.saveRecord('purchases', purchase);
      await loadAllFromIDB();
      e.target.reset();
      document.getElementById('dist-item-id').value = '';
      renderAll();
      showToast(`Added ${qty} pcs to ${prod.brand} ${prod.model_name}!`, 'success');
    });
  }

  // Add New SKU Modal with Unique Item Check
  function openAddItemModal() {
    const catOpts = Object.keys(CATEGORY_DEFAULTS).map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-slate-900">Add New SKU</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <form onsubmit="App.submitNewItem(event)" class="space-y-3">
        <!-- Image Upload to Autofill -->
        <div class="p-3 rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/70 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <label for="add-sku-image" class="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
              <div class="w-10 h-10 rounded-lg bg-amber-500 text-slate-900 flex items-center justify-center shrink-0">
                <i data-lucide="camera" class="w-5 h-5"></i>
              </div>
              <div class="min-w-0">
                <div class="text-xs font-bold text-slate-900">Upload Product / Label Image to Autofill</div>
                <div class="text-[11px] text-slate-600 truncate">Tap to snap photo or choose image (tyre, battery, oil bottle)</div>
              </div>
            </label>
            <img id="add-sku-preview" src="" alt="Preview" class="hidden w-12 h-12 rounded-lg object-cover border border-amber-300 shrink-0" />
          </div>
          <input id="add-sku-image" type="file" accept="image/*" capture="environment" onchange="App.handleSkuImageUpload(event)" class="hidden" />
          <div id="add-sku-ocr-status" class="hidden text-[11px] font-semibold text-amber-900 bg-white/80 px-2.5 py-1.5 rounded-lg border border-amber-200"></div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Category</label>
          <select id="add-cat" onchange="App.onAddCatChange()" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">${catOpts}</select>
        </div>
        <div class="relative">
          <label class="block text-xs font-semibold text-slate-600 mb-1">Distributor / Supplier Name *</label>
          <input id="add-supplier" type="text" autocomplete="off" required placeholder="Type or select supplier..." oninput="App.renderGenericSupplierAutocomplete('add-supplier','add-supplier-dropdown')" onfocus="App.renderGenericSupplierAutocomplete('add-supplier','add-supplier-dropdown')" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div id="add-supplier-dropdown" class="hidden absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-30 max-h-40 overflow-y-auto divide-y divide-slate-100"></div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Brand *</label>
            <input id="add-brand" type="text" required placeholder="e.g. CEAT, Castrol" oninput="App.checkDuplicateSKU()" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Model Name *</label>
            <input id="add-model" type="text" required placeholder="e.g. Activ 4T" oninput="App.checkDuplicateSKU()" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Size / Variant</label>
            <input id="add-size" type="text" placeholder="e.g. 90/90-12 or 900ml" oninput="App.checkDuplicateSKU()" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">HSN Code *</label>
            <input id="add-hsn" type="text" required value="40114010" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div id="duplicate-sku-warning" class="hidden p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 space-y-2"></div>
        <div class="grid grid-cols-3 sm:grid-cols-5 gap-2">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">GST %</label>
            <input id="add-gst" type="number" value="18" class="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Buy Rate (₹)</label>
            <input id="add-buy-rate" type="number" step="0.01" min="0" value="0" class="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">MRP (₹) *</label>
            <input id="add-mrp" type="number" step="0.01" min="1" required value="0" class="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Stock Qty *</label>
            <input id="add-stock" type="number" step="1" min="0" required value="1" class="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Min Alert *</label>
            <input id="add-min" type="number" step="1" min="0" required value="3" class="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
        </div>
        <div id="add-warranty-wrap" class="hidden">
          <label class="block text-xs font-semibold text-slate-600 mb-1">Default Warranty (Months)</label>
          <input id="add-warranty" type="number" value="48" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button id="btn-save-new-sku" type="submit" class="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm">Save New Item</button>
      </form>
    `);
    onAddCatChange();
  }

  // =========================================================================
  // IMAGE UPLOAD + OCR AUTOFILL FOR ADD NEW SKU
  // =========================================================================
  function loadTesseractOnce() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.onload = () => resolve(window.Tesseract);
      s.onerror = () => reject(new Error('OCR library unavailable offline'));
      document.head.appendChild(s);
    });
  }

  function parseProductText(rawText) {
    const clean = (rawText || '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
    const lower = clean.toLowerCase();

    // 1. Detect Category
    let category = null;
    if (/(exide|amaron|luminous|sf sonic|battery|12v|\d+\s*ah|xltz)/i.test(clean)) {
      category = 'Two-Wheeler Battery';
    } else if (/(castrol|motul|servo|gulf|shell|valvoline|engine oil|lubricant|4t|20w-?40|20w-?50|10w-?30|900\s*ml|1\s*l\b)/i.test(clean)) {
      category = 'Engine Oil / Lubricants';
    } else if (/(tube|401390|401320)/i.test(clean)) {
      category = 'Inner Tube';
    } else if (/(cycle tyre|bicycle|28x|26x|24x|20x|401150)/i.test(clean)) {
      category = 'Cycle Tyre';
    } else if (/(chain|pedal|brake|lock|bell|spoke|carrier|87149910)/i.test(clean)) {
      category = 'Cycle Spare Parts & Tools';
    } else if (/(ceat|mrf|tvs|apollo|ralco|tyre|tire|milaze|zapper|zoom|40114010|\d{2,3}\/\d{2,3}-\d{2}|\d\.\d{2}-\d{2})/i.test(clean)) {
      category = 'Bike / Scooter Tyre';
    }

    // 2. Detect Brand
    const knownBrands = ['CEAT', 'MRF', 'TVS', 'Apollo', 'Ralco', 'Castrol', 'Motul', 'Servo', 'Gulf', 'Shell', 'Valvoline', 'Exide', 'Amaron', 'Luminous', 'SF Sonic', 'Rolon', 'Hero', 'Link'];
    let brand = '';
    for (const b of knownBrands) {
      if (lower.includes(b.toLowerCase())) {
        brand = b;
        break;
      }
    }

    // 3. Detect Size / Variant
    let size = '';
    const sizePatterns = [
      /\b\d{2,3}\/\d{2,3}\s*[-xX]\s*\d{2}\b/,          // 90/90-12
      /\b\d\.\d{2}\s*[-xX]\s*\d{2}\b/,                  // 2.75-18
      /\b\d{2}\s*[xX]\s*\d(?:\.\d+)?\b/,                // 28x1.5
      /\b12\s*v\s*\d+\s*ah\b/i,                         // 12V 4Ah
      /\b\d+(?:\.\d+)?\s*(?:ml|l|ltr|litre|links)\b/i   // 900ml, 1L, 112 Links
    ];
    for (const rx of sizePatterns) {
      const m = clean.match(rx);
      if (m) {
        size = m[0].replace(/\s+/g, '');
        break;
      }
    }

    // 4. Detect MRP
    let mrp = null;
    const mrpMatch = clean.match(/(?:mrp|rs\.?|inr|₹)\s*[:.-]?\s*(\d{2,5}(?:,\d{3})*(?:\.\d{1,2})?)/i);
    if (mrpMatch) {
      mrp = Number(mrpMatch[1].replace(/,/g, ''));
    }

    // 5. Detect HSN (6 or 8 digits)
    let hsn = '';
    const hsnMatch = clean.match(/\b(40114010|401150|401390|401320|850710|271019|34039900|87149910)\b/);
    if (hsnMatch) hsn = hsnMatch[1];

    // 6. Build Model Name from remaining meaningful tokens
    let model = clean
      .replace(/\.(jpg|jpeg|png|webp|heic)$/i, '')
      .replace(/(?:mrp|rs\.?|inr|₹)\s*[:.-]?\s*\d{2,5}(?:,\d{3})*(?:\.\d{1,2})?/gi, '')
      .replace(/\b(40114010|401150|401390|401320|850710|271019|34039900|87149910)\b/g, '');
    if (brand) model = model.replace(new RegExp(`\\b${brand}\\b`, 'i'), '');
    if (size) model = model.replace(new RegExp(size.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '');
    model = model.replace(/[^A-Za-z0-9\s/-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (model.length > 36) model = model.slice(0, 36).trim();

    return { category, brand, model, size, mrp, hsn };
  }

  function applyParsedSkuFields(parsed) {
    if (parsed.category) {
      document.getElementById('add-cat').value = parsed.category;
      onAddCatChange();
    }
    if (parsed.hsn) document.getElementById('add-hsn').value = parsed.hsn;
    if (parsed.brand) document.getElementById('add-brand').value = parsed.brand;
    if (parsed.model) document.getElementById('add-model').value = parsed.model;
    if (parsed.size) document.getElementById('add-size').value = parsed.size;
    if (parsed.mrp && parsed.mrp > 0) document.getElementById('add-mrp').value = parsed.mrp;
    checkDuplicateSKU();
  }

  async function handleSkuImageUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const preview = document.getElementById('add-sku-preview');
    const statusBox = document.getElementById('add-sku-ocr-status');
    const reader = new FileReader();

    reader.onload = async () => {
      preview.src = reader.result;
      preview.classList.remove('hidden');
      statusBox.classList.remove('hidden');
      statusBox.textContent = 'Scanning product label...';

      // Fast baseline parse from filename
      const baseName = file.name.replace(/\.[^.]+$/, '');
      const baseParsed = parseProductText(baseName);
      applyParsedSkuFields(baseParsed);

      if (navigator.onLine) {
        try {
          const Tesseract = await loadTesseractOnce();
          const result = await Tesseract.recognize(reader.result, 'eng');
          const ocrText = (result && result.data && result.data.text) ? result.data.text : '';
          const combined = parseProductText(`${ocrText} ${baseName}`);
          applyParsedSkuFields(combined);
          statusBox.textContent = ocrText.trim()
            ? 'Autofilled from image label! Please review fields before saving.'
            : 'Image attached. Could not read clear text — please verify fields.';
        } catch (err) {
          statusBox.textContent = 'Image attached (OCR unavailable). Parsed filename — please verify fields.';
        }
      } else {
        statusBox.textContent = 'Offline mode: Image attached & filename parsed — please verify fields.';
      }
    };
    reader.readAsDataURL(file);
  }

  function onAddCatChange() {
    const cat = document.getElementById('add-cat').value;
    const def = CATEGORY_DEFAULTS[cat] || { hsn: '', gst: 18, warranty: 0 };
    document.getElementById('add-hsn').value = def.hsn;
    document.getElementById('add-gst').value = def.gst;
    document.getElementById('add-warranty').value = def.warranty;
    document.getElementById('add-warranty-wrap').classList.toggle('hidden', cat !== 'Two-Wheeler Battery');
  }

  function checkDuplicateSKU() {
    const brand = (document.getElementById('add-brand').value || '').trim().toLowerCase();
    const model = (document.getElementById('add-model').value || '').trim().toLowerCase();
    const size = (document.getElementById('add-size').value || '').trim().toLowerCase();
    const warnBox = document.getElementById('duplicate-sku-warning');
    const saveBtn = document.getElementById('btn-save-new-sku');

    if (!brand && !model) {
      warnBox.classList.add('hidden');
      saveBtn.disabled = false;
      return null;
    }

    const exact = state.products.find((p) =>
      p.brand.trim().toLowerCase() === brand &&
      p.model_name.trim().toLowerCase() === model &&
      p.size_spec.trim().toLowerCase() === size
    );

    const related = state.products.filter((p) =>
      p.brand.trim().toLowerCase().includes(brand) &&
      (model ? p.model_name.trim().toLowerCase().includes(model) : true)
    ).slice(0, 3);

    if (exact) {
      warnBox.innerHTML = `
        <div class="font-bold text-rose-700">Duplicate SKU detected! "${esc(exact.brand)} ${esc(exact.model_name)} (${esc(exact.size_spec)})" already exists (Stock: ${exact.stock}).</div>
        <button type="button" onclick="App.openStockInModal('${esc(exact.id)}')" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold">
          Stock In Instead →
        </button>
      `;
      warnBox.classList.remove('hidden');
      saveBtn.disabled = true;
      saveBtn.classList.add('opacity-50', 'cursor-not-allowed');
      return exact;
    } else if (related.length > 0 && brand.length >= 2) {
      warnBox.innerHTML = `
        <div class="font-semibold">Similar existing variants:</div>
        ${related.map((r) => `
          <div class="flex items-center justify-between gap-2">
            <span>${esc(r.brand)} ${esc(r.model_name)} (${esc(r.size_spec)}) — Stock: ${r.stock}</span>
            <button type="button" onclick="App.openStockInModal('${esc(r.id)}')" class="px-2 py-0.5 rounded bg-amber-200 text-amber-900 font-bold">Stock In</button>
          </div>
        `).join('')}
      `;
      warnBox.classList.remove('hidden');
      saveBtn.disabled = false;
      saveBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    } else {
      warnBox.classList.add('hidden');
      saveBtn.disabled = false;
      saveBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
    return null;
  }

  async function submitNewItem(e) {
    e.preventDefault();
    return withFormLock(e.target, 'add-new-sku', async () => {
      if (checkDuplicateSKU()) return;

      const supCheck = validateCustomerName(document.getElementById('add-supplier').value);
      if (!supCheck.valid) {
        showToast('Distributor / Supplier Name: ' + supCheck.msg, 'error');
        return;
      }
      const existingSup = getUniqueSuppliers().find((s) => s.toLowerCase() === supCheck.value.toLowerCase());
      const supplier = existingSup || supCheck.value;

      const stockCheck = validateIntegerStock(document.getElementById('add-stock').value, 'Opening Stock Qty', 0);
      if (!stockCheck.valid) {
        showToast(stockCheck.msg, 'error');
        return;
      }
      const minCheck = validateIntegerStock(document.getElementById('add-min').value, 'Min Alert', 0);
      if (!minCheck.valid) {
        showToast(minCheck.msg, 'error');
        return;
      }
      const priceCheck = validateMRPAndBuyRate(
        document.getElementById('add-mrp').value,
        document.getElementById('add-buy-rate').value
      );
      if (!priceCheck.valid) {
        showToast(priceCheck.msg, 'error');
        return;
      }

      const newProd = {
        id: 'sku-' + Date.now(),
        category: document.getElementById('add-cat').value,
        brand: document.getElementById('add-brand').value.trim(),
        model_name: document.getElementById('add-model').value.trim(),
        size_spec: document.getElementById('add-size').value.trim(),
        hsn: document.getElementById('add-hsn').value.trim(),
        gst_rate: Number(document.getElementById('add-gst').value) || 0,
        mrp: priceCheck.mrp,
        buy_rate: priceCheck.buyRate,
        stock: stockCheck.value,
        min_alert: minCheck.value,
        warranty_months: parseInt(document.getElementById('add-warranty').value, 10) || 0,
        supplier_name: supplier
      };
      await DuttaSync.saveRecord('products', newProd);
      await loadAllFromIDB();
      closeModal();
      renderAll();
      showToast('New SKU added!', 'success');
    });
  }

  function getFilteredStockProducts() {
    const q = (document.getElementById('stock-filter-search')?.value || '').trim().toLowerCase();
    const cat = document.getElementById('stock-filter-category')?.value || 'ALL';
    const df = (document.getElementById('stock-date-filter')?.value || '').trim();

    return state.products.filter((p) => {
      if (cat !== 'ALL' && p.category !== cat) return false;
      if (df) {
        const pDate = p.updated_at ? getLocalDateStr(p.updated_at) : '';
        if (pDate !== df) return false;
      }
      if (!q) return true;
      return `${p.brand} ${p.model_name} ${p.size_spec} ${p.hsn} ${p.category}`.toLowerCase().includes(q);
    });
  }

  function getStockSummaryRows(sortOrder = 'table') {
    const filtered = getFilteredStockProducts();
    const rows = filtered.map((p) => {
      const qty = Number(p.stock || 0);
      const min = Number(p.min_alert || 0);
      const buy = Number(p.buy_rate || 0);
      const mrp = Number(p.mrp || 0);
      const buyVal = Number((qty * buy).toFixed(2));
      const mrpVal = Number((qty * mrp).toFixed(2));

      let level = 'healthy';
      let statusLabel = 'OK / IN STOCK';
      let rowBg = '#f0fdf4';
      let badgeBg = '#dcfce7';
      let badgeText = '#15803d';

      if (qty === 0 || qty <= Math.floor(min / 2)) {
        level = 'critical';
        statusLabel = qty === 0 ? 'OUT OF STOCK - REFILL' : 'CRITICAL - REFILL NOW';
        rowBg = '#fef2f2';
        badgeBg = '#fee2e2';
        badgeText = '#b91c1c';
      } else if (qty <= min) {
        level = 'low';
        statusLabel = 'LOW STOCK - REFILL SOON';
        rowBg = '#fffbeb';
        badgeBg = '#fef3c7';
        badgeText = '#b45309';
      }

      return { p, qty, min, buy, mrp, buyVal, mrpVal, level, statusLabel, rowBg, badgeBg, badgeText };
    });

    if (sortOrder === 'low-to-high') {
      rows.sort((a, b) => a.qty - b.qty || (a.p.brand + a.p.model_name).localeCompare(b.p.brand + b.p.model_name));
    } else if (sortOrder === 'high-to-low') {
      rows.sort((a, b) => b.qty - a.qty || (a.p.brand + a.p.model_name).localeCompare(b.p.brand + b.p.model_name));
    } else {
      // Match current table sort
      const dir = state.stockSortDir === 'asc' ? 1 : -1;
      rows.sort((a, b) => {
        switch (state.stockSortBy) {
          case 'name':
            return dir * `${a.p.brand} ${a.p.model_name}`.localeCompare(`${b.p.brand} ${b.p.model_name}`);
          case 'hsn':
            return dir * String(a.p.hsn || '').localeCompare(String(b.p.hsn || ''));
          case 'buy_rate':
            return dir * (a.buy - b.buy);
          case 'mrp':
            return dir * (a.mrp - b.mrp);
          case 'stock':
            return dir * (a.qty - b.qty);
          case 'updated_at':
          default:
            return dir * (new Date(a.p.updated_at || 0) - new Date(b.p.updated_at || 0));
        }
      });
    }
    return rows;
  }

  function buildStockReportHTML(sortOrder = 'table', forExcel = false) {
    const rows = getStockSummaryRows(sortOrder);
    const nowStr = fmtDateTimeIST();
    const totalQty = rows.reduce((s, r) => s + r.qty, 0);
    const totalBuy = rows.reduce((s, r) => s + r.buyVal, 0);
    const totalMrp = rows.reduce((s, r) => s + r.mrpVal, 0);
    const refillCount = rows.filter((r) => r.level !== 'healthy').length;

    return `
      <div style="font-family:Arial,Helvetica,sans-serif; color:#0f172a;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #0f172a; padding-bottom:8px; margin-bottom:10px;">
          <div>
            <div style="font-size:16px; font-weight:800;">${esc(state.shop.shop_name)} — STOCK &amp; REFILL SUMMARY</div>
            <div style="font-size:11px; color:#475569;">GSTIN: ${esc(state.shop.gstin)} | Ph: ${esc(state.shop.phone)}</div>
          </div>
          <div style="text-align:right; font-size:11px;">
            <div><b>Generated:</b> ${esc(nowStr)}</div>
            <div><b>Total SKUs:</b> ${rows.length} | <b>Need Refill:</b> <span style="color:#b91c1c; font-weight:700;">${refillCount}</span></div>
          </div>
        </div>
        <table border="${forExcel ? '1' : '0'}" style="width:100%; border-collapse:collapse; font-size:11px;">
          <thead>
            <tr style="background:#f8fafc; color:#334155; border-bottom:1.5px solid #94a3b8;">
              <th style="padding:6px; text-align:left;">Sl No</th>
              <th style="padding:6px; text-align:left;">Item / Variant</th>
              <th style="padding:6px; text-align:left;">Distributor / Supplier</th>
              <th style="padding:6px; text-align:left;">HSN / GST</th>
              <th style="padding:6px; text-align:left;">Updated</th>
              <th style="padding:6px; text-align:right;">Buy Rate ₹</th>
              <th style="padding:6px; text-align:right;">MRP ₹</th>
              <th style="padding:6px; text-align:right;">Stock</th>
              <th style="padding:6px; text-align:right;">Buy Val ₹</th>
              <th style="padding:6px; text-align:right;">MRP Val ₹</th>
              <th style="padding:6px; text-align:center;">Refill Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r, i) => `
              <tr style="background:${r.rowBg}; border-bottom:1px solid #cbd5e1;">
                <td style="padding:5px;">${i + 1}</td>
                <td style="padding:5px;"><b>${esc(r.p.brand)} ${esc(r.p.model_name)}</b> ${r.p.size_spec ? '(' + esc(r.p.size_spec) + ')' : ''} <span style="color:#64748b;font-size:10px;">[${esc(r.p.category)}]</span></td>
                <td style="padding:5px;">${esc(r.p.supplier_name || '-')}</td>
                <td style="padding:5px;">${esc(r.p.hsn)} (${r.p.gst_rate}%)</td>
                <td style="padding:5px;">${fmtDate(r.p.updated_at)}</td>
                <td style="padding:5px; text-align:right;">${r.buy.toFixed(2)}</td>
                <td style="padding:5px; text-align:right;">${r.mrp.toFixed(2)}</td>
                <td style="padding:5px; text-align:right; font-weight:800; color:${r.badgeText};">${r.qty} (Min ${r.min})</td>
                <td style="padding:5px; text-align:right;">${r.buyVal.toFixed(2)}</td>
                <td style="padding:5px; text-align:right;">${r.mrpVal.toFixed(2)}</td>
                <td style="padding:5px; text-align:center;">
                  <span style="background:${r.badgeBg}; color:${r.badgeText}; padding:2px 6px; border-radius:4px; font-weight:700; font-size:10px;">${r.statusLabel}</span>
                </td>
              </tr>
            `).join('')}
            <tr style="background:#e2e8f0; font-weight:800; border-top:2px solid #0f172a;">
              <td colspan="7" style="padding:6px; text-align:right;">TOTAL (${rows.length} SKUs • Scrap Batteries: ${state.shop.scrap_battery_stock || 0})</td>
              <td style="padding:6px; text-align:right;">${totalQty} pcs</td>
              <td style="padding:6px; text-align:right;">${totalBuy.toFixed(2)}</td>
              <td style="padding:6px; text-align:right;">${totalMrp.toFixed(2)}</td>
              <td style="padding:6px;"></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function openStockSummaryModal(sortOrder = 'table') {
    const rows = getStockSummaryRows(sortOrder);
    if (rows.length === 0) {
      showToast('No matching stock items to export.', 'warning');
      return;
    }
    const critCount = rows.filter((r) => r.level === 'critical').length;
    const lowCount = rows.filter((r) => r.level === 'low').length;
    const okCount = rows.filter((r) => r.level === 'healthy').length;
    const nowStr = fmtDateTimeIST();

    openModal(`
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2 class="text-base sm:text-lg font-bold text-slate-900">Stock &amp; Refill Summary</h2>
          <div class="text-[11px] text-slate-500">As of ${esc(nowStr)}</div>
        </div>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>

      <div class="grid grid-cols-3 gap-2 mb-3 text-center text-xs">
        <div class="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold">${critCount} Critical</div>
        <div class="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold">${lowCount} Low Stock</div>
        <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">${okCount} Healthy</div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <select id="stock-export-sort" onchange="App.openStockSummaryModal(this.value)" class="px-2.5 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white">
          <option value="table" ${sortOrder === 'table' ? 'selected' : ''}>Sort: Same as Table</option>
          <option value="high-to-low" ${sortOrder === 'high-to-low' ? 'selected' : ''}>Sort: High to Low Stock</option>
          <option value="low-to-high" ${sortOrder === 'low-to-high' ? 'selected' : ''}>Sort: Refill Needed First (Low to High)</option>
        </select>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" onclick="App.downloadStockExcel(document.getElementById('stock-export-sort').value)" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
            Excel (.xls)
          </button>
          <button type="button" onclick="App.printStockSummaryPDF(document.getElementById('stock-export-sort').value)" class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
            PDF / Print
          </button>
          <button type="button" onclick="App.exportStockSummaryCSV(document.getElementById('stock-export-sort').value)" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
            CSV
          </button>
        </div>
      </div>

      <div class="overflow-x-auto max-h-[55vh] border border-slate-200 rounded-xl p-2 bg-white">
        ${buildStockReportHTML(sortOrder, false)}
      </div>
    `);
  }

  function downloadStockExcel(sortOrder = 'table') {
    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>${buildStockReportHTML(sortOrder, true)}</body>
      </html>
    `;
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile('\uFEFF' + html, `Dutta_Enterprise_Stock_Summary_${stamp}.xls`, 'application/vnd.ms-excel;charset=utf-8');
    showToast('Excel (.xls) Stock Summary downloaded!', 'success');
  }

  function printStockSummaryPDF(sortOrder = 'table') {
    document.getElementById('print-area').innerHTML = buildStockReportHTML(sortOrder, false);
    window.print();
  }

  function exportStockSummaryCSV(sortOrder = 'table') {
    const rowsData = getStockSummaryRows(sortOrder);
    if (rowsData.length === 0) {
      showToast('No matching stock items to export.', 'warning');
      return;
    }
    const nowStr = fmtDateTimeIST();
    const headers = ['Sl No', 'Item / Variant', 'Distributor / Supplier', 'Category', 'HSN', 'GST %', 'Updated', 'Buy Rate (INR)', 'MRP (INR)', 'Stock Qty', 'Min Alert', 'Buy Value (INR)', 'MRP Value (INR)', 'Refill Status'];
    let totalQty = 0, totalBuyVal = 0, totalMrpVal = 0;

    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = rowsData.map((r, i) => {
      totalQty += r.qty;
      totalBuyVal += r.buyVal;
      totalMrpVal += r.mrpVal;
      const itemLabel = `${r.p.brand} ${r.p.model_name}${r.p.size_spec ? ' (' + r.p.size_spec + ')' : ''}`;
      return [
        i + 1,
        csvEsc(itemLabel),
        csvEsc(r.p.supplier_name || '-'),
        csvEsc(r.p.category),
        csvEsc(r.p.hsn),
        r.p.gst_rate,
        csvEsc(fmtDate(r.p.updated_at)),
        r.buy.toFixed(2),
        r.mrp.toFixed(2),
        r.qty,
        r.min,
        r.buyVal.toFixed(2),
        r.mrpVal.toFixed(2),
        csvEsc(r.statusLabel)
      ];
    });

    rows.push([
      '"TOTAL"', `"Generated: ${nowStr}"`, '""', '""', '""', '', '""', '', '',
      totalQty, '', totalBuyVal.toFixed(2), totalMrpVal.toFixed(2), `"Scrap Battery: ${state.shop.scrap_battery_stock || 0}"`
    ]);

    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile(csv, `Dutta_Enterprise_Stock_Summary_${stamp}.csv`, 'text/csv;charset=utf-8');
    showToast('Stock & Price Summary CSV exported!', 'success');
  }

  function openEditSkuModal(productId) {
    const p = state.products.find((x) => x.id === productId);
    if (!p) return;
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-slate-900">Edit SKU / Price</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <form onsubmit="App.submitEditSku(event, '${esc(p.id)}')" class="space-y-3">
        <div class="relative">
          <label class="block text-xs font-semibold text-slate-600 mb-1">Distributor / Supplier Name *</label>
          <input id="esku-supplier" type="text" autocomplete="off" required value="${esc(p.supplier_name || '')}" placeholder="Type or select supplier..." oninput="App.renderGenericSupplierAutocomplete('esku-supplier','esku-supplier-dropdown')" onfocus="App.renderGenericSupplierAutocomplete('esku-supplier','esku-supplier-dropdown')" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div id="esku-supplier-dropdown" class="hidden absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-30 max-h-40 overflow-y-auto divide-y divide-slate-100"></div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Brand *</label>
            <input id="esku-brand" type="text" required value="${esc(p.brand)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Model Name *</label>
            <input id="esku-model" type="text" required value="${esc(p.model_name)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Size / Variant</label>
            <input id="esku-size" type="text" value="${esc(p.size_spec || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">HSN Code *</label>
            <input id="esku-hsn" type="text" required value="${esc(p.hsn)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">GST %</label>
            <input id="esku-gst" type="number" min="0" max="28" value="${p.gst_rate}" class="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Buy Rate (₹)</label>
            <input id="esku-buy" type="number" step="0.01" min="0" value="${p.buy_rate || 0}" class="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">MRP (₹) *</label>
            <input id="esku-mrp" type="number" step="0.01" min="1" required value="${p.mrp}" class="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Min Alert *</label>
            <input id="esku-min" type="number" step="1" min="0" required value="${p.min_alert}" class="w-full px-2 py-2 rounded-xl border border-slate-300 text-xs" />
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm">Save SKU Changes</button>
      </form>
    `);
  }

  async function submitEditSku(e, productId) {
    e.preventDefault();
    return withFormLock(e.target, 'edit-sku-' + productId, async () => {
      const p = state.products.find((x) => x.id === productId);
      if (!p) return;

      const minCheck = validateIntegerStock(document.getElementById('esku-min').value, 'Min Alert', 0);
      if (!minCheck.valid) {
        showToast(minCheck.msg, 'error');
        return;
      }
      const priceCheck = validateMRPAndBuyRate(
        document.getElementById('esku-mrp').value,
        document.getElementById('esku-buy').value
      );
      if (!priceCheck.valid) {
        showToast(priceCheck.msg, 'error');
        return;
      }

      const supCheck = validateCustomerName(document.getElementById('esku-supplier').value);
      if (!supCheck.valid) {
        showToast('Distributor / Supplier Name: ' + supCheck.msg, 'error');
        return;
      }
      const existingSup = getUniqueSuppliers().find((s) => s.toLowerCase() === supCheck.value.toLowerCase());
      p.supplier_name = existingSup || supCheck.value;

      p.brand = document.getElementById('esku-brand').value.trim();
      p.model_name = document.getElementById('esku-model').value.trim();
      p.size_spec = document.getElementById('esku-size').value.trim();
      p.hsn = document.getElementById('esku-hsn').value.trim();
      p.gst_rate = Number(document.getElementById('esku-gst').value) || 0;
      p.buy_rate = priceCheck.buyRate;
      p.mrp = priceCheck.mrp;
      p.min_alert = minCheck.value;

      await DuttaSync.saveRecord('products', p);
      await loadAllFromIDB();
      closeModal();
      renderAll();
      showToast(`Updated ${p.brand} ${p.model_name}!`, 'success');
    });
  }

  function openStockInModal(productId) {
    const p = state.products.find((x) => x.id === productId);
    if (!p) return;
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-slate-900">Quick Stock In</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 mb-3 text-xs">
        <div class="font-bold text-slate-900">${esc(p.brand)} ${esc(p.model_name)} (${esc(p.size_spec)})</div>
        <div class="text-slate-500">Current Stock: <b>${p.stock}</b> • Current MRP: ${fmtINR(p.mrp)}</div>
      </div>
      <form onsubmit="App.submitQuickStockIn(event, '${esc(p.id)}')" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Add Quantity *</label>
          <input id="qsi-qty" type="number" min="1" required value="5" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Updated MRP (₹)</label>
          <input id="qsi-mrp" type="number" step="0.01" min="0" required value="${p.mrp}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">Update Stock</button>
      </form>
    `);
  }

  async function submitQuickStockIn(e, productId) {
    e.preventDefault();
    return withFormLock(e.target, 'quick-stock-in-' + productId, async () => {
      const p = state.products.find((x) => x.id === productId);
      if (!p) return;
      const qtyCheck = validateIntegerStock(document.getElementById('qsi-qty').value, 'Add Quantity', 1);
      if (!qtyCheck.valid) {
        showToast(qtyCheck.msg, 'error');
        return;
      }
      const priceCheck = validateMRPAndBuyRate(document.getElementById('qsi-mrp').value, p.buy_rate || 0);
      if (!priceCheck.valid) {
        showToast(priceCheck.msg, 'error');
        return;
      }
      p.stock = Number(p.stock || 0) + qtyCheck.value;
      p.mrp = priceCheck.mrp;
      await DuttaSync.saveRecord('products', p);
      await loadAllFromIDB();
      closeModal();
      renderAll();
      showToast(`Added ${qtyCheck.value} pcs to ${p.brand} ${p.model_name}`, 'success');
    });
  }

  // =========================================================================
  // SCREEN 4: CUSTOMER UDHAR KHATA
  // =========================================================================
  function getKhataTableRows(query = '', dateFilter = '') {
    const q = (query || '').trim().toLowerCase();
    const df = (dateFilter || '').trim();

    // Map each customer to their latest invoice/order ID and latest date
    const enriched = state.customers.map((c) => {
      const custInvoices = state.invoices
        .filter((inv) => inv.customer_id === c.id || (c.phone && inv.customer_phone === c.phone))
        .sort((a, b) => new Date(b.date_iso) - new Date(a.date_iso));

      const latestInv = custInvoices[0] || null;
      const paymentDates = (c.payment_history || []).map((ph) => new Date(ph.payment_date || ph.date || 0).getTime());
      const paidInvDates = custInvoices.filter((i) => i.payment_status === 'Paid').map((i) => new Date(i.paid_date || i.date_iso || 0).getTime());
      const latestPayTs = Math.max(0, ...paymentDates, ...paidInvDates);
      const latestInvTs = latestInv ? new Date(latestInv.date_iso).getTime() : 0;
      const updatedTs = c.updated_at ? new Date(c.updated_at).getTime() : 0;
      const latestTs = Math.max(latestInvTs, latestPayTs, updatedTs);
      const invDateIso = latestInv ? latestInv.date_iso : '';
      const paidDateIso = latestPayTs ? new Date(latestPayTs).toISOString() : '';
      const latestDateIso = latestTs ? new Date(latestTs).toISOString() : '';
      const latestLocalDate = latestTs ? getLocalDateStr(latestTs) : '';

      return {
        c,
        orderId: latestInv ? latestInv.invoice_no : '-',
        dbId: c.id || '-',
        invDateIso,
        invTs: latestInvTs,
        paidDateIso,
        paidTs: latestPayTs,
        latestDateIso,
        latestLocalDate,
        latestTs
      };
    });

    const filtered = enriched.filter((row) => {
      if (df && row.latestLocalDate !== df) return false;
      if (!q) return true;
      return `${row.c.name} ${row.c.phone} ${row.orderId} ${row.dbId}`.toLowerCase().includes(q);
    });

    // Sort based on khataSortBy & khataSortDir
    const dir = state.khataSortDir === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      switch (state.khataSortBy) {
        case 'order':
          return dir * String(a.orderId).localeCompare(String(b.orderId));
        case 'name':
          return dir * String(a.c.name || '').localeCompare(String(b.c.name || ''));
        case 'billed':
          return dir * (Number(a.c.total_billed || 0) - Number(b.c.total_billed || 0));
        case 'paid':
          return dir * (Number(a.c.total_paid || 0) - Number(b.c.total_paid || 0));
        case 'due':
          return dir * (Number(a.c.balance_due || 0) - Number(b.c.balance_due || 0));
        case 'inv_date':
          return dir * (a.invTs - b.invTs);
        case 'paid_date':
          return dir * (a.paidTs - b.paidTs);
        case 'date':
        default:
          return dir * (a.latestTs - b.latestTs);
      }
    });
    return filtered;
  }

  function toggleKhataSort(col) {
    if (state.khataSortBy === col) {
      state.khataSortDir = state.khataSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      state.khataSortBy = col;
      state.khataSortDir = col === 'name' || col === 'order' ? 'asc' : 'desc';
    }
    state.khataPage = 1;
    renderKhata();
  }

  function clearKhataDate() {
    const el = document.getElementById('khata-date-filter');
    if (el) el.value = '';
    state.khataPage = 1;
    renderKhata();
  }

  function setKhataPage(page) {
    state.khataPage = Math.max(1, Number(page) || 1);
    renderKhata();
  }

  function setKhataPageSize(size) {
    state.khataPageSize = Math.max(1, Number(size) || 10);
    state.khataPage = 1;
    renderKhata();
  }

  function renderKhata() {
    const q = (document.getElementById('khata-search').value || '').trim();
    const df = (document.getElementById('khata-date-filter')?.value || '').trim();
    const list = getKhataTableRows(q, df);
    const pagBox = document.getElementById('khata-pagination');

    if (list.length === 0) {
      document.getElementById('khata-list').innerHTML =
        '<div class="text-center py-8 text-slate-400 text-sm">No customer credit accounts found.</div>';
      if (pagBox) pagBox.innerHTML = '';
      return;
    }

    const totalPages = Math.max(1, Math.ceil(list.length / state.khataPageSize));
    if (state.khataPage > totalPages) state.khataPage = totalPages;
    const startIdx = (state.khataPage - 1) * state.khataPageSize;
    const pageItems = list.slice(startIdx, startIdx + state.khataPageSize);

    let totBilled = 0, totPaid = 0, totDue = 0;
    list.forEach((r) => {
      totBilled += Number(r.c.total_billed || 0);
      totPaid += Number(r.c.total_paid || 0);
      totDue += Number(r.c.balance_due || 0);
    });

    const rowsHtml = pageItems.map((row, idx) => {
      const c = row.c;
      const slNo = startIdx + idx + 1;
      const billed = Number(c.total_billed || 0);
      const paid = Number(c.total_paid || 0);
      const due = Number(c.balance_due || 0);

      return `
        <tr class="${due > 0 ? 'bg-rose-50/40' : 'bg-white'}">
          <td class="font-semibold text-slate-500">${slNo}</td>
          <td>
            <span class="font-semibold text-slate-900">${esc(row.orderId)}</span>
          </td>
          <td class="text-slate-600">${row.invDateIso ? fmtDate(row.invDateIso) : '-'}</td>
          <td>
            <span class="font-semibold text-slate-900">${esc(c.name)}</span>
            ${c.phone ? `<a href="tel:${esc(c.phone)}" title="Call ${esc(c.phone)}" class="inline-flex items-center gap-1 ml-1.5 px-1.5 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-semibold"><i data-lucide="phone" class="w-3 h-3"></i>${esc(c.phone)}</a>` : ''}
          </td>
          <td class="text-right text-slate-700">${fmtINR(billed)}</td>
          <td class="text-right text-emerald-700">${fmtINR(paid)}</td>
          <td class="text-right">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${due > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">
              ${due > 0 ? fmtINR(due) : 'Settled'}
            </span>
          </td>
          <td class="text-slate-600">${row.paidDateIso ? fmtDate(row.paidDateIso) : '-'}</td>
          <td class="text-right">
            <div class="inline-flex items-center justify-end gap-1">
              ${due > 0 ? `
                <button onclick="App.openRecordPaymentModal('${esc(c.id)}')" title="Record Payment" aria-label="Record Payment" class="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white">
                  <i data-lucide="indian-rupee" class="w-3.5 h-3.5"></i>
                </button>
                <button onclick="App.sendUdharWhatsApp('${esc(c.id)}')" title="WhatsApp Reminder" aria-label="WhatsApp Reminder" class="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white">
                  <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                </button>
              ` : ''}
              <button onclick="App.openEditCustomerModal('${esc(c.id)}')" title="Edit Customer" aria-label="Edit Customer" class="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="App.printCustomerLedger('${esc(c.id)}')" title="Print Statement" aria-label="Print Statement" class="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300">
                <i data-lucide="printer" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="App.openCustomerPdfModal('${esc(c.id)}')" title="Generate PDF Statement" aria-label="Generate PDF" class="p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300">
                <i data-lucide="file-down" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('khata-list').innerHTML = `
      <table class="dt-table text-left">
        <thead>
          <tr>
            <th>Sl No</th>
            <th class="sortable" onclick="App.toggleKhataSort('order')">Invoice / Order No ${sortArrow(state.khataSortBy, 'order', state.khataSortDir)}</th>
            <th class="sortable" onclick="App.toggleKhataSort('inv_date')">Invoice Date ${sortArrow(state.khataSortBy, 'inv_date', state.khataSortDir)}</th>
            <th class="sortable" onclick="App.toggleKhataSort('name')">Customer ${sortArrow(state.khataSortBy, 'name', state.khataSortDir)}</th>
            <th class="sortable text-right" onclick="App.toggleKhataSort('billed')">Billed Amount ${sortArrow(state.khataSortBy, 'billed', state.khataSortDir)}</th>
            <th class="sortable text-right" onclick="App.toggleKhataSort('paid')">Paid ${sortArrow(state.khataSortBy, 'paid', state.khataSortDir)}</th>
            <th class="sortable text-right" onclick="App.toggleKhataSort('due')">Balance Due ${sortArrow(state.khataSortBy, 'due', state.khataSortDir)}</th>
            <th class="sortable" onclick="App.toggleKhataSort('paid_date')">Paid On ${sortArrow(state.khataSortBy, 'paid_date', state.khataSortDir)}</th>
            <th class="text-right">Action</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot class="bg-slate-50 font-bold text-xs text-slate-800 border-t border-slate-300">
          <tr>
            <td colspan="4" class="text-right">TOTAL (${list.length} Customers)</td>
            <td class="text-right">${fmtINR(totBilled)}</td>
            <td class="text-right text-emerald-700">${fmtINR(totPaid)}</td>
            <td class="text-right text-rose-700">${fmtINR(totDue)}</td>
            <td colspan="2"></td>
          </tr>
        </tfoot>
      </table>
    `;

    if (pagBox) {
      const endIdx = Math.min(list.length, startIdx + state.khataPageSize);
      pagBox.innerHTML = `
        <div class="flex items-center gap-2">
          <span>Showing <b>${startIdx + 1}–${endIdx}</b> of <b>${list.length}</b></span>
          <select onchange="App.setKhataPageSize(this.value)" class="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold">
            <option value="25" ${state.khataPageSize === 25 ? 'selected' : ''}>25 / page</option>
            <option value="50" ${state.khataPageSize === 50 ? 'selected' : ''}>50 / page</option>
            <option value="100" ${state.khataPageSize === 100 ? 'selected' : ''}>100 / page</option>
          </select>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="App.setKhataPage(${state.khataPage - 1})" ${state.khataPage <= 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold disabled:opacity-40">
            ← Prev
          </button>
          <span class="px-2 font-semibold">Page ${state.khataPage} / ${totalPages}</span>
          <button type="button" onclick="App.setKhataPage(${state.khataPage + 1})" ${state.khataPage >= totalPages ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold disabled:opacity-40">
            Next →
          </button>
        </div>
      `;
    }
    if (window.lucide) lucide.createIcons();
  }

  function buildKhataReportHTML(forExcel = false) {
    const q = (document.getElementById('khata-search').value || '').trim();
    const df = (document.getElementById('khata-date-filter')?.value || '').trim();
    const list = getKhataTableRows(q, df);
    const nowStr = fmtDateTimeIST();
    let totBilled = 0, totPaid = 0, totDue = 0;

    list.forEach((r) => {
      totBilled += Number(r.c.total_billed || 0);
      totPaid += Number(r.c.total_paid || 0);
      totDue += Number(r.c.balance_due || 0);
    });

    return `
      <div style="font-family:Arial,Helvetica,sans-serif; color:#0f172a;">
        <div style="display:flex; justify-content:space-between; border-bottom:2px solid #0f172a; padding-bottom:8px; margin-bottom:10px;">
          <div>
            <div style="font-size:16px; font-weight:800;">${esc(state.shop.shop_name)} — CUSTOMER UDHAR KHATA</div>
            <div style="font-size:11px; color:#475569;">GSTIN: ${esc(state.shop.gstin)} | Ph: ${esc(state.shop.phone)}</div>
          </div>
          <div style="text-align:right; font-size:11px;">
            <div><b>Generated:</b> ${esc(nowStr)}</div>
            <div><b>Total Due:</b> <span style="color:#b91c1c; font-weight:800;">${fmtINR(totDue)}</span></div>
          </div>
        </div>
        <table border="${forExcel ? '1' : '0'}" style="width:100%; border-collapse:collapse; font-size:11px;">
          <thead>
            <tr style="background:#f8fafc; color:#334155; border-bottom:1.5px solid #94a3b8;">
              <th style="padding:6px; text-align:left;">Sl No</th>
              <th style="padding:6px; text-align:left;">Invoice / Order No</th>
              <th style="padding:6px; text-align:left;">Invoice Date</th>
              <th style="padding:6px; text-align:left;">Customer</th>
              <th style="padding:6px; text-align:left;">Mobile</th>
              <th style="padding:6px; text-align:right;">Billed Amount ₹</th>
              <th style="padding:6px; text-align:right;">Paid ₹</th>
              <th style="padding:6px; text-align:right;">Balance Due ₹</th>
              <th style="padding:6px; text-align:left;">Paid On</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((r, i) => {
              const due = Number(r.c.balance_due || 0);
              return `
                <tr style="background:${due > 0 ? '#fef2f2' : '#f0fdf4'}; border-bottom:1px solid #cbd5e1;">
                  <td style="padding:5px;">${i + 1}</td>
                  <td style="padding:5px; font-weight:700;">${esc(r.orderId)}</td>
                  <td style="padding:5px;">${r.invDateIso ? fmtDate(r.invDateIso) : '-'}</td>
                  <td style="padding:5px; font-weight:700;">${esc(r.c.name)}</td>
                  <td style="padding:5px;">${esc(r.c.phone)}</td>
                  <td style="padding:5px; text-align:right;">${Number(r.c.total_billed || 0).toFixed(2)}</td>
                  <td style="padding:5px; text-align:right; color:#15803d;">${Number(r.c.total_paid || 0).toFixed(2)}</td>
                  <td style="padding:5px; text-align:right; font-weight:800; color:${due > 0 ? '#b91c1c' : '#15803d'};">${due > 0 ? due.toFixed(2) : 'Settled'}</td>
                  <td style="padding:5px;">${r.paidDateIso ? fmtDate(r.paidDateIso) : '-'}</td>
                </tr>
              `;
            }).join('')}
            <tr style="background:#e2e8f0; font-weight:800; border-top:2px solid #0f172a;">
              <td colspan="5" style="padding:6px; text-align:right;">TOTAL (${list.length} Customers)</td>
              <td style="padding:6px; text-align:right;">${totBilled.toFixed(2)}</td>
              <td style="padding:6px; text-align:right; color:#15803d;">${totPaid.toFixed(2)}</td>
              <td style="padding:6px; text-align:right; color:#b91c1c;">${totDue.toFixed(2)}</td>
              <td style="padding:6px;"></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function exportKhataExcel() {
    if (state.customers.length === 0) {
      showToast('No Udhar Khata records to export.', 'warning');
      return;
    }
    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>${buildKhataReportHTML(true)}</body>
      </html>
    `;
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile('\uFEFF' + html, `Dutta_Enterprise_Udhar_Khata_${stamp}.xls`, 'application/vnd.ms-excel;charset=utf-8');
    showToast('Udhar Khata Excel (.xls) downloaded!', 'success');
  }

  function printKhataPDF() {
    if (state.customers.length === 0) {
      showToast('No Udhar Khata records to print.', 'warning');
      return;
    }
    document.getElementById('print-area').innerHTML = buildKhataReportHTML(false);
    window.print();
  }

  function exportKhataCSV() {
    const q = (document.getElementById('khata-search').value || '').trim();
    const df = (document.getElementById('khata-date-filter')?.value || '').trim();
    const list = getKhataTableRows(q, df);
    if (list.length === 0) {
      showToast('No Udhar Khata records to export.', 'warning');
      return;
    }
    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['Sl No', 'Invoice / Order No', 'Invoice Date', 'Customer', 'Mobile', 'Vehicle No', 'Billed Amount (INR)', 'Paid (INR)', 'Balance Due (INR)', 'Paid On'];
    let totBilled = 0, totPaid = 0, totDue = 0;
    const rows = list.map((r, i) => {
      const billed = Number(r.c.total_billed || 0);
      const paid = Number(r.c.total_paid || 0);
      const due = Number(r.c.balance_due || 0);
      totBilled += billed;
      totPaid += paid;
      totDue += due;
      return [
        i + 1,
        csvEsc(r.orderId),
        csvEsc(r.invDateIso ? fmtDate(r.invDateIso) : '-'),
        csvEsc(r.c.name),
        csvEsc(r.c.phone),
        csvEsc(r.c.vehicle_no || ''),
        billed.toFixed(2),
        paid.toFixed(2),
        due > 0 ? due.toFixed(2) : 'Settled',
        csvEsc(r.paidDateIso ? fmtDate(r.paidDateIso) : '-')
      ];
    });
    rows.push(['"TOTAL"', `"${list.length} Customers"`, '""', '""', '""', '""', totBilled.toFixed(2), totPaid.toFixed(2), totDue.toFixed(2), '""']);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile(csv, `Dutta_Enterprise_Udhar_Khata_${stamp}.csv`, 'text/csv;charset=utf-8');
    showToast('Udhar Khata CSV exported!', 'success');
  }

  function getCustomerMinInvoiceDate(cust) {
    const custInvoices = state.invoices.filter(
      (inv) => inv.customer_id === cust.id || (cust.phone && inv.customer_phone === cust.phone)
    );
    const pending = custInvoices.filter((inv) => inv.payment_status !== 'Paid');
    const source = pending.length ? pending : custInvoices;
    const dates = source
      .map((inv) => (inv.date_iso ? getLocalDateStr(inv.date_iso) : ''))
      .filter(Boolean)
      .sort();
    return dates[0] || '';
  }

  function openRecordPaymentModal(custId) {
    const c = state.customers.find((x) => x.id === custId);
    if (!c) return;
    const today = getLocalDateStr();
    const minInvDate = getCustomerMinInvoiceDate(c);
    if (!minInvDate) {
      showToast('Cannot record payment without an invoice for this customer.', 'error');
      return;
    }
    const defaultPayDate = today < minInvDate ? minInvDate : today;
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-slate-900">Record Udhar Payment</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 mb-3 text-xs">
        <div class="font-bold text-slate-900">${esc(c.name)} (${esc(c.phone)})</div>
        <div class="text-rose-700 font-bold mt-0.5">Balance Due: ${fmtINR(c.balance_due)}</div>
        ${minInvDate ? `<div class="text-[11px] text-slate-600 mt-0.5">Invoice Date: <b>${fmtDate(minInvDate)}</b></div>` : ''}
      </div>
      <form onsubmit="App.submitUdharPayment(event, '${esc(c.id)}')" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Amount Received (₹) *</label>
          <input id="pay-amt" type="number" step="0.01" min="1" max="${c.balance_due}" required value="${c.balance_due}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Payment Date *</label>
            <input id="pay-date" type="date" required value="${defaultPayDate}" ${minInvDate ? `min="${minInvDate}"` : ''} max="${today}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Payment Mode</label>
            <select id="pay-mode" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
            </select>
          </div>
        </div>
        <button id="btn-pay-review" type="submit" class="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm">Save Payment</button>
        <div id="pay-confirm-box" class="hidden p-3 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5">
          <div id="pay-confirm-text" class="text-xs font-bold text-amber-950"></div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="App.confirmUdharPayment('${esc(c.id)}')" class="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
              Yes, Confirm Payment
            </button>
            <button type="button" onclick="App.cancelUdharConfirm()" class="py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold text-xs">
              No, Edit
            </button>
          </div>
        </div>
      </form>
    `);
  }

  function submitUdharPayment(e, custId) {
    e.preventDefault();
    const c = state.customers.find((x) => x.id === custId);
    if (!c) return;
    const rawAmt = Number(document.getElementById('pay-amt').value) || 0;
    const amt = Math.min(Number(c.balance_due), Math.max(0, rawAmt));
    const payDate = document.getElementById('pay-date').value || getLocalDateStr();
    const mode = document.getElementById('pay-mode').value;

    if (amt <= 0) {
      showToast('Enter a valid payment amount greater than 0.', 'error');
      return;
    }
    const minInvDate = getCustomerMinInvoiceDate(c);
    if (!minInvDate) {
      showToast('Cannot record payment without an invoice.', 'error');
      return;
    }
    if (payDate > getLocalDateStr()) {
      showToast('Future payment date is not allowed.', 'error');
      return;
    }
    if (payDate < minInvDate) {
      showToast(`Paid date (${fmtDate(payDate)}) cannot be earlier than Invoice Date (${fmtDate(minInvDate)}).`, 'error');
      return;
    }

    document.getElementById('pay-confirm-text').textContent =
      `Confirm recording ${fmtINR(amt)} via ${mode} on ${fmtDate(payDate)} for ${c.name}?`;
    document.getElementById('pay-confirm-box').classList.remove('hidden');
    document.getElementById('btn-pay-review').classList.add('hidden');
  }

  function cancelUdharConfirm() {
    const box = document.getElementById('pay-confirm-box');
    const btn = document.getElementById('btn-pay-review');
    if (box) box.classList.add('hidden');
    if (btn) btn.classList.remove('hidden');
  }

  let isRecordingPayment = false;

  async function confirmUdharPayment(custId) {
    if (isRecordingPayment) return;
    const c = state.customers.find((x) => x.id === custId);
    if (!c) return;
    const amt = Math.min(Number(c.balance_due), Math.max(0, Number(document.getElementById('pay-amt').value) || 0));
    const payDate = document.getElementById('pay-date').value || getLocalDateStr();
    const mode = document.getElementById('pay-mode').value;
    if (amt <= 0) return;
    const minInvDate = getCustomerMinInvoiceDate(c);
    if (!minInvDate) {
      showToast('Cannot record payment without an invoice.', 'error');
      return;
    }
    if (payDate > getLocalDateStr()) {
      showToast('Future payment date is not allowed.', 'error');
      return;
    }
    if (payDate < minInvDate) {
      showToast(`Paid date (${fmtDate(payDate)}) cannot be earlier than Invoice Date (${fmtDate(minInvDate)}).`, 'error');
      return;
    }

    // Prevent duplicate payment entry for the same customer within 60s
    const nowMs = Date.now();
    const recentPayDup = (c.payment_history || []).find((ph) => {
      const ageMs = nowMs - new Date(ph.recorded_at || ph.date || 0).getTime();
      return ageMs >= 0 && ageMs <= 60000 && Number(ph.amount) === amt && (ph.payment_date || '') === payDate && (ph.mode || '') === mode;
    });
    if (recentPayDup) {
      showToast(`Duplicate payment blocked! Identical ${fmtINR(amt)} entry was just recorded for ${c.name}.`, 'error');
      return;
    }

    isRecordingPayment = true;
    try {
      c.total_paid = Number((Number(c.total_paid || 0) + amt).toFixed(2));
      c.balance_due = Number(Math.max(0, Number(c.balance_due || 0) - amt).toFixed(2));
      c.payment_history = [
        ...(c.payment_history || []),
        { date: new Date(payDate + 'T12:00:00+05:30').toISOString(), recorded_at: new Date().toISOString(), payment_date: payDate, amount: amt, mode }
      ];

      await DuttaSync.saveRecord('customers', c);

      // If balance is now 0, mark pending invoices for this customer as Paid
      if (c.balance_due === 0) {
        for (const inv of state.invoices) {
          if (inv.customer_id === c.id && inv.payment_status !== 'Paid') {
            inv.payment_status = 'Paid';
            inv.paid_amount = inv.net_payable;
            inv.paid_date = payDate;
            await DuttaSync.saveRecord('invoices', inv);
          }
        }
      }

      await loadAllFromIDB();
      closeModal();
      renderAll();
      showToast(`Confirmed ${fmtINR(amt)} payment on ${fmtDate(payDate)} from ${c.name}`, 'success');
    } finally {
      isRecordingPayment = false;
    }
  }

  function openEditCustomerModal(custId) {
    const c = state.customers.find((x) => x.id === custId);
    if (!c) return;
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-slate-900">Edit Customer Details</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <form onsubmit="App.submitEditCustomer(event, '${esc(c.id)}')" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Customer Name *</label>
          <input id="edit-cust-name" type="text" required value="${esc(c.name)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">10-Digit Mobile *</label>
            <input id="edit-cust-phone" type="tel" maxlength="10" required value="${esc(c.phone)}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Vehicle No</label>
            <input id="edit-cust-vehicle" type="text" value="${esc(c.vehicle_no || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm uppercase" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Email ID (Optional)</label>
            <input id="edit-cust-email" type="email" value="${esc(c.email || '')}" placeholder="name@example.com" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Buyer GSTIN (Optional)</label>
            <input id="edit-cust-gstin" type="text" maxlength="15" value="${esc(c.gstin || '')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm uppercase" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Address (Optional)</label>
          <input id="edit-cust-address" type="text" value="${esc(c.address || '')}" placeholder="Village / Town, Pin" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm">Save Changes</button>
      </form>
    `);
  }

  async function submitEditCustomer(e, custId) {
    e.preventDefault();
    return withFormLock(e.target, 'edit-cust-' + custId, async () => {
      const c = state.customers.find((x) => x.id === custId);
      if (!c) return;

      const nameCheck = validateCustomerName(document.getElementById('edit-cust-name').value);
      if (!nameCheck.valid) {
        showToast(nameCheck.msg, 'error');
        return;
      }
      const phoneCheck = validateIndianMobile(document.getElementById('edit-cust-phone').value);
      if (!phoneCheck.valid) {
        showToast(phoneCheck.msg, 'error');
        return;
      }
      const emailCheck = validateEmail(document.getElementById('edit-cust-email')?.value || '');
      if (!emailCheck.valid) {
        showToast(emailCheck.msg, 'error');
        return;
      }
      const gstinCheck = validateGSTIN(document.getElementById('edit-cust-gstin').value);
      if (!gstinCheck.valid) {
        showToast(gstinCheck.msg, 'error');
        return;
      }

      const uniqCheck = validateUniqueParty({
        type: 'Customer',
        excludeId: custId,
        name: nameCheck.value,
        phone: phoneCheck.value,
        email: emailCheck.value,
        gstin: gstinCheck.value
      });
      if (!uniqCheck.valid) {
        showToast(uniqCheck.msg, 'error');
        return;
      }

      if (!c.party_id) {
        c.party_id = getNextPartyId('CUST', state.customers.map((x) => x.party_id).filter(Boolean));
      }
      c.name = nameCheck.value;
      c.phone = phoneCheck.value;
      c.email = emailCheck.value;
      c.address = (document.getElementById('edit-cust-address')?.value || '').trim();
      c.vehicle_no = document.getElementById('edit-cust-vehicle').value.trim().toUpperCase();
      c.gstin = gstinCheck.value;

      await DuttaSync.saveRecord('customers', c);
      await loadAllFromIDB();
      closeModal();
      renderAll();
      showToast(`Updated ${c.name}!`, 'success');
    });
  }

  function buildCustomerStatementHTML(custId) {
    const c = state.customers.find((x) => x.id === custId);
    if (!c) return '';
    const custInvoices = state.invoices
      .filter((inv) => inv.customer_id === c.id || (c.phone && inv.customer_phone === c.phone))
      .sort((a, b) => new Date(b.date_iso) - new Date(a.date_iso));
    const payments = [...(c.payment_history || [])].sort((a, b) => new Date(b.date) - new Date(a.date));
    const nowStr = fmtDateTimeIST();

    return `
      <div style="font-family:Arial,Helvetica,sans-serif; color:#0f172a; border:1.5px solid #0f172a; padding:12px;">
        <div style="display:flex; justify-content:space-between; border-bottom:1.5px solid #0f172a; padding-bottom:8px; margin-bottom:8px;">
          <div>
            <div style="font-size:15px; font-weight:800;">${esc(state.shop.shop_name)}</div>
            <div style="font-size:11px;">${esc(state.shop.address)}</div>
            <div style="font-size:11px;">Ph: ${esc(state.shop.phone)} | GSTIN: ${esc(state.shop.gstin)}</div>
          </div>
          <div style="text-align:right; font-size:11px;">
            <div style="font-weight:800; font-size:13px;">UDHAR STATEMENT</div>
            <div><b>Generated:</b> ${esc(nowStr)}</div>
            <div><b>DB ID:</b> ${esc(c.id)}</div>
          </div>
        </div>

        <div style="background:#f8fafc; padding:8px; border:1px solid #cbd5e1; margin-bottom:8px; font-size:11px; display:flex; justify-content:space-between;">
          <div>
            <div><b>Customer:</b> ${esc(c.name)}</div>
            <div><b>Mobile:</b> ${esc(c.phone)} ${c.vehicle_no ? '| <b>Vehicle:</b> ' + esc(c.vehicle_no) : ''}</div>
          </div>
          <div style="text-align:right;">
            <div><b>Total Billed:</b> ${fmtINR(c.total_billed)}</div>
            <div><b>Total Paid:</b> <span style="color:#15803d;">${fmtINR(c.total_paid)}</span></div>
            <div style="font-size:12px; font-weight:800; color:${c.balance_due > 0 ? '#b91c1c' : '#15803d'};">Balance Due: ${fmtINR(c.balance_due)}</div>
          </div>
        </div>

        <div style="font-weight:700; font-size:11px; margin-bottom:4px;">Invoices (${custInvoices.length})</div>
        <table style="width:100%; border-collapse:collapse; font-size:10px; margin-bottom:8px;">
          <thead>
            <tr style="background:#0f172a; color:#fff;">
              <th style="padding:4px; text-align:left;">Order / Bill No</th>
              <th style="padding:4px; text-align:left;">Date</th>
              <th style="padding:4px; text-align:left;">Mode</th>
              <th style="padding:4px; text-align:left;">Status</th>
              <th style="padding:4px; text-align:right;">Amount ₹</th>
            </tr>
          </thead>
          <tbody>
            ${custInvoices.length ? custInvoices.map((inv) => `
              <tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:4px; font-weight:700;">${esc(inv.invoice_no)}</td>
                <td style="padding:4px;">${fmtDate(inv.date_iso)}</td>
                <td style="padding:4px;">${esc(inv.payment_mode)}</td>
                <td style="padding:4px;">${esc(inv.payment_status)}</td>
                <td style="padding:4px; text-align:right;">${Number(inv.net_payable || 0).toFixed(2)}</td>
              </tr>
            `).join('') : '<tr><td colspan="5" style="padding:6px; text-align:center; color:#64748b;">No invoices</td></tr>'}
          </tbody>
        </table>

        <div style="font-weight:700; font-size:11px; margin-bottom:4px;">Payments Received (${payments.length})</div>
        <table style="width:100%; border-collapse:collapse; font-size:10px;">
          <thead>
            <tr style="background:#e2e8f0; color:#0f172a;">
              <th style="padding:4px; text-align:left;">#</th>
              <th style="padding:4px; text-align:left;">Payment Date</th>
              <th style="padding:4px; text-align:left;">Mode</th>
              <th style="padding:4px; text-align:right;">Paid ₹</th>
            </tr>
          </thead>
          <tbody>
            ${payments.length ? payments.map((p, i) => `
              <tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:4px;">${i + 1}</td>
                <td style="padding:4px;">${fmtDate(p.payment_date || p.date)}</td>
                <td style="padding:4px;">${esc(p.mode || 'Cash')}</td>
                <td style="padding:4px; text-align:right; color:#15803d; font-weight:700;">${Number(p.amount || 0).toFixed(2)}</td>
              </tr>
            `).join('') : '<tr><td colspan="4" style="padding:6px; text-align:center; color:#64748b;">No payments recorded yet</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }

  function printCustomerLedger(custId) {
    const html = buildCustomerStatementHTML(custId);
    if (!html) return;
    document.getElementById('print-area').innerHTML = html;
    window.print();
  }

  function openCustomerPdfModal(custId) {
    const c = state.customers.find((x) => x.id === custId);
    if (!c) return;
    const html = buildCustomerStatementHTML(custId);
    document.getElementById('print-area').innerHTML = html;
    openModal(`
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 class="text-base font-bold text-slate-900">PDF Statement — ${esc(c.name)}</h2>
        <div class="flex items-center gap-2">
          <button type="button" onclick="window.print()" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 text-xs font-bold">
            Save as PDF / Print
          </button>
          <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
        </div>
      </div>
      <div class="overflow-x-auto max-h-[65vh]">${html}</div>
    `);
  }

  function deleteKhataCustomer(custId) {
    const c = state.customers.find((x) => x.id === custId);
    if (!c) return;
    openModal(`
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-bold text-rose-700">Delete Customer Record?</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <p class="text-xs sm:text-sm text-slate-700 mb-4">
        Are you sure you want to delete <b>${esc(c.name)}</b> (${esc(c.phone)}) from Customer Udhar Khata?
        ${c.balance_due > 0 ? `<br/><span class="text-rose-600 font-bold">Pending balance: ${fmtINR(c.balance_due)}</span>` : ''}
      </p>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" onclick="App.confirmDeleteKhataCustomer('${esc(c.id)}')" class="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs">
          Yes, Delete
        </button>
        <button type="button" onclick="App.closeModal()" class="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs">
          No, Cancel
        </button>
      </div>
    `);
  }

  async function confirmDeleteKhataCustomer(custId) {
    await DuttaSync.deleteRecord('customers', custId);
    await loadAllFromIDB();
    closeModal();
    renderAll();
    showToast('Customer record deleted.', 'info');
  }

  function sendUdharWhatsApp(custId) {
    const c = state.customers.find((x) => x.id === custId);
    if (!c) return;
    const msg = `Namaste ${c.name},\nThis is a gentle payment reminder from *${state.shop.shop_name}* (${state.shop.phone}).\nYour pending Udhar balance is *${fmtINR(c.balance_due)}*.\nPlease settle at your convenience. Thank you!`;
    window.open(`https://wa.me/91${c.phone}?text=${encodeURIComponent(msg)}`, '_blank');
  }

  // =========================================================================
  // SCREEN 5: INVOICES REGISTER + A5/A4 PRINT + GST CSV
  // =========================================================================
  function getFilteredInvoices() {
    const q = (document.getElementById('invoice-search').value || '').trim().toLowerCase();
    const st = document.getElementById('invoice-status-filter').value;
    const df = (document.getElementById('invoice-date-filter')?.value || '').trim();

    const list = state.invoices.filter((inv) => {
      if (st !== 'ALL' && inv.payment_status !== st) return false;
      if (df) {
        const invLocalDate = inv.date_iso ? getLocalDateStr(inv.date_iso) : '';
        if (invLocalDate !== df) return false;
      }
      if (!q) return true;
      return `${inv.invoice_no} ${inv.id} ${inv.customer_name} ${inv.customer_phone} ${inv.vehicle_no}`.toLowerCase().includes(q);
    });

    const dir = state.invoiceSortDir === 'asc' ? 1 : -1;
    list.sort((a, b) => {
      switch (state.invoiceSortBy) {
        case 'invoice_no':
          return dir * String(a.invoice_no || '').localeCompare(String(b.invoice_no || ''));
        case 'name':
          return dir * String(a.customer_name || '').localeCompare(String(b.customer_name || ''));
        case 'amount':
          return dir * (Number(a.net_payable || 0) - Number(b.net_payable || 0));
        case 'status':
          return dir * String(a.payment_status || '').localeCompare(String(b.payment_status || ''));
        case 'paid_date': {
          const pa = a.payment_status === 'Paid' ? new Date(a.paid_date || a.date_iso || 0).getTime() : 0;
          const pb = b.payment_status === 'Paid' ? new Date(b.paid_date || b.date_iso || 0).getTime() : 0;
          return dir * (pa - pb);
        }
        case 'date':
        default:
          return dir * (new Date(a.date_iso || 0) - new Date(b.date_iso || 0));
      }
    });
    return list;
  }

  function toggleInvoiceSort(col) {
    if (state.invoiceSortBy === col) {
      state.invoiceSortDir = state.invoiceSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      state.invoiceSortBy = col;
      state.invoiceSortDir = col === 'name' || col === 'invoice_no' ? 'asc' : 'desc';
    }
    state.invoicePage = 1;
    renderInvoices();
  }

  function clearInvoiceDate() {
    const el = document.getElementById('invoice-date-filter');
    if (el) el.value = '';
    state.invoicePage = 1;
    renderInvoices();
  }

  function setInvoicePage(page) {
    state.invoicePage = Math.max(1, Number(page) || 1);
    renderInvoices();
  }

  function setInvoicePageSize(size) {
    state.invoicePageSize = Math.max(1, Number(size) || 10);
    state.invoicePage = 1;
    renderInvoices();
  }

  function renderInvoices() {
    const list = getFilteredInvoices();
    const pagBox = document.getElementById('invoice-pagination');

    if (list.length === 0) {
      document.getElementById('invoices-list').innerHTML =
        '<div class="text-center py-8 text-slate-400 text-sm">No invoices found.</div>';
      if (pagBox) pagBox.innerHTML = '';
      return;
    }

    const totalPages = Math.max(1, Math.ceil(list.length / state.invoicePageSize));
    if (state.invoicePage > totalPages) state.invoicePage = totalPages;
    const startIdx = (state.invoicePage - 1) * state.invoicePageSize;
    const pageItems = list.slice(startIdx, startIdx + state.invoicePageSize);

    let totTaxable = 0, totGst = 0, totNet = 0;
    list.forEach((inv) => {
      totTaxable += Number(inv.taxable_total || 0);
      totGst += Number(inv.cgst_total || 0) + Number(inv.sgst_total || 0) + Number(inv.igst_total || 0);
      totNet += Number(inv.net_payable || 0);
    });

    const rowsHtml = pageItems.map((inv, idx) => {
      const slNo = startIdx + idx + 1;
      const isPaid = inv.payment_status === 'Paid';
      const gstTotal = Number(inv.cgst_total || 0) + Number(inv.sgst_total || 0) + Number(inv.igst_total || 0);
      const paidOnDisplay = isPaid ? fmtDate(inv.paid_date || inv.date_iso) : '-';
      return `
        <tr class="${!isPaid ? 'bg-rose-50/40' : 'bg-white'}">
          <td class="font-semibold text-slate-500">${slNo}</td>
          <td>
            <span class="font-semibold text-slate-900">${esc(inv.invoice_no)}</span>
            <span class="text-[10px] text-slate-400 ml-1">${(inv.items || []).length} item(s)</span>
            <span class="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${getPaymentModeBadgeClass(inv.payment_mode)}">${esc(inv.payment_mode)}</span>
          </td>
          <td class="text-slate-600">${fmtDate(inv.date_iso)}</td>
          <td>
            <span class="font-semibold text-slate-900">${esc(inv.customer_name)}</span>
            ${inv.customer_phone ? `<a href="tel:${esc(inv.customer_phone)}" title="Call ${esc(inv.customer_phone)}" class="inline-flex items-center gap-1 ml-1.5 px-1.5 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-semibold"><i data-lucide="phone" class="w-3 h-3"></i>${esc(inv.customer_phone)}</a>` : '<span class="text-[11px] text-slate-400 ml-1">-</span>'}
          </td>
          <td class="text-right font-semibold text-slate-900">${fmtINR(inv.net_payable)} <span class="text-[10px] text-slate-400 font-normal">(GST ${fmtINR(gstTotal)})</span></td>
          <td class="text-center">
            <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
              ${esc(inv.payment_status)}
            </span>
          </td>
          <td class="text-slate-600">${paidOnDisplay}</td>
          <td class="text-right">
            <div class="inline-flex items-center justify-end gap-1">
              ${!isPaid ? `
                <button onclick="App.markInvoicePaid('${esc(inv.id)}')" title="Mark Paid" aria-label="Mark Paid" class="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white">
                  <i data-lucide="check-circle" class="w-3.5 h-3.5"></i>
                </button>
              ` : ''}
              <button onclick="App.openEditInvoiceModal('${esc(inv.id)}')" title="Edit Invoice / SKU / Qty" aria-label="Edit Invoice" class="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="App.openInvoiceModal('${esc(inv.id)}')" title="Open / Print / PDF" aria-label="Open Print PDF" class="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white">
                <i data-lucide="printer" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="App.shareInvoiceWhatsApp('${esc(inv.id)}')" title="Share on WhatsApp" aria-label="WhatsApp" class="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200">
                <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
              </button>
              <button onclick="App.copyInvoiceText('${esc(inv.id)}')" title="Copy Bill Text" aria-label="Copy Text" class="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300">
                <i data-lucide="copy" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('invoices-list').innerHTML = `
      <table class="dt-table text-left">
        <thead>
          <tr>
            <th>Sl No</th>
            <th class="sortable" onclick="App.toggleInvoiceSort('invoice_no')">Invoice / Order No ${sortArrow(state.invoiceSortBy, 'invoice_no', state.invoiceSortDir)}</th>
            <th class="sortable" onclick="App.toggleInvoiceSort('date')">Invoice Date ${sortArrow(state.invoiceSortBy, 'date', state.invoiceSortDir)}</th>
            <th class="sortable" onclick="App.toggleInvoiceSort('name')">Customer ${sortArrow(state.invoiceSortBy, 'name', state.invoiceSortDir)}</th>
            <th class="sortable text-right" onclick="App.toggleInvoiceSort('amount')">Billed Amount ${sortArrow(state.invoiceSortBy, 'amount', state.invoiceSortDir)}</th>
            <th class="sortable text-center" onclick="App.toggleInvoiceSort('status')">Status ${sortArrow(state.invoiceSortBy, 'status', state.invoiceSortDir)}</th>
            <th class="sortable" onclick="App.toggleInvoiceSort('paid_date')">Paid On ${sortArrow(state.invoiceSortBy, 'paid_date', state.invoiceSortDir)}</th>
            <th class="text-right">Action</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot class="bg-slate-50 font-bold text-xs text-slate-800 border-t border-slate-300">
          <tr>
            <td colspan="4" class="text-right">TOTAL (${list.length} Bills • Taxable: ${fmtINR(totTaxable)} • GST: ${fmtINR(totGst)})</td>
            <td class="text-right">${fmtINR(totNet)}</td>
            <td colspan="3"></td>
          </tr>
        </tfoot>
      </table>
    `;

    if (pagBox) {
      const endIdx = Math.min(list.length, startIdx + state.invoicePageSize);
      pagBox.innerHTML = `
        <div class="flex items-center gap-2">
          <span>Showing <b>${startIdx + 1}–${endIdx}</b> of <b>${list.length}</b></span>
          <select onchange="App.setInvoicePageSize(this.value)" class="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold">
            <option value="25" ${state.invoicePageSize === 25 ? 'selected' : ''}>25 / page</option>
            <option value="50" ${state.invoicePageSize === 50 ? 'selected' : ''}>50 / page</option>
            <option value="100" ${state.invoicePageSize === 100 ? 'selected' : ''}>100 / page</option>
          </select>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="App.setInvoicePage(${state.invoicePage - 1})" ${state.invoicePage <= 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold disabled:opacity-40">
            ← Prev
          </button>
          <span class="px-2 font-semibold">Page ${state.invoicePage} / ${totalPages}</span>
          <button type="button" onclick="App.setInvoicePage(${state.invoicePage + 1})" ${state.invoicePage >= totalPages ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold disabled:opacity-40">
            Next →
          </button>
        </div>
      `;
    }
    if (window.lucide) lucide.createIcons();
  }

  function deleteInvoicePrompt(invId) {
    const inv = state.invoices.find((i) => i.id === invId);
    if (!inv) return;
    openModal(`
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-bold text-rose-700">Delete Invoice?</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <p class="text-xs sm:text-sm text-slate-700 mb-4">
        Are you sure you want to delete invoice <b>${esc(inv.invoice_no)}</b> for <b>${esc(inv.customer_name)}</b> (${fmtINR(inv.net_payable)})?
      </p>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" onclick="App.confirmDeleteInvoice('${esc(inv.id)}')" class="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs">
          Yes, Delete
        </button>
        <button type="button" onclick="App.closeModal()" class="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs">
          No, Cancel
        </button>
      </div>
    `);
  }

  async function confirmDeleteInvoice(invId) {
    await DuttaSync.deleteRecord('invoices', invId);
    await loadAllFromIDB();
    closeModal();
    renderAll();
    showToast('Invoice deleted.', 'info');
  }

  function buildInvoicesRegisterHTML(forExcel = false) {
    const list = getFilteredInvoices();
    const nowStr = fmtDateTimeIST();
    let totNet = 0;
    list.forEach((inv) => { totNet += Number(inv.net_payable || 0); });

    return `
      <div style="font-family:Arial,Helvetica,sans-serif; color:#0f172a;">
        <div style="display:flex; justify-content:space-between; border-bottom:2px solid #0f172a; padding-bottom:8px; margin-bottom:10px;">
          <div>
            <div style="font-size:16px; font-weight:800;">${esc(state.shop.shop_name)} — INVOICES REGISTER</div>
            <div style="font-size:11px; color:#475569;">GSTIN: ${esc(state.shop.gstin)} | Ph: ${esc(state.shop.phone)}</div>
          </div>
          <div style="text-align:right; font-size:11px;">
            <div><b>Generated:</b> ${esc(nowStr)}</div>
            <div><b>Total Bills:</b> ${list.length} | <b>Total:</b> ${fmtINR(totNet)}</div>
          </div>
        </div>
        <table border="${forExcel ? '1' : '0'}" style="width:100%; border-collapse:collapse; font-size:11px;">
          <thead>
            <tr style="background:#f8fafc; color:#334155; border-bottom:1.5px solid #94a3b8;">
              <th style="padding:6px; text-align:left;">Sl No</th>
              <th style="padding:6px; text-align:left;">Invoice / Order No</th>
              <th style="padding:6px; text-align:left;">Invoice Date</th>
              <th style="padding:6px; text-align:left;">Customer</th>
              <th style="padding:6px; text-align:left;">Payment Mode</th>
              <th style="padding:6px; text-align:right;">Billed Amount ₹</th>
              <th style="padding:6px; text-align:right;">GST ₹</th>
              <th style="padding:6px; text-align:center;">Status</th>
              <th style="padding:6px; text-align:left;">Paid On</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((inv, i) => {
              const isPaid = inv.payment_status === 'Paid';
              const gstTotal = Number(inv.cgst_total || 0) + Number(inv.sgst_total || 0) + Number(inv.igst_total || 0);
              const paidOnDisplay = isPaid ? fmtDate(inv.paid_date || inv.date_iso) : '-';
              return `
                <tr style="background:${isPaid ? '#f0fdf4' : '#fef2f2'}; border-bottom:1px solid #cbd5e1;">
                  <td style="padding:5px;">${i + 1}</td>
                  <td style="padding:5px; font-weight:700;">${esc(inv.invoice_no)}</td>
                  <td style="padding:5px;">${fmtDate(inv.date_iso)}</td>
                  <td style="padding:5px;">${esc(inv.customer_name)} ${inv.customer_phone ? '(' + esc(inv.customer_phone) + ')' : ''}</td>
                  <td style="padding:5px;">${esc(inv.payment_mode)}</td>
                  <td style="padding:5px; text-align:right; font-weight:700;">${Number(inv.net_payable || 0).toFixed(2)}</td>
                  <td style="padding:5px; text-align:right;">${gstTotal.toFixed(2)}</td>
                  <td style="padding:5px; text-align:center; font-weight:700;">${esc(inv.payment_status)}</td>
                  <td style="padding:5px;">${paidOnDisplay}</td>
                </tr>
              `;
            }).join('')}
            <tr style="background:#e2e8f0; font-weight:800; border-top:2px solid #0f172a;">
              <td colspan="5" style="padding:6px; text-align:right;">TOTAL (${list.length} Bills)</td>
              <td style="padding:6px; text-align:right;">${totNet.toFixed(2)}</td>
              <td colspan="3" style="padding:6px;"></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function exportInvoicesExcel() {
    const list = getFilteredInvoices();
    if (list.length === 0) {
      showToast('No invoices to export.', 'warning');
      return;
    }
    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>${buildInvoicesRegisterHTML(true)}</body>
      </html>
    `;
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile('\uFEFF' + html, `Dutta_Enterprise_Invoices_${stamp}.xls`, 'application/vnd.ms-excel;charset=utf-8');
    showToast('Invoices Register Excel (.xls) downloaded!', 'success');
  }

  function printInvoicesPDF() {
    const list = getFilteredInvoices();
    if (list.length === 0) {
      showToast('No invoices to print.', 'warning');
      return;
    }
    document.getElementById('print-area').innerHTML = buildInvoicesRegisterHTML(false);
    window.print();
  }

  function markInvoicePaid(invId) {
    const inv = state.invoices.find((i) => i.id === invId);
    if (!inv) return;
    const unpaid = Math.max(0, Number(inv.net_payable) - Number(inv.paid_amount || 0));
    const today = getLocalDateStr();
    const invDate = inv.date_iso ? getLocalDateStr(inv.date_iso) : '';
    const defaultPayDate = invDate && today < invDate ? invDate : today;
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-slate-900">Mark Invoice Paid</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 mb-3 text-xs">
        <div class="font-bold text-slate-900">${esc(inv.invoice_no)} — ${esc(inv.customer_name)}</div>
        <div class="text-rose-700 font-bold mt-0.5">Pending Amount: ${fmtINR(unpaid)}</div>
        ${invDate ? `<div class="text-[11px] text-slate-600 mt-0.5">Invoice Date: <b>${fmtDate(invDate)}</b></div>` : ''}
      </div>
      <form onsubmit="App.submitMarkInvoicePaid(event, '${esc(inv.id)}')" class="space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Payment Date *</label>
            <input id="inv-pay-date" type="date" required value="${defaultPayDate}" ${invDate ? `min="${invDate}"` : ''} max="${today}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Payment Mode</label>
            <select id="inv-pay-mode" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
            </select>
          </div>
        </div>
        <button id="btn-inv-pay-review" type="submit" class="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm">Mark Paid</button>
        <div id="inv-pay-confirm-box" class="hidden p-3 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5">
          <div id="inv-pay-confirm-text" class="text-xs font-bold text-amber-950"></div>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="App.confirmMarkInvoicePaid('${esc(inv.id)}')" class="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
              Yes, Confirm Paid
            </button>
            <button type="button" onclick="App.cancelMarkInvoiceConfirm()" class="py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold text-xs">
              No, Edit
            </button>
          </div>
        </div>
      </form>
    `);
  }

  function submitMarkInvoicePaid(e, invId) {
    e.preventDefault();
    const inv = state.invoices.find((i) => i.id === invId);
    if (!inv) return;
    const unpaid = Math.max(0, Number(inv.net_payable) - Number(inv.paid_amount || 0));
    const payDate = document.getElementById('inv-pay-date').value || getLocalDateStr();
    const mode = document.getElementById('inv-pay-mode').value;
    const invDate = inv.date_iso ? getLocalDateStr(inv.date_iso) : '';
    if (payDate > getLocalDateStr()) {
      showToast('Future payment date is not allowed.', 'error');
      return;
    }
    if (invDate && payDate < invDate) {
      showToast(`Paid date (${fmtDate(payDate)}) cannot be earlier than Invoice Date (${fmtDate(invDate)}).`, 'error');
      return;
    }

    document.getElementById('inv-pay-confirm-text').textContent =
      `Confirm marking ${inv.invoice_no} (${fmtINR(unpaid)}) as Paid via ${mode} on ${fmtDate(payDate)}?`;
    document.getElementById('inv-pay-confirm-box').classList.remove('hidden');
    document.getElementById('btn-inv-pay-review').classList.add('hidden');
  }

  function cancelMarkInvoiceConfirm() {
    const box = document.getElementById('inv-pay-confirm-box');
    const btn = document.getElementById('btn-inv-pay-review');
    if (box) box.classList.add('hidden');
    if (btn) btn.classList.remove('hidden');
  }

  async function confirmMarkInvoicePaid(invId) {
    return withActionLock('mark-inv-paid-' + invId, async () => {
      const inv = state.invoices.find((i) => i.id === invId);
      if (!inv || inv.payment_status === 'Paid') return;
      const unpaid = Math.max(0, Number(inv.net_payable) - Number(inv.paid_amount || 0));
      const payDate = document.getElementById('inv-pay-date').value || getLocalDateStr();
      const mode = document.getElementById('inv-pay-mode').value;
      const invDate = inv.date_iso ? getLocalDateStr(inv.date_iso) : '';
      if (payDate > getLocalDateStr()) {
      showToast('Future payment date is not allowed.', 'error');
      return;
    }
    if (invDate && payDate < invDate) {
        showToast(`Paid date (${fmtDate(payDate)}) cannot be earlier than Invoice Date (${fmtDate(invDate)}).`, 'error');
        return;
      }

      inv.payment_status = 'Paid';
      inv.paid_amount = inv.net_payable;
      inv.payment_mode = mode;
      inv.paid_date = payDate;
      await DuttaSync.saveRecord('invoices', inv);

      if (inv.customer_id && unpaid > 0) {
        const cust = state.customers.find((c) => c.id === inv.customer_id);
        if (cust) {
          cust.total_paid = Number((Number(cust.total_paid || 0) + unpaid).toFixed(2));
          cust.balance_due = Number(Math.max(0, Number(cust.balance_due || 0) - unpaid).toFixed(2));
          cust.payment_history = [
            ...(cust.payment_history || []),
            { date: new Date(payDate + 'T12:00:00').toISOString(), recorded_at: new Date().toISOString(), payment_date: payDate, amount: unpaid, mode, invoice_no: inv.invoice_no }
          ];
          await DuttaSync.saveRecord('customers', cust);
        }
      }
      await loadAllFromIDB();
      closeModal();
      renderAll();
      showToast(`${inv.invoice_no} marked as Paid on ${fmtDate(payDate)}!`, 'success');
    });
  }

  let editInvState = null;

  function openEditInvoiceModal(invId) {
    const inv = state.invoices.find((i) => i.id === invId);
    if (!inv) return;

    editInvState = {
      invId: inv.id,
      items: (inv.items || []).map((it) => ({ ...it }))
    };

    const invDate = inv.date_iso ? getLocalDateStr(inv.date_iso) : getLocalDateStr();

    openModal(`
      <div class="flex items-center justify-between mb-3">
        <div>
          <h2 class="text-base sm:text-lg font-bold text-slate-900">Edit Invoice ${esc(inv.invoice_no)}</h2>
          <p class="text-[11px] text-slate-500">Update SKU, quantity, rate, customer, or payment details</p>
        </div>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <form onsubmit="App.submitEditInvoice(event, '${esc(inv.id)}')" class="space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Invoice Date *</label>
            <input id="einv-date" type="date" required value="${invDate}" max="${getLocalDateStr()}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Payment Mode</label>
            <select id="einv-pay-mode" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold">
              <option value="Cash" ${inv.payment_mode === 'Cash' ? 'selected' : ''}>Cash</option>
              <option value="UPI" ${inv.payment_mode === 'UPI' ? 'selected' : ''}>UPI</option>
              <option value="Card" ${inv.payment_mode === 'Card' ? 'selected' : ''}>Card</option>
              <option value="Credit / Udhar" ${inv.payment_mode === 'Credit / Udhar' ? 'selected' : ''}>Credit / Udhar</option>
            </select>
          </div>
        </div>

        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="font-bold text-slate-800">Customer:</span> ${esc(inv.customer_name || 'Walk-in Customer')}
            ${inv.customer_phone ? `<span class="text-slate-500 ml-1">(${esc(inv.customer_phone)})</span>` : ''}
            ${inv.vehicle_no ? `<span class="text-slate-500 ml-1">• ${esc(inv.vehicle_no)}</span>` : ''}
            ${inv.buyer_gstin ? `<span class="text-slate-500 ml-1">• GSTIN: ${esc(inv.buyer_gstin)}</span>` : ''}
          </div>
          <span class="text-[10px] font-semibold text-slate-400">Customer locked</span>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Pricing Mode</label>
            <select id="einv-pricing" onchange="App.recalcEditInvoiceSummary()" class="w-full px-2 py-1.5 rounded-xl border border-slate-300 text-xs">
              <option value="inclusive" ${inv.pricing_mode !== 'exclusive' ? 'selected' : ''}>MRP Inclusive</option>
              <option value="exclusive" ${inv.pricing_mode === 'exclusive' ? 'selected' : ''}>Base + GST</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-600 mb-1">Tax Split</label>
            <select id="einv-tax-type" onchange="App.recalcEditInvoiceSummary()" class="w-full px-2 py-1.5 rounded-xl border border-slate-300 text-xs">
              <option value="CGST_SGST" ${inv.tax_type !== 'IGST' ? 'selected' : ''}>CGST + SGST</option>
              <option value="IGST" ${inv.tax_type === 'IGST' ? 'selected' : ''}>IGST</option>
            </select>
          </div>
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-800">Invoice Items (SKU &amp; Qty)</span>
            <button type="button" onclick="App.addEditInvItem()" class="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold">
              + Add Item
            </button>
          </div>
          <div id="einv-items-list" class="space-y-2 max-h-56 overflow-y-auto pr-1"></div>
        </div>

        <div class="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-purple-50 border border-purple-200">
          <div>
            <label class="block text-[10px] font-bold text-purple-800 mb-0.5">Old Battery Exchange Qty</label>
            <input id="einv-ex-qty" type="number" step="1" min="0" value="${inv.old_battery_exchange_count || 0}" oninput="App.recalcEditInvoiceSummary()" class="w-full px-2.5 py-1.5 rounded-lg border border-purple-300 text-xs bg-white" />
          </div>
          <div>
            <label class="block text-[10px] font-bold text-purple-800 mb-0.5">Exchange Deduction (₹)</label>
            <input id="einv-ex-amt" type="number" step="0.01" min="0" value="${inv.old_battery_deduction || 0}" oninput="App.recalcEditInvoiceSummary()" class="w-full px-2.5 py-1.5 rounded-lg border border-purple-300 text-xs bg-white" />
          </div>
        </div>

        <div id="einv-summary-box" class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2"></div>

        <button type="submit" class="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm">
          Save Updated Invoice &amp; Sync Stock
        </button>
      </form>
    `);

    renderEditInvoiceItems();
    recalcEditInvoiceSummary();
  }

  function renderEditInvoiceItems() {
    const box = document.getElementById('einv-items-list');
    if (!box || !editInvState) return;
    const prodOptions = state.products.map((p) => ({
      id: p.id,
      label: `${p.brand} ${p.model_name} (${p.size_spec || '-'}) — ₹${p.mrp} [Stk:${p.stock}]`
    }));

    box.innerHTML = editInvState.items.map((it, idx) => `
      <div class="p-2.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
        <div class="flex items-center gap-2">
          <select onchange="App.onEditInvSkuChange(${idx}, this.value)" class="flex-1 min-w-0 px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold">
            ${prodOptions.map((po) => `<option value="${esc(po.id)}" ${po.id === it.product_id ? 'selected' : ''}>${esc(po.label)}</option>`).join('')}
          </select>
          ${editInvState.items.length > 1 ? `
            <button type="button" onclick="App.removeEditInvItem(${idx})" class="text-rose-600 hover:text-rose-800 text-xs font-bold px-1.5">&times;</button>
          ` : ''}
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="block text-[10px] text-slate-500 font-semibold">Qty *</label>
            <input type="number" step="1" min="1" value="${it.qty}" onchange="App.updateEditInvItem(${idx}, 'qty', this.value)" class="w-full px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold" />
          </div>
          <div>
            <label class="block text-[10px] text-slate-500 font-semibold">Rate (₹)</label>
            <input type="number" step="0.01" min="0" value="${it.rate}" onchange="App.updateEditInvItem(${idx}, 'rate', this.value)" class="w-full px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold" />
          </div>
          <div>
            <label class="block text-[10px] text-slate-500 font-semibold">GST %</label>
            <input type="number" min="0" max="28" value="${it.gst_rate}" onchange="App.updateEditInvItem(${idx}, 'gst_rate', this.value)" class="w-full px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs" />
          </div>
        </div>
        ${it.is_battery ? `
          <div class="grid grid-cols-2 gap-2">
            <input type="text" placeholder="Battery Serial No *" value="${esc(it.serial_no || '')}" oninput="App.updateEditInvItem(${idx}, 'serial_no', this.value)" class="px-2 py-1 rounded-lg border border-blue-200 bg-white text-xs uppercase" />
            <input type="number" step="1" min="0" placeholder="Warranty (m)" value="${it.warranty_months || 48}" onchange="App.updateEditInvItem(${idx}, 'warranty_months', this.value)" class="px-2 py-1 rounded-lg border border-blue-200 bg-white text-xs" />
          </div>
        ` : ''}
      </div>
    `).join('');
  }

  function onEditInvSkuChange(idx, productId) {
    if (!editInvState || !editInvState.items[idx]) return;
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;
    const isBattery = prod.category === 'Two-Wheeler Battery';
    editInvState.items[idx] = {
      ...editInvState.items[idx],
      product_id: prod.id,
      category: prod.category,
      name: `${prod.brand} ${prod.model_name}`,
      size_spec: prod.size_spec,
      hsn: prod.hsn,
      gst_rate: Number(prod.gst_rate),
      rate: Number(prod.mrp),
      is_battery: isBattery,
      warranty_months: isBattery ? (prod.warranty_months || 48) : 0
    };
    renderEditInvoiceItems();
    recalcEditInvoiceSummary();
  }

  function updateEditInvItem(idx, field, val) {
    if (!editInvState || !editInvState.items[idx]) return;
    const it = editInvState.items[idx];
    if (field === 'qty') {
      it.qty = Math.max(1, parseInt(val, 10) || 1);
    } else if (field === 'rate') {
      it.rate = Math.max(0, Number(val) || 0);
    } else if (field === 'gst_rate') {
      it.gst_rate = Math.max(0, Number(val) || 0);
    } else if (field === 'serial_no') {
      it.serial_no = String(val || '').trim().toUpperCase();
    } else if (field === 'warranty_months') {
      it.warranty_months = Math.max(0, parseInt(val, 10) || 0);
    }
    recalcEditInvoiceSummary();
  }

  function addEditInvItem() {
    if (!editInvState || state.products.length === 0) return;
    const prod = state.products[0];
    const isBattery = prod.category === 'Two-Wheeler Battery';
    editInvState.items.push({
      product_id: prod.id,
      category: prod.category,
      name: `${prod.brand} ${prod.model_name}`,
      size_spec: prod.size_spec,
      hsn: prod.hsn,
      gst_rate: Number(prod.gst_rate),
      rate: Number(prod.mrp),
      qty: 1,
      is_battery: isBattery,
      serial_no: '',
      warranty_months: isBattery ? (prod.warranty_months || 48) : 0
    });
    renderEditInvoiceItems();
    recalcEditInvoiceSummary();
  }

  function removeEditInvItem(idx) {
    if (!editInvState || editInvState.items.length <= 1) return;
    editInvState.items.splice(idx, 1);
    renderEditInvoiceItems();
    recalcEditInvoiceSummary();
  }

  function computeEditInvoiceTotals() {
    const pricingMode = document.getElementById('einv-pricing').value;
    const taxType = document.getElementById('einv-tax-type').value;
    const exQty = Math.max(0, parseInt(document.getElementById('einv-ex-qty').value, 10) || 0);
    const exAmt = Math.max(0, Number(document.getElementById('einv-ex-amt').value) || 0);

    let taxableTotal = 0, cgstTotal = 0, sgstTotal = 0, igstTotal = 0;
    const computedItems = editInvState.items.map((item) => {
      const rate = Number(item.rate);
      const qty = Number(item.qty);
      const gstPct = Number(item.gst_rate);
      let lineTaxable = 0, lineTax = 0, lineTotal = 0;

      if (pricingMode === 'inclusive') {
        lineTotal = rate * qty;
        lineTaxable = lineTotal / (1 + gstPct / 100);
        lineTax = lineTotal - lineTaxable;
      } else {
        lineTaxable = rate * qty;
        lineTax = lineTaxable * (gstPct / 100);
        lineTotal = lineTaxable + lineTax;
      }

      let cgst = 0, sgst = 0, igst = 0;
      if (taxType === 'IGST') {
        igst = lineTax;
      } else {
        cgst = lineTax / 2;
        sgst = lineTax / 2;
      }
      taxableTotal += lineTaxable;
      cgstTotal += cgst;
      sgstTotal += sgst;
      igstTotal += igst;

      return {
        ...item,
        taxable_value: Number(lineTaxable.toFixed(2)),
        cgst: Number(cgst.toFixed(2)),
        sgst: Number(sgst.toFixed(2)),
        igst: Number(igst.toFixed(2)),
        line_total: Number(lineTotal.toFixed(2))
      };
    });

    const grandTotal = taxableTotal + cgstTotal + sgstTotal + igstTotal;
    const netPayable = Math.max(0, grandTotal - exAmt);
    return {
      pricingMode,
      taxType,
      exQty,
      exAmt,
      computedItems,
      taxableTotal: Number(taxableTotal.toFixed(2)),
      cgstTotal: Number(cgstTotal.toFixed(2)),
      sgstTotal: Number(sgstTotal.toFixed(2)),
      igstTotal: Number(igstTotal.toFixed(2)),
      grandTotal: Number(grandTotal.toFixed(2)),
      netPayable: Number(netPayable.toFixed(2))
    };
  }

  function recalcEditInvoiceSummary() {
    const box = document.getElementById('einv-summary-box');
    if (!box || !editInvState) return;
    const t = computeEditInvoiceTotals();
    const gst = t.cgstTotal + t.sgstTotal + t.igstTotal;
    box.innerHTML = `
      <div>Taxable: <b>${fmtINR(t.taxableTotal)}</b> • GST: <b>${fmtINR(gst)}</b></div>
      <div class="text-sm font-extrabold text-emerald-700">Net Payable: ${fmtINR(t.netPayable)}</div>
    `;
  }

  async function submitEditInvoice(e, invId) {
    e.preventDefault();
    return withFormLock(e.target, 'edit-inv-' + invId, async () => {
      const inv = state.invoices.find((i) => i.id === invId);
      if (!inv || !editInvState) return;

    const payMode = document.getElementById('einv-pay-mode').value;
    const isUdhar = payMode === 'Credit / Udhar';

    const exQtyCheck = validateIntegerStock(document.getElementById('einv-ex-qty').value, 'Old Battery Qty', 0);
    if (!exQtyCheck.valid) {
      showToast(exQtyCheck.msg, 'error');
      return;
    }

    for (const it of editInvState.items) {
      const qc = validateIntegerStock(it.qty, `${it.name} Qty`, 1);
      if (!qc.valid) {
        showToast(qc.msg, 'error');
        return;
      }
      if (it.is_battery && !it.serial_no) {
        showToast(`Enter Battery Serial Number for ${it.name}`, 'error');
        return;
      }
    }

    const totals = computeEditInvoiceTotals();
    const invDateStr = document.getElementById('einv-date').value || getLocalDateStr();
    if (invDateStr > getLocalDateStr()) {
      showToast('Future invoice date is not allowed.', 'error');
      return;
    }

    // 1. Restore previous stock quantities & scrap battery stock
    for (const oldIt of (inv.items || [])) {
      const prod = state.products.find((p) => p.id === oldIt.product_id);
      if (prod) {
        prod.stock = Number(prod.stock || 0) + Number(oldIt.qty || 0);
        await DuttaSync.saveRecord('products', prod);
      }
    }
    if (inv.old_battery_exchange_count > 0) {
      state.shop.scrap_battery_stock = Math.max(0, Number(state.shop.scrap_battery_stock || 0) - Number(inv.old_battery_exchange_count));
    }

    // 2. Reverse previous customer totals if linked
    if (inv.customer_id) {
      const oldCust = state.customers.find((c) => c.id === inv.customer_id);
      if (oldCust) {
        const oldNet = Number(inv.net_payable || 0);
        const oldPaid = Number(inv.paid_amount || 0);
        const oldUnpaid = Math.max(0, oldNet - oldPaid);
        oldCust.total_billed = Math.max(0, Number((Number(oldCust.total_billed || 0) - oldNet).toFixed(2)));
        oldCust.total_paid = Math.max(0, Number((Number(oldCust.total_paid || 0) - oldPaid).toFixed(2)));
        oldCust.balance_due = Math.max(0, Number((Number(oldCust.balance_due || 0) - oldUnpaid).toFixed(2)));
        await DuttaSync.saveRecord('customers', oldCust);
      }
    }

    // 3. Deduct new stock quantities & add new scrap battery count
    for (const newIt of totals.computedItems) {
      const prod = state.products.find((p) => p.id === newIt.product_id);
      if (prod) {
        prod.stock = Math.max(0, Number(prod.stock || 0) - Number(newIt.qty || 0));
        await DuttaSync.saveRecord('products', prod);
      }
    }
    state.shop.scrap_battery_stock = Number(state.shop.scrap_battery_stock || 0) + totals.exQty;
    await DuttaSync.saveRecord('shop_settings', state.shop);

    // 4. Update existing linked customer totals (customer details stay locked)
    const newPaidAmount = isUdhar ? 0 : totals.netPayable;
    if (inv.customer_id) {
      const cust = state.customers.find((c) => c.id === inv.customer_id);
      if (cust) {
        cust.total_billed = Number((Number(cust.total_billed || 0) + totals.netPayable).toFixed(2));
        if (isUdhar) {
          cust.balance_due = Number((Number(cust.balance_due || 0) + totals.netPayable).toFixed(2));
        } else {
          cust.total_paid = Number((Number(cust.total_paid || 0) + totals.netPayable).toFixed(2));
        }
        await DuttaSync.saveRecord('customers', cust);
      }
    }

    // 5. Save updated invoice (customer fields unchanged)
    inv.date_iso = new Date(invDateStr + 'T12:00:00+05:30').toISOString();
    inv.pricing_mode = totals.pricingMode;
    inv.tax_type = totals.taxType;
    inv.payment_mode = payMode;
    inv.payment_status = isUdhar ? 'Pending' : 'Paid';
    inv.paid_amount = newPaidAmount;
    inv.items = totals.computedItems;
    inv.taxable_total = totals.taxableTotal;
    inv.cgst_total = totals.cgstTotal;
    inv.sgst_total = totals.sgstTotal;
    inv.igst_total = totals.igstTotal;
    inv.old_battery_exchange_count = totals.exQty;
    inv.old_battery_deduction = totals.exAmt;
    inv.grand_total = totals.grandTotal;
    inv.net_payable = totals.netPayable;

    await DuttaSync.saveRecord('invoices', inv);
    await loadAllFromIDB();
      editInvState = null;
      closeModal();
      renderAll();
      showToast(`Invoice ${inv.invoice_no} updated & stock reconciled!`, 'success');
    });
  }

  function buildInvoicePrintHTML(inv) {
    // Group HSN summary
    const hsnMap = new Map();
    (inv.items || []).forEach((it) => {
      const key = `${it.hsn}|${it.gst_rate}`;
      if (!hsnMap.has(key)) {
        hsnMap.set(key, { hsn: it.hsn, gst: it.gst_rate, taxable: 0, cgst: 0, sgst: 0, igst: 0 });
      }
      const row = hsnMap.get(key);
      row.taxable += Number(it.taxable_value || 0);
      row.cgst += Number(it.cgst || 0);
      row.sgst += Number(it.sgst || 0);
      row.igst += Number(it.igst || 0);
    });

    return `
      <div style="border:1.5px solid #000; padding:12px;">
        <div style="display:flex; justify-content:space-between; border-bottom:1.5px solid #000; padding-bottom:8px; margin-bottom:8px;">
          <div>
            <div style="font-size:1.3em; font-weight:800;">${esc(state.shop.shop_name)}</div>
            <div>${esc(state.shop.address)}</div>
            <div>Phone: ${esc(state.shop.phone)} | State: ${esc(state.shop.state_name)} (${esc(state.shop.state_code)})</div>
            <div style="font-weight:700;">GSTIN: ${esc(state.shop.gstin)}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:800; font-size:1.1em;">TAX INVOICE</div>
            <div><b>No:</b> ${esc(inv.invoice_no)}</div>
            <div><b>Date:</b> ${fmtDate(inv.date_iso)}</div>
            <div><b>Mode:</b> ${esc(inv.payment_mode)} (${esc(inv.payment_status)})</div>
          </div>
        </div>

        <div style="margin-bottom:8px; padding-bottom:6px; border-bottom:1px solid #999;">
          <b>Bill To:</b> ${esc(inv.customer_name)}
          ${inv.customer_phone ? ` | <b>Ph:</b> ${esc(inv.customer_phone)}` : ''}
          ${inv.vehicle_no ? ` | <b>Vehicle:</b> ${esc(inv.vehicle_no)}` : ''}
          ${inv.buyer_gstin ? ` | <b>Buyer GSTIN:</b> ${esc(inv.buyer_gstin)}` : ''}
        </div>

        <table style="width:100%; border-collapse:collapse; margin-bottom:8px;">
          <thead>
            <tr style="border-bottom:1px solid #000; background:#f3f4f6;">
              <th style="text-align:left; padding:4px;">#</th>
              <th style="text-align:left; padding:4px;">Item & Variant</th>
              <th style="text-align:left; padding:4px;">HSN</th>
              <th style="text-align:right; padding:4px;">Qty</th>
              <th style="text-align:right; padding:4px;">Taxable</th>
              <th style="text-align:right; padding:4px;">GST%</th>
              <th style="text-align:right; padding:4px;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${(inv.items || []).map((it, i) => `
              <tr style="border-bottom:1px solid #ddd;">
                <td style="padding:4px;">${i + 1}</td>
                <td style="padding:4px;">
                  ${esc(it.name)} ${esc(it.size_spec)}
                  ${it.serial_no ? `<br/><small>S/N: ${esc(it.serial_no)} (${it.warranty_months}m Warr)</small>` : ''}
                </td>
                <td style="padding:4px;">${esc(it.hsn)}</td>
                <td style="text-align:right; padding:4px;">${it.qty}</td>
                <td style="text-align:right; padding:4px;">${Number(it.taxable_value).toFixed(2)}</td>
                <td style="text-align:right; padding:4px;">${it.gst_rate}%</td>
                <td style="text-align:right; padding:4px;"><b>${Number(it.line_total).toFixed(2)}</b></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="display:flex; justify-content:space-between; gap:12px; margin-bottom:8px;">
          <div style="flex:1;">
            <div style="font-weight:700; margin-bottom:3px;">HSN Tax Summary</div>
            <table style="width:100%; border-collapse:collapse; font-size:0.9em;">
              <thead>
                <tr style="border-bottom:1px solid #000;">
                  <th style="text-align:left; padding:2px;">HSN</th>
                  <th style="text-align:right; padding:2px;">Taxable</th>
                  ${inv.tax_type === 'IGST'
                    ? '<th style="text-align:right; padding:2px;">IGST</th>'
                    : '<th style="text-align:right; padding:2px;">CGST</th><th style="text-align:right; padding:2px;">SGST</th>'}
                </tr>
              </thead>
              <tbody>
                ${Array.from(hsnMap.values()).map((h) => `
                  <tr style="border-bottom:1px solid #eee;">
                    <td style="padding:2px;">${esc(h.hsn)} (${h.gst}%)</td>
                    <td style="text-align:right; padding:2px;">${h.taxable.toFixed(2)}</td>
                    ${inv.tax_type === 'IGST'
                      ? `<td style="text-align:right; padding:2px;">${h.igst.toFixed(2)}</td>`
                      : `<td style="text-align:right; padding:2px;">${h.cgst.toFixed(2)}</td><td style="text-align:right; padding:2px;">${h.sgst.toFixed(2)}</td>`}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div style="width:200px; text-align:right;">
            <div>Taxable: <b>${fmtINR(inv.taxable_total)}</b></div>
            ${inv.tax_type === 'IGST'
              ? `<div>IGST: <b>${fmtINR(inv.igst_total)}</b></div>`
              : `<div>CGST: <b>${fmtINR(inv.cgst_total)}</b></div><div>SGST: <b>${fmtINR(inv.sgst_total)}</b></div>`}
            ${inv.old_battery_deduction > 0 ? `<div>Old Battery Exchange (${inv.old_battery_exchange_count}): <b>-${fmtINR(inv.old_battery_deduction)}</b></div>` : ''}
            <div style="font-size:1.15em; font-weight:800; border-top:1px solid #000; margin-top:4px; padding-top:4px;">
              Net Payable: ${fmtINR(inv.net_payable)}
            </div>
          </div>
        </div>

        <div style="border-top:1px solid #999; padding-top:6px; display:flex; justify-content:space-between; align-items:flex-end;">
          <div><b>Amount in Words:</b> ${esc(numberToIndianWords(inv.net_payable))}</div>
          <div style="text-align:right; min-width:140px;">
            <div style="margin-bottom:18px;">For <b>${esc(state.shop.shop_name)}</b></div>
            <div style="border-top:1px solid #000; padding-top:2px;">Authorised Signatory</div>
          </div>
        </div>
      </div>
    `;
  }

  function openInvoiceModal(invId) {
    const inv = state.invoices.find((i) => i.id === invId);
    if (!inv) return;
    const html = buildInvoicePrintHTML(inv);
    document.getElementById('print-area').innerHTML = html;

    openModal(`
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 class="text-base font-bold text-slate-900">Invoice ${esc(inv.invoice_no)}</h2>
        <div class="flex items-center gap-2">
          <button onclick="App.togglePrintSize('A5')" id="btn-size-a5" class="px-2.5 py-1 rounded-lg text-xs font-bold ${state.shop.default_print_size !== 'A4' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}">A5</button>
          <button onclick="App.togglePrintSize('A4')" id="btn-size-a4" class="px-2.5 py-1 rounded-lg text-xs font-bold ${state.shop.default_print_size === 'A4' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}">A4</button>
          <button onclick="window.print()" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-900 text-xs font-bold">Print</button>
          <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg ml-1">&times;</button>
        </div>
      </div>
      <div class="text-[11px] bg-white overflow-x-auto">${html}</div>
    `);
  }

  async function togglePrintSize(size) {
    state.shop.default_print_size = size;
    await DuttaSync.saveRecord('shop_settings', state.shop);
    applyShopHeader();
    document.getElementById('btn-size-a5').className = `px-2.5 py-1 rounded-lg text-xs font-bold ${size === 'A5' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`;
    document.getElementById('btn-size-a4').className = `px-2.5 py-1 rounded-lg text-xs font-bold ${size === 'A4' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'}`;
  }

  function formatInvoiceText(inv) {
    const lines = [
      `*${state.shop.shop_name}*`,
      `GSTIN: ${state.shop.gstin} | Ph: ${state.shop.phone}`,
      `Invoice: *${inv.invoice_no}* (${fmtDate(inv.date_iso)})`,
      `Customer: ${inv.customer_name}${inv.vehicle_no ? ' (' + inv.vehicle_no + ')' : ''}`,
      `---`,
      ...(inv.items || []).map((it) => `• ${it.name} ${it.size_spec} x${it.qty} = ${fmtINR(it.line_total)}`),
      `---`,
      inv.old_battery_deduction > 0 ? `Old Battery Exchange: -${fmtINR(inv.old_battery_deduction)}` : null,
      `*Net Payable: ${fmtINR(inv.net_payable)}* (${inv.payment_mode} - ${inv.payment_status})`,
      `Thank you for your business!`
    ].filter(Boolean);
    return lines.join('\n');
  }

  function shareInvoiceWhatsApp(invId) {
    const inv = state.invoices.find((i) => i.id === invId);
    if (!inv) return;
    const text = formatInvoiceText(inv);
    const phone = inv.customer_phone ? `91${inv.customer_phone}` : '';
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  }

  async function copyInvoiceText(invId) {
    const inv = state.invoices.find((i) => i.id === invId);
    if (!inv) return;
    await navigator.clipboard.writeText(formatInvoiceText(inv));
    showToast('Invoice text copied to clipboard!', 'success');
  }

  function exportGSTCSV() {
    const list = getFilteredInvoices();
    if (list.length === 0) {
      showToast('No matching invoices to export.', 'warning');
      return;
    }
    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['Sl No', 'Invoice / Order No', 'Invoice Date', 'Customer Name', 'Phone', 'Buyer GSTIN', 'Taxable Value (INR)', 'CGST (INR)', 'SGST (INR)', 'IGST (INR)', 'Old Battery Deduction (INR)', 'Billed Amount (INR)', 'Payment Mode', 'Status', 'Paid On'];
    let totNet = 0;
    const rows = list.map((inv, i) => {
      const isPaid = inv.payment_status === 'Paid';
      const paidOnDisplay = isPaid ? fmtDate(inv.paid_date || inv.date_iso) : '-';
      totNet += Number(inv.net_payable || 0);
      return [
        i + 1,
        csvEsc(inv.invoice_no),
        csvEsc(fmtDate(inv.date_iso)),
        csvEsc(inv.customer_name || ''),
        csvEsc(inv.customer_phone || ''),
        csvEsc(inv.buyer_gstin || ''),
        Number(inv.taxable_total || 0).toFixed(2),
        Number(inv.cgst_total || 0).toFixed(2),
        Number(inv.sgst_total || 0).toFixed(2),
        Number(inv.igst_total || 0).toFixed(2),
        Number(inv.old_battery_deduction || 0).toFixed(2),
        Number(inv.net_payable || 0).toFixed(2),
        csvEsc(inv.payment_mode),
        csvEsc(inv.payment_status),
        csvEsc(paidOnDisplay)
      ];
    });
    rows.push(['"TOTAL"', `"${list.length} Bills"`, '""', '""', '""', '""', '', '', '', '', '', totNet.toFixed(2), '""', '""', '""']);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile(csv, `Dutta_Enterprise_GST_Register_${stamp}.csv`, 'text/csv;charset=utf-8');
    showToast('GST CSV exported!', 'success');
  }

  // =========================================================================
  // SCREEN 5B: CUSTOMER & DISTRIBUTOR DATABASE SHEET (2 SEPARATE TABS)
  // =========================================================================
  function getDistributorsMeta() {
    try {
      return JSON.parse(localStorage.getItem('dutta_distributors_meta') || '{}');
    } catch {
      return {};
    }
  }

  function saveDistributorsMeta(meta) {
    localStorage.setItem('dutta_distributors_meta', JSON.stringify(meta));
  }

  function getDirectoryRows() {
    const q = (document.getElementById('dir-search')?.value || '').trim().toLowerCase();
    const typeFilter = state.dirSubTab || 'Customer';
    const df = (document.getElementById('dir-date-filter')?.value || '').trim();

    const rows = [];

    if (typeFilter === 'Customer') {
      const assignedIds = state.customers.map((x) => x.party_id).filter(Boolean);
      state.customers.forEach((c) => {
        if (!c.party_id) {
          c.party_id = getNextPartyId('CUST', assignedIds);
          assignedIds.push(c.party_id);
        } else if (c.party_id.includes('-')) {
          c.party_id = c.party_id.replace(/-/g, '');
        }
        const custInvs = state.invoices.filter((i) => i.customer_id === c.id || (c.phone && i.customer_phone === c.phone));
        const latestTs = Math.max(
          c.updated_at ? new Date(c.updated_at).getTime() : 0,
          ...custInvs.map((i) => new Date(i.date_iso || 0).getTime())
        );
        const dateIso = latestTs ? new Date(latestTs).toISOString() : '';
        rows.push({
          type: 'Customer',
          id: c.id,
          displayId: c.party_id,
          name: c.name || '',
          phone: c.phone || '',
          email: c.email || '',
          address: c.address || '',
          extra: [c.vehicle_no, c.gstin].filter(Boolean).join(' • ') || '-',
          count: custInvs.length,
          dateIso,
          ts: latestTs
        });
      });
    } else {
      const meta = getDistributorsMeta();
      const supMap = new Map();
      state.purchases.forEach((pur) => {
        const name = (pur.supplier_name || '').trim();
        if (!name) return;
        const key = name.toLowerCase();
        if (!supMap.has(key)) {
          supMap.set(key, { name, count: 0, totalAmount: 0, ts: 0, bills: [] });
        }
        const rec = supMap.get(key);
        rec.count += 1;
        rec.totalAmount += Number(pur.qty_added || 0) * Number(pur.buy_rate || 0);
        const pTs = pur.date_iso ? new Date(pur.date_iso).getTime() : 0;
        if (pTs > rec.ts) rec.ts = pTs;
        if (pur.supplier_bill_no) rec.bills.push(pur.supplier_bill_no);
      });
      state.products.forEach((p) => {
        const name = (p.supplier_name || '').trim();
        if (!name) return;
        const key = name.toLowerCase();
        if (!supMap.has(key)) {
          supMap.set(key, { name, count: 0, totalAmount: 0, ts: p.updated_at ? new Date(p.updated_at).getTime() : 0, bills: [] });
        }
      });
      Object.entries(meta).forEach(([key, m]) => {
        if (m && m.name && !supMap.has(key)) {
          supMap.set(key, { name: m.name, count: 0, totalAmount: 0, ts: Date.now(), bills: [] });
        }
      });

      const usedDistIds = Object.values(meta).map((m) => m.dist_id).filter(Boolean);
      let metaDirty = false;
      supMap.forEach((s, key) => {
        if (!meta[key]) meta[key] = {};
        if (!meta[key].dist_id) {
          meta[key].dist_id = getNextPartyId('DIST', usedDistIds);
          usedDistIds.push(meta[key].dist_id);
          metaDirty = true;
        } else if (meta[key].dist_id.includes('-')) {
          meta[key].dist_id = meta[key].dist_id.replace(/-/g, '');
          metaDirty = true;
        }
        const m = meta[key];
        rows.push({
          type: 'Distributor',
          id: key,
          displayId: m.dist_id,
          name: s.name,
          phone: m.phone || '',
          email: m.email || '',
          address: m.address || '',
          extra: m.gstin || (s.bills.length ? `Latest Bill: ${s.bills[0]}` : 'SKU Supplier'),
          count: s.count,
          dateIso: s.ts ? new Date(s.ts).toISOString() : '',
          ts: s.ts
        });
      });
      if (metaDirty) saveDistributorsMeta(meta);
    }

    const filtered = rows.filter((r) => {
      if (df) {
        const dStr = r.dateIso ? getLocalDateStr(r.dateIso) : '';
        if (dStr !== df) return false;
      }
      if (!q) return true;
      return `${r.displayId || r.id} ${r.name} ${r.phone} ${r.email} ${r.address} ${r.extra}`.toLowerCase().includes(q);
    });

    const dir = state.dirSortDir === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      switch (state.dirSortBy) {
        case 'id':
          return dir * String(a.displayId || a.id).localeCompare(String(b.displayId || b.id));
        case 'name':
          return dir * a.name.localeCompare(b.name);
        case 'email':
          return dir * a.email.localeCompare(b.email);
        case 'address':
          return dir * a.address.localeCompare(b.address);
        case 'count':
          return dir * (a.count - b.count);
        case 'date':
        default:
          return dir * (a.ts - b.ts);
      }
    });

    return filtered;
  }

  function openRegisterPartyModal() {
    const isCust = (state.dirSubTab || 'Customer') === 'Customer';
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-slate-900">Register New ${isCust ? 'Customer' : 'Distributor'}</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <form onsubmit="App.submitRegisterParty(event, '${isCust ? 'Customer' : 'Distributor'}')" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">${isCust ? 'Customer' : 'Distributor / Supplier'} Name *</label>
          <input id="reg-name" type="text" required placeholder="Letters only" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">10-Digit Mobile ${isCust ? '*' : '(Optional)'}</label>
            <input id="reg-phone" type="tel" maxlength="10" ${isCust ? 'required' : ''} placeholder="e.g. 9876543210" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Email ID (Optional)</label>
            <input id="reg-email" type="email" placeholder="name@example.com" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Address (Optional)</label>
          <input id="reg-address" type="text" placeholder="Village / Town, Pin" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${isCust ? `
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Vehicle No (Optional)</label>
              <input id="reg-vehicle" type="text" placeholder="WB 42 AB 1234" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm uppercase" />
            </div>
          ` : ''}
          <div class="${isCust ? '' : 'sm:col-span-2'}">
            <label class="block text-xs font-semibold text-slate-600 mb-1">GSTIN (Optional)</label>
            <input id="reg-gstin" type="text" maxlength="15" placeholder="15-char GSTIN" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm uppercase" />
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm">
          Register ${isCust ? 'Customer' : 'Distributor'}
        </button>
      </form>
    `);
  }

  async function submitRegisterParty(e, type) {
    e.preventDefault();
    return withFormLock(e.target, 'reg-party-' + type, async () => {
      const nameCheck = validateCustomerName(document.getElementById('reg-name').value);
      if (!nameCheck.valid) {
        showToast(nameCheck.msg, 'error');
        return;
      }
      const phoneRaw = document.getElementById('reg-phone').value.trim();
      let phoneVal = '';
      if (type === 'Customer' || phoneRaw) {
        const pc = validateIndianMobile(phoneRaw);
        if (!pc.valid) {
          showToast(pc.msg, 'error');
          return;
        }
        phoneVal = pc.value;
      }
      const emailCheck = validateEmail(document.getElementById('reg-email').value);
      if (!emailCheck.valid) {
        showToast(emailCheck.msg, 'error');
        return;
      }
      const gstinCheck = validateGSTIN(document.getElementById('reg-gstin').value);
      if (!gstinCheck.valid) {
        showToast(gstinCheck.msg, 'error');
        return;
      }
      const address = (document.getElementById('reg-address')?.value || '').trim();

      const uniq = validateUniqueParty({
        type,
        name: nameCheck.value,
        phone: phoneVal,
        email: emailCheck.value,
        gstin: gstinCheck.value
      });
      if (!uniq.valid) {
        showToast(uniq.msg, 'error');
        return;
      }

      if (type === 'Customer') {
        const existingCustIds = state.customers.map((x) => x.party_id).filter(Boolean);
        const newCust = {
          id: 'cust-' + phoneVal,
          party_id: getNextPartyId('CUST', existingCustIds),
          name: nameCheck.value,
          phone: phoneVal,
          email: emailCheck.value,
          address,
          vehicle_no: (document.getElementById('reg-vehicle')?.value || '').trim().toUpperCase(),
          gstin: gstinCheck.value,
          total_billed: 0,
          total_paid: 0,
          balance_due: 0,
          payment_history: []
        };
        await DuttaSync.saveRecord('customers', newCust);
        await loadAllFromIDB();
      } else {
        const meta = getDistributorsMeta();
        const key = nameCheck.value.toLowerCase();
        const usedDistIds = Object.values(meta).map((m) => m.dist_id).filter(Boolean);
        meta[key] = {
          dist_id: getNextPartyId('DIST', usedDistIds),
          name: nameCheck.value,
          phone: phoneVal,
          email: emailCheck.value,
          address,
          gstin: gstinCheck.value
        };
        saveDistributorsMeta(meta);
      }

      closeModal();
      renderAll();
      showToast(`${type} registered successfully!`, 'success');
    });
  }

  function openEditDistributorModal(supKey) {
    const rows = getDirectoryRows();
    const rec = rows.find((r) => r.id === supKey);
    if (!rec) return;
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-slate-900">Edit Distributor Details</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <form onsubmit="App.submitEditDistributor(event, '${esc(supKey)}')" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Distributor / Supplier Name</label>
          <input type="text" disabled value="${esc(rec.name)}" class="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-sm font-semibold text-slate-600" />
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">10-Digit Mobile (Optional)</label>
            <input id="edist-phone" type="tel" maxlength="10" value="${esc(rec.phone || '')}" placeholder="e.g. 9876543210" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">Email ID (Optional)</label>
            <input id="edist-email" type="email" value="${esc(rec.email || '')}" placeholder="supplier@example.com" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Address (Optional)</label>
          <input id="edist-address" type="text" value="${esc(rec.address || '')}" placeholder="City / Market / Pin" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">GSTIN / Notes (Optional)</label>
          <input id="edist-gstin" type="text" maxlength="15" value="${esc(rec.extra && !rec.extra.startsWith('Latest Bill') && rec.extra !== 'SKU Supplier' ? rec.extra : '')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm uppercase" />
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm">Save Distributor Info</button>
      </form>
    `);
  }

  async function submitEditDistributor(e, supKey) {
    e.preventDefault();
    return withFormLock(e.target, 'edit-dist-' + supKey, async () => {
      const phoneRaw = document.getElementById('edist-phone').value.trim();
      if (phoneRaw) {
        const pc = validateIndianMobile(phoneRaw);
        if (!pc.valid) {
          showToast(pc.msg, 'error');
          return;
        }
      }
      const emailCheck = validateEmail(document.getElementById('edist-email').value);
      if (!emailCheck.valid) {
        showToast(emailCheck.msg, 'error');
        return;
      }
      const gstinRaw = document.getElementById('edist-gstin').value.trim().toUpperCase();
      if (gstinRaw) {
        const gc = validateGSTIN(gstinRaw);
        if (!gc.valid) {
          showToast(gc.msg, 'error');
          return;
        }
      }
      const uniqCheck = validateUniqueParty({
        type: 'Distributor',
        excludeId: supKey,
        phone: phoneRaw,
        email: emailCheck.value,
        gstin: gstinRaw
      });
      if (!uniqCheck.valid) {
        showToast(uniqCheck.msg, 'error');
        return;
      }
      const meta = getDistributorsMeta();
      const existingDistId = (meta[supKey] && meta[supKey].dist_id) || getNextPartyId('DIST', Object.values(meta).map((m) => m.dist_id).filter(Boolean));
      meta[supKey] = {
        dist_id: existingDistId,
        phone: phoneRaw,
        email: emailCheck.value,
        address: (document.getElementById('edist-address')?.value || '').trim(),
        gstin: gstinRaw
      };
      saveDistributorsMeta(meta);
      closeModal();
      renderDirectory();
      showToast('Distributor details saved!', 'success');
    });
  }

  function toggleDirectorySort(col) {
    if (state.dirSortBy === col) {
      state.dirSortDir = state.dirSortDir === 'asc' ? 'desc' : 'asc';
    } else {
      state.dirSortBy = col;
      state.dirSortDir = col === 'name' || col === 'type' ? 'asc' : 'desc';
    }
    state.dirPage = 1;
    renderDirectory();
  }

  function clearDirectoryDate() {
    const el = document.getElementById('dir-date-filter');
    if (el) el.value = '';
    state.dirPage = 1;
    renderDirectory();
  }

  function setDirectoryPage(page) {
    state.dirPage = Math.max(1, Number(page) || 1);
    renderDirectory();
  }

  function setDirectoryPageSize(size) {
    state.dirPageSize = Math.max(1, Number(size) || 25);
    state.dirPage = 1;
    renderDirectory();
  }

  function renderDirectory() {
    const box = document.getElementById('dir-list');
    const pagBox = document.getElementById('dir-pagination');
    if (!box) return;

    const list = getDirectoryRows();
    if (list.length === 0) {
      box.innerHTML = '<div class="text-center py-8 text-slate-400 text-sm">No customers or distributors found.</div>';
      if (pagBox) pagBox.innerHTML = '';
      return;
    }

    const totalPages = Math.max(1, Math.ceil(list.length / state.dirPageSize));
    if (state.dirPage > totalPages) state.dirPage = totalPages;
    const startIdx = (state.dirPage - 1) * state.dirPageSize;
    const pageItems = list.slice(startIdx, startIdx + state.dirPageSize);

    let totCount = 0;
    list.forEach((r) => {
      totCount += r.count;
    });

    const rowsHtml = pageItems.map((r, idx) => {
      const slNo = startIdx + idx + 1;
      const isCust = r.type === 'Customer';
      return `
        <tr class="bg-white">
          <td class="font-semibold text-slate-500">${slNo}</td>
          <td class="font-mono text-[11px] font-semibold text-slate-700">${esc(r.displayId || r.id)}</td>
          <td class="font-semibold text-slate-900">${esc(r.name)}</td>
          <td>
            ${r.phone ? `<a href="tel:${esc(r.phone)}" title="Call ${esc(r.phone)}" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-semibold"><i data-lucide="phone" class="w-3 h-3"></i>${esc(r.phone)}</a>` : '<span class="text-slate-400">-</span>'}
          </td>
          <td class="text-slate-600">${r.email ? `<a href="mailto:${esc(r.email)}" class="text-blue-700 hover:underline">${esc(r.email)}</a>` : '<span class="text-slate-400">-</span>'}</td>
          <td class="text-slate-600">${esc(r.address || '-')}</td>
          <td class="text-slate-600">${esc(r.extra)}</td>
          <td class="text-right">${r.count}</td>
          <td class="text-slate-600">${r.dateIso ? fmtDate(r.dateIso) : '-'}</td>
          <td class="text-right">
            ${isCust ? `
              <button onclick="App.openEditCustomerModal('${esc(r.id)}')" title="Edit Customer" class="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
              </button>
            ` : `
              <button onclick="App.openEditDistributorModal('${esc(r.id)}')" title="Edit Distributor" class="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
              </button>
            `}
          </td>
        </tr>
      `;
    }).join('');

    box.innerHTML = `
      <table class="dt-table text-left">
        <thead>
          <tr>
            <th>Sl No</th>
            <th class="sortable" onclick="App.toggleDirectorySort('id')">${state.dirSubTab === 'Customer' ? 'Customer ID' : 'Distributor ID'} ${sortArrow(state.dirSortBy, 'id', state.dirSortDir)}</th>
            <th class="sortable" onclick="App.toggleDirectorySort('name')">${state.dirSubTab === 'Customer' ? 'Customer Name' : 'Distributor Name'} ${sortArrow(state.dirSortBy, 'name', state.dirSortDir)}</th>
            <th>Mobile</th>
            <th class="sortable" onclick="App.toggleDirectorySort('email')">Email ID ${sortArrow(state.dirSortBy, 'email', state.dirSortDir)}</th>
            <th class="sortable" onclick="App.toggleDirectorySort('address')">Address ${sortArrow(state.dirSortBy, 'address', state.dirSortDir)}</th>
            <th>Vehicle / GSTIN / Ref</th>
            <th class="sortable text-right" onclick="App.toggleDirectorySort('count')">Entries ${sortArrow(state.dirSortBy, 'count', state.dirSortDir)}</th>
            <th class="sortable" onclick="App.toggleDirectorySort('date')">Last Date ${sortArrow(state.dirSortBy, 'date', state.dirSortDir)}</th>
            <th class="text-right">Action</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
        <tfoot class="bg-slate-50 font-bold text-xs text-slate-800 border-t border-slate-300">
          <tr>
            <td colspan="7" class="text-right">TOTAL (${list.length} ${state.dirSubTab === 'Customer' ? 'Customers' : 'Distributors'})</td>
            <td class="text-right">${totCount}</td>
            <td colspan="2"></td>
          </tr>
        </tfoot>
      </table>
    `;

    if (pagBox) {
      const endIdx = Math.min(list.length, startIdx + state.dirPageSize);
      pagBox.innerHTML = `
        <div class="flex items-center gap-2">
          <span>Showing <b>${startIdx + 1}–${endIdx}</b> of <b>${list.length}</b></span>
          <select onchange="App.setDirectoryPageSize(this.value)" class="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold">
            <option value="25" ${state.dirPageSize === 25 ? 'selected' : ''}>25 / page</option>
            <option value="50" ${state.dirPageSize === 50 ? 'selected' : ''}>50 / page</option>
            <option value="100" ${state.dirPageSize === 100 ? 'selected' : ''}>100 / page</option>
          </select>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="App.setDirectoryPage(${state.dirPage - 1})" ${state.dirPage <= 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold disabled:opacity-40">
            ← Prev
          </button>
          <span class="px-2 font-semibold">Page ${state.dirPage} / ${totalPages}</span>
          <button type="button" onclick="App.setDirectoryPage(${state.dirPage + 1})" ${state.dirPage >= totalPages ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold disabled:opacity-40">
            Next →
          </button>
        </div>
      `;
    }
    if (window.lucide) lucide.createIcons();
  }

  function buildDirectoryHTML(forExcel = false) {
    const list = getDirectoryRows();
    const nowStr = fmtDateTimeIST();

    return `
      <div style="font-family:Arial,Helvetica,sans-serif; color:#0f172a;">
        <div style="display:flex; justify-content:space-between; border-bottom:2px solid #0f172a; padding-bottom:8px; margin-bottom:10px;">
          <div>
            <div style="font-size:16px; font-weight:800;">${esc(state.shop.shop_name)} — ${state.dirSubTab === 'Customer' ? 'CUSTOMERS' : 'DISTRIBUTORS'} DATABASE</div>
            <div style="font-size:11px; color:#475569;">GSTIN: ${esc(state.shop.gstin)} | Ph: ${esc(state.shop.phone)}</div>
          </div>
          <div style="text-align:right; font-size:11px;">
            <div><b>Generated:</b> ${esc(nowStr)}</div>
            <div><b>Total:</b> ${list.length}</div>
          </div>
        </div>
        <table border="${forExcel ? '1' : '0'}" style="width:100%; border-collapse:collapse; font-size:11px;">
          <thead>
            <tr style="background:#f8fafc; color:#334155; border-bottom:1.5px solid #94a3b8;">
              <th style="padding:6px; text-align:left;">Sl No</th>
              <th style="padding:6px; text-align:left;">${state.dirSubTab === 'Customer' ? 'Customer ID' : 'Distributor ID'}</th>
              <th style="padding:6px; text-align:left;">Name</th>
              <th style="padding:6px; text-align:left;">Mobile</th>
              <th style="padding:6px; text-align:left;">Email ID</th>
              <th style="padding:6px; text-align:left;">Address</th>
              <th style="padding:6px; text-align:left;">Vehicle / GSTIN / Ref</th>
              <th style="padding:6px; text-align:right;">Entries</th>
              <th style="padding:6px; text-align:left;">Last Date</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((r, i) => `
              <tr style="background:${r.type === 'Customer' ? '#f8fafc' : '#fffbeb'}; border-bottom:1px solid #cbd5e1;">
                <td style="padding:5px;">${i + 1}</td>
                <td style="padding:5px;">${esc(r.displayId || r.id)}</td>
                <td style="padding:5px; font-weight:700;">${esc(r.name)}</td>
                <td style="padding:5px;">${esc(r.phone || '-')}</td>
                <td style="padding:5px;">${esc(r.email || '-')}</td>
                <td style="padding:5px;">${esc(r.address || '-')}</td>
                <td style="padding:5px;">${esc(r.extra)}</td>
                <td style="padding:5px; text-align:right;">${r.count}</td>
                <td style="padding:5px;">${r.dateIso ? fmtDate(r.dateIso) : '-'}</td>
              </tr>
            `).join('')}
            <tr style="background:#e2e8f0; font-weight:800; border-top:2px solid #0f172a;">
              <td colspan="9" style="padding:6px; text-align:right;">TOTAL (${list.length} ${state.dirSubTab === 'Customer' ? 'Customers' : 'Distributors'})</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function exportDirectoryExcel() {
    if (getDirectoryRows().length === 0) {
      showToast('No party records to export.', 'warning');
      return;
    }
    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8" /></head>
      <body>${buildDirectoryHTML(true)}</body>
      </html>
    `;
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile('\uFEFF' + html, `Dutta_Enterprise_Party_DB_${stamp}.xls`, 'application/vnd.ms-excel;charset=utf-8');
    showToast('Party Database Excel (.xls) downloaded!', 'success');
  }

  function printDirectoryPDF() {
    if (getDirectoryRows().length === 0) {
      showToast('No party records to print.', 'warning');
      return;
    }
    document.getElementById('print-area').innerHTML = buildDirectoryHTML(false);
    window.print();
  }

  function exportDirectoryCSV() {
    const list = getDirectoryRows();
    if (list.length === 0) {
      showToast('No party records to export.', 'warning');
      return;
    }
    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const idHeader = state.dirSubTab === 'Customer' ? 'Customer ID' : 'Distributor ID';
    const headers = ['Sl No', idHeader, 'Name', 'Mobile', 'Email ID', 'Address', 'Vehicle / GSTIN / Ref', 'Entries', 'Last Date'];
    const rows = list.map((r, i) => [
      i + 1,
      csvEsc(r.displayId || r.id),
      csvEsc(r.name),
      csvEsc(r.phone || '-'),
      csvEsc(r.email || '-'),
      csvEsc(r.address || '-'),
      csvEsc(r.extra),
      r.count,
      csvEsc(r.dateIso ? fmtDate(r.dateIso) : '-')
    ]);
    rows.push(['"TOTAL"', `"${list.length} ${state.dirSubTab}"`, '""', '""', '""', '""', '""', '', '""']);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile(csv, `Dutta_Enterprise_Party_DB_${stamp}.csv`, 'text/csv;charset=utf-8');
    showToast('Party Database CSV exported!', 'success');
  }

  // =========================================================================
  // SCREEN 6: DIGITAL BATTERY WARRANTY REGISTER
  // =========================================================================
  function renderWarranties() {
    const q = (document.getElementById('warranty-search').value || '').trim().toLowerCase();
    const today = new Date().toISOString().slice(0, 10);

    const list = state.warranties.filter((w) => {
      if (!q) return true;
      return `${w.serial_no} ${w.customer_phone} ${w.customer_name} ${w.product_name}`.toLowerCase().includes(q);
    });

    document.getElementById('warranty-list').innerHTML = list.length
      ? list.map((w) => {
          const active = w.expiry_date >= today;
          return `
            <div class="bg-white p-4 rounded-2xl border ${active ? 'border-emerald-200' : 'border-slate-200'} shadow-sm space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div class="text-xs font-extrabold text-slate-900">S/N: ${esc(w.serial_no)}</div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
                  ${active ? 'ACTIVE' : 'EXPIRED'}
                </span>
              </div>
              <div class="text-xs font-semibold text-slate-700">${esc(w.product_name)}</div>
              <div class="text-[11px] text-slate-500">
                Customer: <b>${esc(w.customer_name)}</b> (${esc(w.customer_phone)})<br/>
                Bill: ${esc(w.invoice_no)} • Bought: ${w.purchase_date}<br/>
                Warranty: <b>${w.warranty_months} months</b> • Expires: <b>${w.expiry_date}</b>
              </div>
            </div>
          `;
        }).join('')
      : '<div class="col-span-full text-center py-8 text-slate-400 text-sm bg-white rounded-2xl border border-slate-200">No battery warranties recorded yet.</div>';
  }

  // =========================================================================
  // SCREEN 7: SHOP & BACKUP + CLOUD SYNC
  // =========================================================================
  function populateSettingsForm() {
    document.getElementById('set-shop-name').value = state.shop.shop_name || '';
    document.getElementById('set-gstin').value = state.shop.gstin || '';
    document.getElementById('set-phone').value = state.shop.phone || '';
    document.getElementById('set-address').value = state.shop.address || '';
    document.getElementById('set-state').value = `${state.shop.state_name || 'West Bengal'} (${state.shop.state_code || '19'})`;
    document.getElementById('set-prefix').value = state.shop.invoice_prefix || 'DE';
    document.getElementById('set-print-size').value = state.shop.default_print_size || 'A5';

    const cfg = DuttaSync.getSupabaseConfig();
    document.getElementById('set-sb-url').value = cfg.url || '';
    document.getElementById('set-sb-key').value = cfg.anonKey || '';
  }

  async function saveShopProfile(e) {
    e.preventDefault();
    return withFormLock(e.target, 'shop-profile', async () => {
      const gstinCheck = validateGSTIN(document.getElementById('set-gstin').value);
      if (!gstinCheck.valid) {
        showToast(gstinCheck.msg, 'error');
        return;
      }
      const phoneCheck = validateIndianMobile(document.getElementById('set-phone').value);
      if (!phoneCheck.valid) {
        showToast(phoneCheck.msg, 'error');
        return;
      }

      const stateRaw = document.getElementById('set-state').value.trim();
      const match = stateRaw.match(/^(.+?)\s*\((\d{2})\)$/);

      state.shop.shop_name = document.getElementById('set-shop-name').value.trim();
      state.shop.gstin = gstinCheck.value;
      state.shop.phone = phoneCheck.value;
      state.shop.address = document.getElementById('set-address').value.trim();
      state.shop.state_name = match ? match[1].trim() : stateRaw;
      state.shop.state_code = match ? match[2] : '19';
      state.shop.invoice_prefix = document.getElementById('set-prefix').value.trim().toUpperCase() || 'DE';
      state.shop.default_print_size = document.getElementById('set-print-size').value;

      await DuttaSync.saveRecord('shop_settings', state.shop);
      applyShopHeader();
      updateNextInvoiceLabel();
      showToast('Shop profile saved!', 'success');
    });
  }

  async function updateStorageStatusBox() {
    const est = await DuttaSync.getStorageEstimate();
    const box = document.getElementById('storage-status-box');
    if (!est.supported) {
      box.textContent = 'Storage Manager API not supported on this browser.';
      return;
    }
    const usedMB = (est.usage / (1024 * 1024)).toFixed(2);
    box.innerHTML = `
      <div><b>Persistent Storage:</b> ${est.persisted ? '<span class="text-emerald-700 font-bold">LOCKED (Protected)</span>' : '<span class="text-amber-700 font-bold">Not Locked Yet</span>'}</div>
      <div class="mt-0.5"><b>Local IndexedDB Usage:</b> ${usedMB} MB • <b>Last Backup:</b> ${state.shop.last_backup_at ? fmtDate(state.shop.last_backup_at) : 'Never'}</div>
    `;
  }

  async function lockPersistentStorage() {
    const res = await DuttaSync.requestPersistentStorage();
    await updateStorageStatusBox();
    showToast(res.persisted ? 'Persistent storage locked!' : 'Browser declined persistent storage lock.', res.persisted ? 'success' : 'warning');
  }

  async function checkBackupReminder() {
    const lastJson = state.shop.last_backup_at ? new Date(state.shop.last_backup_at).getTime() : 0;
    const lastCloud = localStorage.getItem('dutta_last_cloud_sync') ? new Date(localStorage.getItem('dutta_last_cloud_sync')).getTime() : 0;
    const queue = await DuttaSync.idbGetAll('sync_queue');
    const isCloudClean = navigator.onLine && DuttaSync.isSupabaseConfigured() && queue.length === 0;
    const effectiveLast = isCloudClean ? Math.max(lastJson, lastCloud) : lastJson;
    const newBills = state.invoices.filter((inv) => new Date(inv.date_iso).getTime() > effectiveLast).length;
    const banner = document.getElementById('backup-reminder-banner');
    if (newBills > 0 && !isCloudClean) {
      document.getElementById('backup-reminder-text').textContent = `Daily Backup Reminder: ${newBills} new bill${newBills === 1 ? '' : 's'} created since your last backup.`;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  async function exportBackupJSON() {
    const payload = await DuttaSync.exportAllData();
    downloadFile(JSON.stringify(payload, null, 2), `Dutta_Enterprise_Backup_${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
    state.shop.last_backup_at = new Date().toISOString();
    await DuttaSync.saveRecord('shop_settings', state.shop);
    checkBackupReminder();
    updateStorageStatusBox();
    showToast('JSON Backup downloaded!', 'success');
  }

  async function importBackupJSON(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      await DuttaSync.importAllData(payload);
      await loadAllFromIDB();
      applyShopHeader();
      renderAll();
      checkBackupReminder();
      showToast('Backup restored successfully!', 'success');
    } catch (err) {
      showToast('Import failed: ' + err.message, 'error');
    }
    e.target.value = '';
  }

  function resetDatabaseToPreRelease() {
    openModal(`
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-bold text-rose-700">Set Database to Pre-Release?</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <p class="text-xs sm:text-sm text-slate-700 mb-3">
        This will clear all test <b>Invoices</b>, <b>Customers / Udhar Khata</b>, <b>Battery Warranties</b>, <b>Distributor Logs</b>, and reset <b>Scrap Battery Stock</b> to <b>0</b>.
      </p>
      <label class="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 mb-4 cursor-pointer">
        <input id="prerelease-keep-seed" type="checkbox" checked class="w-4 h-4 accent-amber-500" />
        <span>Reset Stock to clean 12 Starter SKUs (uncheck for 0 SKUs)</span>
      </label>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" onclick="App.confirmResetPreRelease()" class="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs">
          Yes, Reset to Pre-Release
        </button>
        <button type="button" onclick="App.closeModal()" class="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs">
          No, Cancel
        </button>
      </div>
    `);
  }

  async function confirmResetPreRelease() {
    return withActionLock('reset-prerelease', async () => {
      const keepSeed = Boolean(document.getElementById('prerelease-keep-seed')?.checked);
      const storesToClear = ['products', 'customers', 'invoices', 'warranties', 'purchases', 'sync_queue'];
      for (const s of storesToClear) {
        await DuttaSync.idbClear(s);
      }
      localStorage.removeItem('dutta_distributors_meta');

      state.shop = {
        ...state.shop,
        scrap_battery_stock: 0,
        last_backup_at: null
      };
      await DuttaSync.saveRecord('shop_settings', state.shop);

      if (keepSeed) {
        for (const p of SEED_PRODUCTS) {
          await DuttaSync.saveRecord('products', { ...p });
        }
      }

      clearCart();
      await loadAllFromIDB();
      applyShopHeader();
      updateNextInvoiceLabel();
      closeModal();
      renderAll();
      checkBackupReminder();
      updateStorageStatusBox();
      showToast('Database set to clean Pre-Release state!', 'success');
    });
  }

  function saveSupabaseCredentials() {
    const url = document.getElementById('set-sb-url').value;
    const key = document.getElementById('set-sb-key').value;
    DuttaSync.saveSupabaseConfig(url, key);
    updateSyncStatusUI();
    showToast('Supabase credentials saved!', 'success');
    syncWithCloud(true);
  }

  async function syncWithCloud(manual = false) {
    if (!DuttaSync.isSupabaseConfigured()) {
      if (manual) showToast('Configure Supabase URL & Key in Shop & Backup first.', 'warning');
      return;
    }
    if (!navigator.onLine) {
      if (manual) showToast('You are offline. Changes are saved locally in IndexedDB.', 'info');
      return;
    }
    try {
      await DuttaSync.pullFromSupabase();
      localStorage.setItem('dutta_last_cloud_sync', new Date().toISOString());
      await loadAllFromIDB();
      applyShopHeader();
      renderAll();
      checkBackupReminder();
      updateSyncStatusUI();
      if (manual) showToast('Cloud sync complete!', 'success');
    } catch (err) {
      if (manual) showToast('Sync error: ' + err.message, 'error');
    }
  }

  async function pushAllToCloud() {
    try {
      await DuttaSync.pushAllToSupabase();
      localStorage.setItem('dutta_last_cloud_sync', new Date().toISOString());
      checkBackupReminder();
      showToast('All local data pushed to Supabase!', 'success');
    } catch (err) {
      showToast('Push failed: ' + err.message, 'error');
    }
  }

  function updateSyncStatusUI() {
    const dot = document.getElementById('sync-dot');
    const lbl = document.getElementById('sync-label');
    if (!navigator.onLine) {
      dot.className = 'w-2 h-2 rounded-full bg-amber-400';
      lbl.textContent = 'Offline (IDB)';
    } else if (DuttaSync.isSupabaseConfigured()) {
      dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
      lbl.textContent = 'Cloud Synced';
    } else {
      dot.className = 'w-2 h-2 rounded-full bg-sky-400';
      lbl.textContent = 'Local Ready';
    }
  }

  // =========================================================================
  // MODAL & DOWNLOAD UTILITIES
  // =========================================================================
  function openModal(html) {
    document.getElementById('modal-content').innerHTML = html;
    document.getElementById('modal-backdrop').classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  function downloadFile(content, filename, mime) {
    try {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      setTimeout(() => {
        if (a.parentNode) a.parentNode.removeChild(a);
        URL.revokeObjectURL(url);
      }, 3000);
    } catch (err) {
      showToast('Download failed: ' + err.message, 'error');
    }
  }

  // Expose public API
  window.App = {
    navigate,
    renderProfitLoss,
    exportPnLExcel,
    printPnLPDF,
    exportPnLCSV,
    addToCart,
    updateCartItem,
    clearCart,
    selectCustomer,
    generateInvoice,
    openAddItemModal,
    handleSkuImageUpload,
    onAddCatChange,
    checkDuplicateSKU,
    submitNewItem,
    openStockInModal,
    renderGenericSupplierAutocomplete,
    openEditSkuModal,
    submitEditSku,
    toggleStockSort,
    clearStockDate,
    setStockPage,
    setStockPageSize,
    openStockSummaryModal,
    downloadStockExcel,
    printStockSummaryPDF,
    exportStockSummaryCSV,
    submitQuickStockIn,
    saveBulkPrices,
    selectDistItem,
    submitDistributorLog,
    openRecordPaymentModal,
    submitUdharPayment,
    confirmUdharPayment,
    cancelUdharConfirm,
    toggleKhataSort,
    clearKhataDate,
    setKhataPage,
    setKhataPageSize,
    openEditCustomerModal,
    submitEditCustomer,
    printCustomerLedger,
    openCustomerPdfModal,
    deleteKhataCustomer,
    confirmDeleteKhataCustomer,
    exportKhataExcel,
    printKhataPDF,
    exportKhataCSV,
    sendUdharWhatsApp,
    toggleInvoiceSort,
    markInvoicePaid,
    submitMarkInvoicePaid,
    cancelMarkInvoiceConfirm,
    confirmMarkInvoicePaid,
    openEditInvoiceModal,
    onEditInvSkuChange,
    updateEditInvItem,
    addEditInvItem,
    removeEditInvItem,
    recalcEditInvoiceSummary,
    submitEditInvoice,
    clearInvoiceDate,
    setInvoicePage,
    setInvoicePageSize,
    deleteInvoicePrompt,
    confirmDeleteInvoice,
    exportInvoicesExcel,
    printInvoicesPDF,
    openInvoiceModal,
    togglePrintSize,
    shareInvoiceWhatsApp,
    copyInvoiceText,
    toggleDirectorySort,
    clearDirectoryDate,
    setDirectoryPage,
    setDirectoryPageSize,
    openRegisterPartyModal,
    submitRegisterParty,
    openEditDistributorModal,
    submitEditDistributor,
    exportDirectoryExcel,
    printDirectoryPDF,
    exportDirectoryCSV,
    exportGSTCSV,
    saveShopProfile,
    lockPersistentStorage,
    exportBackupJSON,
    importBackupJSON,
    resetDatabaseToPreRelease,
    confirmResetPreRelease,
    saveSupabaseCredentials,
    syncWithCloud,
    pushAllToCloud,
    closeModal
  };

  document.addEventListener('DOMContentLoaded', init);
})();
