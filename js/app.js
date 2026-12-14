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
    stockSubView: 'cards',
    shop: { ...DEFAULT_SHOP },
    products: [],
    customers: [],
    invoices: [],
    warranties: [],
    purchases: [],
    cart: [],
    paymentMode: 'Cash',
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

  function fmtDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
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
      btn.classList.toggle('bg-amber-500', active);
      btn.classList.toggle('text-slate-900', active);
      btn.classList.toggle('text-slate-200', !active);
      btn.classList.toggle('hover:bg-slate-800', !active);
    });
    document.querySelectorAll('.mob-nav-btn').forEach((btn) => {
      const active = btn.dataset.nav === screenName;
      btn.classList.toggle('text-amber-400', active);
      btn.classList.toggle('font-bold', active);
      btn.classList.toggle('text-slate-400', !active);
    });

    if (screenName === 'settings') {
      populateSettingsForm();
      updateStorageStatusBox();
    }
    if (window.lucide) lucide.createIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setupEventListeners() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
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
          b.className = active
            ? 'pay-mode-btn px-2 py-2 rounded-xl border text-xs font-bold bg-slate-900 text-white border-slate-900'
            : 'pay-mode-btn px-2 py-2 rounded-xl border text-xs font-bold bg-white text-slate-700 border-slate-300';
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
    document.getElementById('stock-filter-search').addEventListener('input', renderStock);
    document.getElementById('stock-filter-category').addEventListener('change', renderStock);
    document.getElementById('khata-search').addEventListener('input', renderKhata);
    document.getElementById('invoice-search').addEventListener('input', renderInvoices);
    document.getElementById('invoice-status-filter').addEventListener('change', renderInvoices);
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
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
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
              <div class="text-[11px] text-slate-500">${fmtDate(inv.date_iso)} • ${esc(inv.payment_mode)}</div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-xs font-extrabold text-slate-900">${fmtINR(inv.net_payable)}</div>
              <span class="text-[10px] font-bold px-1.5 py-0.5 rounded ${inv.payment_status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${esc(inv.payment_status)}</span>
            </div>
          </div>
        `).join('')
      : `<div class="text-xs text-slate-400 py-4 text-center">No invoices on ${isToday ? 'today' : fmtDate(selectedDate)}.</div>`;
  }

  // =========================================================================
  // SCREEN 2: QUICK BILL (POS)
  // =========================================================================
  function getNextInvoiceNo() {
    const prefix = (state.shop.invoice_prefix || 'DE').toUpperCase();
    const num = state.invoices.length + 1;
    const year = new Date().getFullYear().toString().slice(-2);
    return `${prefix}-${year}-${String(num).padStart(4, '0')}`;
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

  async function generateInvoice() {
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
    const nowIso = new Date().toISOString();

    // Upsert Customer if phone is provided
    let customerId = null;
    if (finalPhone) {
      let cust = state.customers.find((c) => c.phone === finalPhone);
      if (!cust) {
        cust = {
          id: 'cust-' + finalPhone,
          name: finalName,
          phone: finalPhone,
          vehicle_no: rawVehicle,
          gstin: gstinCheck.value,
          total_billed: 0,
          total_paid: 0,
          balance_due: 0,
          payment_history: []
        };
      } else {
        cust.name = finalName;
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
  }

  // =========================================================================
  // SCREEN 3: STOCK & PRICE CONTROL
  // =========================================================================
  function renderStock() {
    const q = (document.getElementById('stock-filter-search').value || '').trim().toLowerCase();
    const cat = document.getElementById('stock-filter-category').value;

    const filtered = state.products.filter((p) => {
      if (cat !== 'ALL' && p.category !== cat) return false;
      if (!q) return true;
      return `${p.brand} ${p.model_name} ${p.size_spec} ${p.hsn}`.toLowerCase().includes(q);
    });

    // 1. Inventory Cards
    document.getElementById('stock-cards-grid').innerHTML = filtered.length
      ? filtered.map((p) => {
          const isLow = Number(p.stock) <= Number(p.min_alert);
          return `
            <div class="bg-white p-4 rounded-2xl border ${isLow ? 'border-amber-300 ring-1 ring-amber-200' : 'border-slate-200'} shadow-sm flex flex-col justify-between gap-3">
              <div>
                <div class="flex items-start justify-between gap-2">
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">${esc(p.category)}</span>
                  ${isLow ? '<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">LOW STOCK</span>' : ''}
                </div>
                <h3 class="font-bold text-slate-900 text-sm mt-2">${esc(p.brand)} ${esc(p.model_name)}</h3>
                <div class="text-xs text-slate-500">Size: <b>${esc(p.size_spec || '-')}</b> • HSN: ${esc(p.hsn)} • GST ${p.gst_rate}%</div>
              </div>
              <div class="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <div class="text-sm font-extrabold text-slate-900">${fmtINR(p.mrp)}</div>
                  <div class="text-[11px] ${isLow ? 'text-rose-600 font-bold' : 'text-emerald-700 font-semibold'}">In Stock: ${p.stock} (Min: ${p.min_alert})</div>
                </div>
                <button onclick="App.openStockInModal('${esc(p.id)}')" class="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-amber-500 hover:text-slate-900 text-white text-xs font-bold">
                  + Stock In
                </button>
              </div>
            </div>
          `;
        }).join('')
      : '<div class="col-span-full text-center py-8 text-slate-400 text-sm">No matching products found.</div>';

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
  }

  function getUniqueSuppliers() {
    const map = new Map();
    state.purchases.forEach((p) => {
      const name = (p.supplier_name || '').trim();
      if (!name) return;
      const key = name.toLowerCase();
      if (!map.has(key)) map.set(key, name);
    });
    return Array.from(map.values());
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
    const supplierRaw = document.getElementById('dist-supplier-name').value;
    const supCheck = validateCustomerName(supplierRaw);
    if (!supCheck.valid) {
      showToast('Distributor / Supplier Name: ' + supCheck.msg, 'error');
      return;
    }
    // Reuse canonical earlier supplier name if case-insensitive match exists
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
    if (checkDuplicateSKU()) return;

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
      warranty_months: parseInt(document.getElementById('add-warranty').value, 10) || 0
    };
    await DuttaSync.saveRecord('products', newProd);
    await loadAllFromIDB();
    closeModal();
    renderAll();
    showToast('New SKU added!', 'success');
  }

  function getStockSummaryRows(sortOrder = 'high-to-low') {
    const rows = state.products.map((p) => {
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
    } else {
      rows.sort((a, b) => b.qty - a.qty || (a.p.brand + a.p.model_name).localeCompare(b.p.brand + b.p.model_name));
    }
    return rows;
  }

  function buildStockReportHTML(sortOrder = 'high-to-low', forExcel = false) {
    const rows = getStockSummaryRows(sortOrder);
    const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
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
            <tr style="background:#0f172a; color:#ffffff;">
              <th style="padding:6px; text-align:left;">#</th>
              <th style="padding:6px; text-align:left;">Item / Variant</th>
              <th style="padding:6px; text-align:left;">Category</th>
              <th style="padding:6px; text-align:left;">HSN</th>
              <th style="padding:6px; text-align:right;">Buy ₹</th>
              <th style="padding:6px; text-align:right;">MRP ₹</th>
              <th style="padding:6px; text-align:right;">Stock</th>
              <th style="padding:6px; text-align:right;">Min</th>
              <th style="padding:6px; text-align:right;">MRP Val ₹</th>
              <th style="padding:6px; text-align:center;">Refill Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((r, i) => `
              <tr style="background:${r.rowBg}; border-bottom:1px solid #cbd5e1;">
                <td style="padding:5px;">${i + 1}</td>
                <td style="padding:5px;"><b>${esc(r.p.brand)} ${esc(r.p.model_name)}</b> ${r.p.size_spec ? '(' + esc(r.p.size_spec) + ')' : ''}</td>
                <td style="padding:5px;">${esc(r.p.category)}</td>
                <td style="padding:5px;">${esc(r.p.hsn)}</td>
                <td style="padding:5px; text-align:right;">${r.buy.toFixed(2)}</td>
                <td style="padding:5px; text-align:right;">${r.mrp.toFixed(2)}</td>
                <td style="padding:5px; text-align:right; font-weight:800; color:${r.badgeText};">${r.qty}</td>
                <td style="padding:5px; text-align:right;">${r.min}</td>
                <td style="padding:5px; text-align:right;">${r.mrpVal.toFixed(2)}</td>
                <td style="padding:5px; text-align:center;">
                  <span style="background:${r.badgeBg}; color:${r.badgeText}; padding:2px 6px; border-radius:4px; font-weight:700; font-size:10px;">${r.statusLabel}</span>
                </td>
              </tr>
            `).join('')}
            <tr style="background:#e2e8f0; font-weight:800; border-top:2px solid #0f172a;">
              <td colspan="6" style="padding:6px; text-align:right;">TOTAL (Scrap Batteries: ${state.shop.scrap_battery_stock || 0})</td>
              <td style="padding:6px; text-align:right;">${totalQty}</td>
              <td style="padding:6px;"></td>
              <td style="padding:6px; text-align:right;">${totalMrp.toFixed(2)}</td>
              <td style="padding:6px; text-align:center;">Buy Val: ${fmtINR(totalBuy)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function openStockSummaryModal(sortOrder = 'high-to-low') {
    if (state.products.length === 0) {
      showToast('No stock items to export.', 'warning');
      return;
    }
    const rows = getStockSummaryRows(sortOrder);
    const critCount = rows.filter((r) => r.level === 'critical').length;
    const lowCount = rows.filter((r) => r.level === 'low').length;
    const okCount = rows.filter((r) => r.level === 'healthy').length;
    const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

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

  function downloadStockExcel(sortOrder = 'high-to-low') {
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

  function printStockSummaryPDF(sortOrder = 'high-to-low') {
    document.getElementById('print-area').innerHTML = buildStockReportHTML(sortOrder, false);
    window.print();
  }

  function exportStockSummaryCSV(sortOrder = 'high-to-low') {
    if (state.products.length === 0) {
      showToast('No stock items to export.', 'warning');
      return;
    }
    const rowsData = getStockSummaryRows(sortOrder);
    const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const headers = ['Category', 'Brand', 'Model Name', 'Size / Variant', 'HSN', 'GST %', 'Buy Rate (INR)', 'MRP (INR)', 'Stock Qty', 'Min Alert', 'Buy Value (INR)', 'MRP Value (INR)', 'Refill Status'];
    let totalQty = 0, totalBuyVal = 0, totalMrpVal = 0;

    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = rowsData.map((r) => {
      totalQty += r.qty;
      totalBuyVal += r.buyVal;
      totalMrpVal += r.mrpVal;
      return [
        csvEsc(r.p.category),
        csvEsc(r.p.brand),
        csvEsc(r.p.model_name),
        csvEsc(r.p.size_spec),
        csvEsc(r.p.hsn),
        r.p.gst_rate,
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
      '"TOTAL"', `"Generated: ${nowStr}"`, '""', '""', '""', '', '', '',
      totalQty, '', totalBuyVal.toFixed(2), totalMrpVal.toFixed(2), `"Scrap Battery: ${state.shop.scrap_battery_stock || 0}"`
    ]);

    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    downloadFile(csv, `Dutta_Enterprise_Stock_Summary_${stamp}.csv`, 'text/csv;charset=utf-8');
    showToast('Stock & Price Summary CSV exported!', 'success');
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
  }

  // =========================================================================
  // SCREEN 4: CUSTOMER UDHAR KHATA
  // =========================================================================
  function renderKhata() {
    const q = (document.getElementById('khata-search').value || '').trim().toLowerCase();
    const list = state.customers.filter((c) => {
      if (!q) return true;
      return (c.name || '').toLowerCase().includes(q) || (c.phone || '').includes(q);
    });

    document.getElementById('khata-list').innerHTML = list.length
      ? list.map((c) => {
          const due = Number(c.balance_due || 0);
          return `
            <div class="bg-white p-4 rounded-2xl border ${due > 0 ? 'border-rose-200' : 'border-slate-200'} shadow-sm space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <h3 class="font-bold text-slate-900 text-sm sm:text-base">${esc(c.name)}</h3>
                  <div class="text-xs text-slate-500">${esc(c.phone)} ${c.vehicle_no ? '• ' + esc(c.vehicle_no) : ''}</div>
                </div>
                <span class="px-2.5 py-1 rounded-full text-xs font-extrabold ${due > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">
                  ${due > 0 ? 'Due: ' + fmtINR(due) : 'Settled'}
                </span>
              </div>
              <div class="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2.5 rounded-xl text-xs">
                <div><div class="text-[10px] text-slate-500">Total Billed</div><div class="font-bold">${fmtINR(c.total_billed)}</div></div>
                <div><div class="text-[10px] text-slate-500">Total Paid</div><div class="font-bold text-emerald-700">${fmtINR(c.total_paid)}</div></div>
                <div><div class="text-[10px] text-slate-500">Balance Due</div><div class="font-bold text-rose-600">${fmtINR(due)}</div></div>
              </div>
              <div class="flex flex-wrap gap-2">
                ${due > 0 ? `
                  <button onclick="App.openRecordPaymentModal('${esc(c.id)}')" class="flex-1 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">
                    Record Payment
                  </button>
                  <button onclick="App.sendUdharWhatsApp('${esc(c.id)}')" class="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1">
                    <i data-lucide="message-circle" class="w-3.5 h-3.5"></i> WhatsApp Reminder
                  </button>
                ` : '<div class="text-[11px] text-slate-400">No pending balance.</div>'}
              </div>
            </div>
          `;
        }).join('')
      : '<div class="col-span-full text-center py-8 text-slate-400 text-sm">No customer credit accounts found.</div>';
  }

  function openRecordPaymentModal(custId) {
    const c = state.customers.find((x) => x.id === custId);
    if (!c) return;
    openModal(`
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold text-slate-900">Record Udhar Payment</h2>
        <button onclick="App.closeModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg">&times;</button>
      </div>
      <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 mb-3 text-xs">
        <div class="font-bold text-slate-900">${esc(c.name)} (${esc(c.phone)})</div>
        <div class="text-rose-700 font-bold mt-0.5">Balance Due: ${fmtINR(c.balance_due)}</div>
      </div>
      <form onsubmit="App.submitUdharPayment(event, '${esc(c.id)}')" class="space-y-3">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Amount Received (₹) *</label>
          <input id="pay-amt" type="number" step="0.01" min="1" max="${c.balance_due}" required value="${c.balance_due}" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Payment Mode</label>
          <select id="pay-mode" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm">
            <option value="Cash">Cash</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
          </select>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">Save Payment</button>
      </form>
    `);
  }

  async function submitUdharPayment(e, custId) {
    e.preventDefault();
    const c = state.customers.find((x) => x.id === custId);
    if (!c) return;
    const amt = Math.min(Number(c.balance_due), Math.max(0, Number(document.getElementById('pay-amt').value) || 0));
    const mode = document.getElementById('pay-mode').value;

    c.total_paid = Number((Number(c.total_paid || 0) + amt).toFixed(2));
    c.balance_due = Number(Math.max(0, Number(c.balance_due || 0) - amt).toFixed(2));
    c.payment_history = [...(c.payment_history || []), { date: new Date().toISOString(), amount: amt, mode }];

    await DuttaSync.saveRecord('customers', c);

    // If balance is now 0, mark pending invoices for this customer as Paid
    if (c.balance_due === 0) {
      for (const inv of state.invoices) {
        if (inv.customer_id === c.id && inv.payment_status !== 'Paid') {
          inv.payment_status = 'Paid';
          inv.paid_amount = inv.net_payable;
          await DuttaSync.saveRecord('invoices', inv);
        }
      }
    }

    await loadAllFromIDB();
    closeModal();
    renderAll();
    showToast(`Recorded ${fmtINR(amt)} payment from ${c.name}`, 'success');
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
  function renderInvoices() {
    const q = (document.getElementById('invoice-search').value || '').trim().toLowerCase();
    const st = document.getElementById('invoice-status-filter').value;

    const list = state.invoices.filter((inv) => {
      if (st !== 'ALL' && inv.payment_status !== st) return false;
      if (!q) return true;
      return `${inv.invoice_no} ${inv.customer_name} ${inv.customer_phone} ${inv.vehicle_no}`.toLowerCase().includes(q);
    });

    document.getElementById('invoices-list').innerHTML = list.length
      ? list.map((inv) => `
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-extrabold text-slate-900 text-sm">${esc(inv.invoice_no)}</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${inv.payment_status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${esc(inv.payment_status)}</span>
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">${esc(inv.payment_mode)}</span>
              </div>
              <div class="text-xs text-slate-600 mt-1">${esc(inv.customer_name)} ${inv.customer_phone ? '• ' + esc(inv.customer_phone) : ''} ${inv.vehicle_no ? '• ' + esc(inv.vehicle_no) : ''}</div>
              <div class="text-[11px] text-slate-400">${fmtDate(inv.date_iso)} • ${(inv.items || []).length} item(s)</div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <div class="text-right mr-2">
                <div class="text-sm font-extrabold text-slate-900">${fmtINR(inv.net_payable)}</div>
              </div>
              ${inv.payment_status !== 'Paid' ? `
                <button onclick="App.markInvoicePaid('${esc(inv.id)}')" class="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Mark Paid</button>
              ` : ''}
              <button onclick="App.openInvoiceModal('${esc(inv.id)}')" class="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold">Open / Print</button>
              <button onclick="App.shareInvoiceWhatsApp('${esc(inv.id)}')" class="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold">WhatsApp</button>
              <button onclick="App.copyInvoiceText('${esc(inv.id)}')" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Copy Text</button>
            </div>
          </div>
        `).join('')
      : '<div class="text-center py-8 text-slate-400 text-sm bg-white rounded-2xl border border-slate-200">No invoices found.</div>';
  }

  async function markInvoicePaid(invId) {
    const inv = state.invoices.find((i) => i.id === invId);
    if (!inv) return;
    const unpaid = Math.max(0, Number(inv.net_payable) - Number(inv.paid_amount || 0));
    inv.payment_status = 'Paid';
    inv.paid_amount = inv.net_payable;
    await DuttaSync.saveRecord('invoices', inv);

    if (inv.customer_id && unpaid > 0) {
      const cust = state.customers.find((c) => c.id === inv.customer_id);
      if (cust) {
        cust.total_paid = Number((Number(cust.total_paid || 0) + unpaid).toFixed(2));
        cust.balance_due = Number(Math.max(0, Number(cust.balance_due || 0) - unpaid).toFixed(2));
        await DuttaSync.saveRecord('customers', cust);
      }
    }
    await loadAllFromIDB();
    renderAll();
    showToast(`${inv.invoice_no} marked as Paid!`, 'success');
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
    if (state.invoices.length === 0) {
      showToast('No invoices to export.', 'warning');
      return;
    }
    const headers = ['Invoice No', 'Date', 'Customer Name', 'Phone', 'Buyer GSTIN', 'Taxable Value', 'CGST', 'SGST', 'IGST', 'Old Battery Deduction', 'Net Payable', 'Payment Mode', 'Status'];
    const rows = state.invoices.map((inv) => [
      inv.invoice_no,
      (inv.date_iso || '').slice(0, 10),
      `"${(inv.customer_name || '').replace(/"/g, '""')}"`,
      inv.customer_phone || '',
      inv.buyer_gstin || '',
      inv.taxable_total,
      inv.cgst_total,
      inv.sgst_total,
      inv.igst_total,
      inv.old_battery_deduction || 0,
      inv.net_payable,
      inv.payment_mode,
      inv.payment_status
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadFile(csv, `Dutta_Enterprise_GST_Register_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
    showToast('GST CSV exported!', 'success');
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

  function checkBackupReminder() {
    const last = state.shop.last_backup_at ? new Date(state.shop.last_backup_at).getTime() : 0;
    const newBills = state.invoices.filter((inv) => new Date(inv.date_iso).getTime() > last).length;
    const banner = document.getElementById('backup-reminder-banner');
    if (newBills > 0) {
      document.getElementById('backup-reminder-text').textContent = `Daily Backup Reminder: ${newBills} new bill${newBills === 1 ? '' : 's'} created since your last JSON backup.`;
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
      await loadAllFromIDB();
      applyShopHeader();
      renderAll();
      updateSyncStatusUI();
      if (manual) showToast('Cloud sync complete!', 'success');
    } catch (err) {
      if (manual) showToast('Sync error: ' + err.message, 'error');
    }
  }

  async function pushAllToCloud() {
    try {
      await DuttaSync.pushAllToSupabase();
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
    sendUdharWhatsApp,
    markInvoicePaid,
    openInvoiceModal,
    togglePrintSize,
    shareInvoiceWhatsApp,
    copyInvoiceText,
    exportGSTCSV,
    saveShopProfile,
    lockPersistentStorage,
    exportBackupJSON,
    importBackupJSON,
    saveSupabaseCredentials,
    syncWithCloud,
    pushAllToCloud,
    closeModal
  };

  document.addEventListener('DOMContentLoaded', init);
})();
