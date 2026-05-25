/**
 * InvoiceCraft - Core Application Logic
 */

// --- Constants & Config ---
const STORAGE_KEY = 'invoice_craft_data';
const THEME_KEY = 'invoice_craft_theme';
const HISTORY_KEY = 'invoice_craft_history';
const USERS_KEY = 'invoice_craft_users';
const SESSION_KEY = 'invoice_craft_session';

const CURRENCIES = {
  USD: { symbol: '$', code: 'USD' },
  EUR: { symbol: '€', code: 'EUR' },
  GBP: { symbol: '£', code: 'GBP' },
  INR: { symbol: '₹', code: 'INR' },
  JPY: { symbol: '¥', code: 'JPY' },
  CAD: { symbol: 'C$', code: 'CAD' },
  AUD: { symbol: 'A$', code: 'AUD' }
};

// Default Date calculations (Today and Net 30)
const today = new Date();
const net30 = new Date(today);
net30.setDate(today.getDate() + 30);

const formatDateForInput = (date) => {
  return date.toISOString().split('T')[0];
};

// --- Initial Default Sample Data ---
const defaultData = {
  invoiceNo: 'INV-2026-001',
  currency: 'INR',
  dateIssue: formatDateForInput(today),
  dateDue: formatDateForInput(net30),
  senderName: 'Pixel Perfect Agency',
  senderEmail: 'billing@pixelperfect.io',
  senderPhone: '+91 98765 43210',
  senderAddress: '404 Grid Circle, Sector 62\nNoida, UP 201301',
  clientName: 'Nebula Stream Pvt. Ltd.',
  clientEmail: 'accounts@nebulastream.in',
  clientPhone: '+91 91234 56789',
  clientAddress: '100 Galaxy Way, Block C, HITEC City\nHyderabad, TG 500081',
  items: [
    { id: '1', description: 'UI/UX Interface Design - Phase 1 (Mobile App)', qty: 1, rate: 150000.00 },
    { id: '2', description: 'Frontend Implementation (React & Tailwind CSS)', qty: 45, rate: 2500.00 },
    { id: '3', description: 'Cloud Deployment & DevOps Integration', qty: 12, rate: 4500.00 }
  ],
  discountRate: 5,
  taxRate: 18.0, // GST in India is typically 18%
  paymentTerms: 'Net 30',
  paymentInstructions: 'Bank: HDFC Bank Ltd.\nIFSC: HDFC0001234\nAccount: 50100239485716\nBranch: Sector 62, Noida',
  invoiceNotes: 'Thank you for your business. It is a pleasure working with you!',
  selectedTemplate: 'modern',
  accentColor: '#6366f1',
  logoDataUrl: '',
  showHistory: true
};

// --- App State ---
let state = {};
let history = [];

// --- DOM Elements ---
const dom = {
  themeToggleBtn: document.getElementById('themeToggleBtn'),
  templateSelect: document.getElementById('templateSelect'),
  colorPicker: document.getElementById('colorPicker'),
  printBtn: document.getElementById('printBtn'),
  resetBtn: document.getElementById('resetBtn'),
  
  // Form Inputs
  invoiceNo: document.getElementById('invoiceNo'),
  currencySelect: document.getElementById('currencySelect'),
  dateIssue: document.getElementById('dateIssue'),
  dateDue: document.getElementById('dateDue'),
  senderName: document.getElementById('senderName'),
  senderEmail: document.getElementById('senderEmail'),
  senderPhone: document.getElementById('senderPhone'),
  senderAddress: document.getElementById('senderAddress'),
  clientName: document.getElementById('clientName'),
  clientEmail: document.getElementById('clientEmail'),
  clientPhone: document.getElementById('clientPhone'),
  clientAddress: document.getElementById('clientAddress'),
  
  itemsContainer: document.getElementById('itemsContainer'),
  addItemBtn: document.getElementById('addItemBtn'),
  
  discountRate: document.getElementById('discountRate'),
  taxRate: document.getElementById('taxRate'),
  paymentTerms: document.getElementById('paymentTerms'),
  paymentInstructions: document.getElementById('paymentInstructions'),
  invoiceNotes: document.getElementById('invoiceNotes'),
  logoInput: document.getElementById('logoInput'),
  logoUploadBtn: document.getElementById('logoUploadBtn'),
  logoRemoveBtn: document.getElementById('logoRemoveBtn'),
  saveBtn: document.getElementById('saveBtn'),
  newInvoiceBtn: document.getElementById('newInvoiceBtn'),
  historyContainer: document.getElementById('historyContainer'),
  historyToggleBtn: document.getElementById('historyToggleBtn'),
  historySection: document.getElementById('historySection'),
  
  // Auth Elements
  authOverlay: document.getElementById('authOverlay'),
  appContainer: document.getElementById('appContainer'),
  tabLogin: document.getElementById('tabLogin'),
  tabRegister: document.getElementById('tabRegister'),
  loginForm: document.getElementById('loginForm'),
  registerForm: document.getElementById('registerForm'),
  loginEmail: document.getElementById('loginEmail'),
  loginPassword: document.getElementById('loginPassword'),
  registerName: document.getElementById('registerName'),
  registerEmail: document.getElementById('registerEmail'),
  registerPassword: document.getElementById('registerPassword'),
  registerConfirmPassword: document.getElementById('registerConfirmPassword'),
  loginError: document.getElementById('loginError'),
  registerError: document.getElementById('registerError'),
  registerSuccess: document.getElementById('registerSuccess'),
  logoutBtn: document.getElementById('logoutBtn'),
  
  // Profile Elements
  profileBtn: document.getElementById('profileBtn'),
  profileAvatarHeader: document.getElementById('profileAvatarHeader'),
  profileModal: document.getElementById('profileModal'),
  closeProfileBtn: document.getElementById('closeProfileBtn'),
  avatarInput: document.getElementById('avatarInput'),
  avatarUploadBtn: document.getElementById('avatarUploadBtn'),
  avatarRemoveBtn: document.getElementById('avatarRemoveBtn'),
  avatarPreview: document.getElementById('avatarPreview'),
  avatarPlaceholder: document.getElementById('avatarPlaceholder'),
  profileDetailsForm: document.getElementById('profileDetailsForm'),
  profileName: document.getElementById('profileName'),
  profileEmail: document.getElementById('profileEmail'),
  profileDetailsError: document.getElementById('profileDetailsError'),
  profileDetailsSuccess: document.getElementById('profileDetailsSuccess'),
  profilePasswordForm: document.getElementById('profilePasswordForm'),
  currentPassword: document.getElementById('currentPassword'),
  newPassword: document.getElementById('newPassword'),
  confirmNewPassword: document.getElementById('confirmNewPassword'),
  profilePasswordError: document.getElementById('profilePasswordError'),
  profilePasswordSuccess: document.getElementById('profilePasswordSuccess'),
  
  // Preview
  invoiceSheet: document.getElementById('invoiceSheet'),
  
  // Mobile Navigation
  mobileNav: document.getElementById('mobileNav'),
  mobileNavEdit: document.getElementById('mobileNavEdit'),
  mobileNavPreview: document.getElementById('mobileNavPreview'),
  editorPanel: document.querySelector('.editor-panel'),
  previewPanel: document.querySelector('.preview-panel')
};

// --- Initialization ---
function init() {
  loadThemePreference();
  loadData();
  loadHistory();
  initCustomDropdowns();
  setupEventListeners();
  setupClickAnimations();
  checkSession();
  renderAll();
  handleResponsiveness();
}

// --- Data & Persistence ---
function loadData() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      state = { ...defaultData, ...JSON.parse(stored) };
    } catch (e) {
      state = { ...defaultData };
    }
  } else {
    state = { ...defaultData };
  }
  
  // Populate form controls from state
  dom.invoiceNo.value = state.invoiceNo;
  dom.currencySelect.value = state.currency;
  dom.dateIssue.value = state.dateIssue;
  dom.dateDue.value = state.dateDue;
  dom.senderName.value = state.senderName;
  dom.senderEmail.value = state.senderEmail;
  dom.senderPhone.value = state.senderPhone;
  dom.senderAddress.value = state.senderAddress;
  dom.clientName.value = state.clientName;
  dom.clientEmail.value = state.clientEmail;
  dom.clientPhone.value = state.clientPhone;
  dom.clientAddress.value = state.clientAddress;
  dom.discountRate.value = state.discountRate;
  dom.taxRate.value = state.taxRate;
  dom.paymentTerms.value = state.paymentTerms;
  dom.paymentInstructions.value = state.paymentInstructions;
  dom.invoiceNotes.value = state.invoiceNotes;
  dom.templateSelect.value = state.selectedTemplate;
  dom.colorPicker.value = state.accentColor;
  
  // Set Custom Accent Color CSS Property
  setAccentColor(state.accentColor);
  
  // Show or hide logo remove button
  if (state.logoDataUrl) {
    dom.logoRemoveBtn.style.display = 'inline-block';
  } else {
    dom.logoRemoveBtn.style.display = 'none';
  }
  
  // Set history visibility
  if (state.showHistory === undefined) state.showHistory = true;
  updateHistoryVisibility();
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// --- Theme Management ---
function loadThemePreference() {
  const theme = localStorage.getItem(THEME_KEY) || 'dark';
  document.documentElement.setAttribute('data-theme', theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(THEME_KEY, next);
}

// --- Accent Color Management ---
function setAccentColor(color) {
  document.documentElement.style.setProperty('--accent-color', color);
  
  // Calculate slightly darker shade for hover
  const hoverColor = adjustColorBrightness(color, -20);
  document.documentElement.style.setProperty('--accent-color-hover', hoverColor);
  
  // Transparent alpha variant
  const alphaColor = color + '1a'; // 10% opacity in hex
  document.documentElement.style.setProperty('--accent-color-alpha', alphaColor);
}

function adjustColorBrightness(hex, percent) {
  let num = parseInt(hex.replace('#',''), 16),
  amt = Math.round(2.55 * percent),
  R = (num >> 16) + amt,
  G = (num >> 8 & 0x00FF) + amt,
  B = (num & 0x0000FF) + amt;
  return '#' + (0x1000000 + (R<255?R<0?0:R:255)*0x10000 + (G<255?G<0?0:G:255)*0x100 + (B<255?B<0?0:B:255)).toString(16).slice(1);
}

// --- Event Listeners Setup ---
function setupEventListeners() {
  // Theme Toggle
  dom.themeToggleBtn.addEventListener('click', toggleTheme);
  
  // Template Selector
  dom.templateSelect.addEventListener('change', (e) => {
    state.selectedTemplate = e.target.value;
    saveData();
    renderPreview();
  });
  
  // Color Picker
  dom.colorPicker.addEventListener('input', (e) => {
    state.accentColor = e.target.value;
    setAccentColor(state.accentColor);
    saveData();
  });
  
  // Live Form Sync Inputs
  const syncFields = [
    'invoiceNo', 'currencySelect', 'dateIssue', 'dateDue',
    'senderName', 'senderEmail', 'senderPhone', 'senderAddress',
    'clientName', 'clientEmail', 'clientPhone', 'clientAddress',
    'discountRate', 'taxRate', 'paymentTerms', 'paymentInstructions', 'invoiceNotes'
  ];
  
  syncFields.forEach(field => {
    const el = dom[field];
    if (el) {
      el.addEventListener('input', (e) => {
        let value = e.target.value;
        if (field === 'currencySelect') {
          state.currency = value;
        } else if (field === 'discountRate' || field === 'taxRate') {
          state[field] = parseFloat(value) || 0;
        } else {
          state[field] = value;
        }
        saveData();
        renderPreview();
      });
    }
  });
  
  // Add Line Item
  dom.addItemBtn.addEventListener('click', () => {
    const newItem = {
      id: Date.now().toString(),
      description: '',
      qty: 1,
      rate: 0.00
    };
    state.items.push(newItem);
    saveData();
    renderItemsEditor();
    renderPreview();
  });
  
  // Print / Save PDF
  dom.printBtn.addEventListener('click', () => {
    window.print();
  });
  
  // Reset Defaults Handle
  dom.resetBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all data? This will load the default Indian Rupee settings.')) {
      localStorage.removeItem(STORAGE_KEY);
      loadData();
      renderAll();
    }
  });
  
  // Logo Upload Trigger
  dom.logoUploadBtn.addEventListener('click', () => {
    dom.logoInput.click();
  });
  
  // Logo Upload Handle
  dom.logoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        state.logoDataUrl = event.target.result;
        dom.logoRemoveBtn.style.display = 'inline-block';
        saveData();
        renderPreview();
      };
      reader.readAsDataURL(file);
    }
  });
  
  // Logo Remove Handle
  dom.logoRemoveBtn.addEventListener('click', () => {
    state.logoDataUrl = '';
    dom.logoInput.value = '';
    dom.logoRemoveBtn.style.display = 'none';
    saveData();
    renderPreview();
  });
  
  // Save current invoice
  dom.saveBtn.addEventListener('click', saveCurrentInvoice);
  
  // Start new invoice
  dom.newInvoiceBtn.addEventListener('click', startNewInvoice);
  
  // Toggle History Panel
  dom.historyToggleBtn.addEventListener('click', () => {
    state.showHistory = !state.showHistory;
    saveData();
    updateHistoryVisibility();
  });
  
  // Switch to Login Tab
  dom.tabLogin.addEventListener('click', () => {
    dom.tabLogin.classList.add('active');
    dom.tabRegister.classList.remove('active');
    dom.loginForm.style.display = 'flex';
    dom.registerForm.style.display = 'none';
    dom.loginError.style.display = 'none';
    dom.registerError.style.display = 'none';
    dom.registerSuccess.style.display = 'none';
  });

  // Switch to Register Tab
  dom.tabRegister.addEventListener('click', () => {
    dom.tabRegister.classList.add('active');
    dom.tabLogin.classList.remove('active');
    dom.registerForm.style.display = 'flex';
    dom.loginForm.style.display = 'none';
    dom.loginError.style.display = 'none';
    dom.registerError.style.display = 'none';
    dom.registerSuccess.style.display = 'none';
  });

  // Register Form Submit
  dom.registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    dom.registerError.style.display = 'none';
    dom.registerSuccess.style.display = 'none';

    const name = dom.registerName.value.trim();
    const email = dom.registerEmail.value.trim().toLowerCase();
    const password = dom.registerPassword.value;
    const confirmPassword = dom.registerConfirmPassword.value;

    if (!name) {
      showRegisterError('Full Name is required.');
      return;
    }
    if (!validateEmail(email)) {
      showRegisterError('Please enter a valid email address.');
      return;
    }
    if (!validatePassword(password)) {
      showRegisterError('Password must be at least 6 characters and contain both letters and numbers.');
      return;
    }
    if (password !== confirmPassword) {
      showRegisterError('Passwords do not match.');
      return;
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    if (users.some(u => u.email === email)) {
      showRegisterError('An account with this email already exists.');
      return;
    }

    const hashedPassword = await hashPassword(password);
    users.push({ name, email, password: hashedPassword });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    dom.registerName.value = '';
    dom.registerEmail.value = '';
    dom.registerPassword.value = '';
    dom.registerConfirmPassword.value = '';

    dom.registerSuccess.style.display = 'block';

    setTimeout(() => {
      dom.tabLogin.click();
    }, 1500);
  });

  // Login Form Submit
  dom.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    dom.loginError.style.display = 'none';

    const email = dom.loginEmail.value.trim().toLowerCase();
    const password = dom.loginPassword.value;

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const foundUser = users.find(u => u.email === email);

    if (!foundUser) {
      showLoginError('Invalid email or password.');
      return;
    }

    const hashedPassword = await hashPassword(password);
    if (foundUser.password !== hashedPassword) {
      showLoginError('Invalid email or password.');
      return;
    }

    sessionStorage.setItem(SESSION_KEY, email);
    dom.loginEmail.value = '';
    dom.loginPassword.value = '';
    checkSession();
  });

  // Logout Click
  dom.logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem(SESSION_KEY);
    checkSession();
  });
  
  // Profile Settings Toggle Modal
  dom.profileBtn.addEventListener('click', openProfileModal);
  dom.closeProfileBtn.addEventListener('click', closeProfileModal);
  
  // Close modal when clicking outside
  window.addEventListener('click', (e) => {
    if (e.target === dom.profileModal) {
      closeProfileModal();
    }
  });

  // Avatar Upload Events
  dom.avatarUploadBtn.addEventListener('click', () => dom.avatarInput.click());
  dom.avatarInput.addEventListener('change', handleAvatarUpload);
  dom.avatarRemoveBtn.addEventListener('click', handleAvatarRemove);

  // Profile Details Form Submit
  dom.profileDetailsForm.addEventListener('submit', handleProfileDetailsSubmit);

  // Profile Password Form Submit
  dom.profilePasswordForm.addEventListener('submit', handleProfilePasswordSubmit);
  
  // Mobile Tab Navigation Listeners
  dom.mobileNavEdit.addEventListener('click', () => {
    dom.mobileNavEdit.classList.add('active');
    dom.mobileNavPreview.classList.remove('active');
    handleResponsiveness();
  });
  
  dom.mobileNavPreview.addEventListener('click', () => {
    dom.mobileNavPreview.classList.add('active');
    dom.mobileNavEdit.classList.remove('active');
    handleResponsiveness();
  });
  
  // Window Resize Listener for Viewport Responsiveness
  window.addEventListener('resize', handleResponsiveness);
}

// --- Dynamic Line Items Editor ---
function renderItemsEditor() {
  dom.itemsContainer.innerHTML = '';
  
  if (state.items.length === 0) {
    dom.itemsContainer.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted); text-align: center; padding: 1rem;">No items added yet. Click 'Add Item' to start.</p>`;
    return;
  }
  
  state.items.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'item-row';
    row.dataset.id = item.id;
    
    row.innerHTML = `
      <input type="text" class="item-desc" placeholder="Item description..." value="${escapeHtml(item.description)}">
      <input type="number" class="item-qty" min="1" step="1" placeholder="Qty" value="${item.qty}">
      <input type="number" class="item-rate" min="0" step="0.01" placeholder="Rate" value="${item.rate}">
      <button class="btn-danger-link remove-item-btn" title="Remove Item"><i class="fa-solid fa-trash-can"></i></button>
    `;
    
    // Attach event listeners to fields in this item row
    const descInput = row.querySelector('.item-desc');
    const qtyInput = row.querySelector('.item-qty');
    const rateInput = row.querySelector('.item-rate');
    const removeBtn = row.querySelector('.remove-item-btn');
    
    descInput.addEventListener('input', (e) => {
      item.description = e.target.value;
      saveData();
      renderPreview();
    });
    
    qtyInput.addEventListener('input', (e) => {
      item.qty = parseInt(e.target.value) || 0;
      saveData();
      renderPreview();
    });
    
    rateInput.addEventListener('input', (e) => {
      item.rate = parseFloat(e.target.value) || 0;
      saveData();
      renderPreview();
    });
    
    removeBtn.addEventListener('click', () => {
      state.items.splice(index, 1);
      saveData();
      renderItemsEditor();
      renderPreview();
    });
    
    dom.itemsContainer.appendChild(row);
  });
}

// --- Math Calculation Calculations ---
function calculateTotals() {
  const currencyInfo = CURRENCIES[state.currency] || CURRENCIES.USD;
  const symbol = currencyInfo.symbol;
  
  let subtotal = 0;
  const itemsWithTotals = state.items.map(item => {
    const total = item.qty * item.rate;
    subtotal += total;
    return { ...item, total };
  });
  
  const discountAmount = subtotal * (state.discountRate / 100);
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * (state.taxRate / 100);
  const grandTotal = taxableAmount + taxAmount;
  
  return {
    symbol,
    items: itemsWithTotals,
    subtotal: subtotal.toFixed(2),
    discountAmount: discountAmount.toFixed(2),
    taxableAmount: taxableAmount.toFixed(2),
    taxAmount: taxAmount.toFixed(2),
    grandTotal: grandTotal.toFixed(2)
  };
}

// --- Live Preview Renderer ---
function renderPreview() {
  const totals = calculateTotals();
  const templateClass = `template-${state.selectedTemplate}`;
  
  // Set sheet wrapper styles
  dom.invoiceSheet.className = `invoice-sheet ${templateClass}`;
  
  // Build interior template
  const templateBuilder = {
    modern: buildModernTemplate,
    corporate: buildCorporateTemplate,
    creative: buildCreativeTemplate,
    bold: buildBoldTemplate,
    ledger: buildLedgerTemplate,
    glassmorphism: buildModernTemplate,
    retro: buildLedgerTemplate,
    royal: buildCorporateTemplate,
    startup: buildModernTemplate,
    aerogrid: buildLedgerTemplate,
    splitsimple: buildModernTemplate,
    leftstripe: buildModernTemplate,
    signature: buildModernTemplate,
    compact: buildModernTemplate,
    vintage: buildLedgerTemplate,
    moderngrid: buildModernTemplate,
    dotted: buildModernTemplate,
    borderless: buildModernTemplate,
    creativefreelancer: buildModernTemplate
  };
  
  const htmlGenerator = templateBuilder[state.selectedTemplate] || buildModernTemplate;
  dom.invoiceSheet.innerHTML = htmlGenerator(totals);
}

function renderAll() {
  renderItemsEditor();
  renderPreview();
  renderHistoryList();
  syncCustomDropdowns();
}

// --- Invoice History Management Functions ---
function loadHistory() {
  const stored = localStorage.getItem(HISTORY_KEY);
  if (stored) {
    try {
      history = JSON.parse(stored);
    } catch (e) {
      history = [];
    }
  } else {
    history = [];
  }
}

function saveHistory() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

function renderHistoryList() {
  dom.historyContainer.innerHTML = '';
  if (history.length === 0) {
    dom.historyContainer.innerHTML = `<p style="font-size: 0.75rem; color: var(--text-muted); text-align: center; padding: 0.5rem 0; font-style: italic;">No saved invoices in history.</p>`;
    return;
  }
  
  history.forEach(inv => {
    const isActive = inv.invoiceNo === state.invoiceNo;
    const item = document.createElement('div');
    item.className = `history-item ${isActive ? 'active' : ''}`;
    
    item.innerHTML = `
      <div class="history-item-details">
        <span class="history-item-no">${escapeHtml(inv.invoiceNo)}</span>
        <span class="history-item-meta">${escapeHtml(inv.clientName || 'No Client')} • ${inv.grandTotal}</span>
      </div>
      <div class="history-item-actions">
        <button class="btn-danger-link delete-hist-btn" title="Delete Saved Invoice" style="padding: 3px;"><i class="fa-solid fa-trash-can" style="font-size: 0.75rem;"></i></button>
      </div>
    `;
    
    // Click on item loads it
    item.addEventListener('click', (e) => {
      if (e.target.closest('.delete-hist-btn')) return;
      loadInvoiceFromHistory(inv.invoiceNo);
    });
    
    // Click on delete
    item.querySelector('.delete-hist-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      if (confirm(`Delete invoice ${inv.invoiceNo} from history?`)) {
        deleteInvoiceFromHistory(inv.invoiceNo);
      }
    });
    
    dom.historyContainer.appendChild(item);
  });
}

function updateHistoryVisibility() {
  if (state.showHistory) {
    dom.historySection.style.display = 'block';
    dom.historyToggleBtn.classList.add('active');
  } else {
    dom.historySection.style.display = 'none';
    dom.historyToggleBtn.classList.remove('active');
  }
}

function handleResponsiveness() {
  if (window.innerWidth <= 768) {
    if (dom.mobileNavEdit.classList.contains('active')) {
      dom.editorPanel.classList.remove('hidden');
      dom.previewPanel.classList.add('hidden');
    } else if (dom.mobileNavPreview.classList.contains('active')) {
      dom.previewPanel.classList.remove('hidden');
      dom.editorPanel.classList.add('hidden');
    } else {
      dom.mobileNavEdit.classList.add('active');
      dom.mobileNavPreview.classList.remove('active');
      dom.editorPanel.classList.remove('hidden');
      dom.previewPanel.classList.add('hidden');
    }
  } else {
    dom.editorPanel.classList.remove('hidden');
    dom.previewPanel.classList.remove('hidden');
  }
}

function saveCurrentInvoice() {
  const totals = calculateTotals();
  const summary = {
    invoiceNo: state.invoiceNo,
    clientName: state.clientName,
    grandTotal: `${totals.symbol}${totals.grandTotal}`,
    timestamp: Date.now(),
    data: JSON.parse(JSON.stringify(state))
  };
  
  const existingIndex = history.findIndex(inv => inv.invoiceNo === state.invoiceNo);
  if (existingIndex > -1) {
    history[existingIndex] = summary;
  } else {
    history.push(summary);
  }
  
  saveHistory();
  renderHistoryList();
  alert(`Invoice ${state.invoiceNo} successfully saved to history!`);
}

function loadInvoiceFromHistory(invoiceNo) {
  const found = history.find(inv => inv.invoiceNo === invoiceNo);
  if (found) {
    state = JSON.parse(JSON.stringify(found.data));
    saveData();
    
    // Update input values
    dom.invoiceNo.value = state.invoiceNo;
    dom.currencySelect.value = state.currency;
    dom.dateIssue.value = state.dateIssue;
    dom.dateDue.value = state.dateDue;
    dom.senderName.value = state.senderName;
    dom.senderEmail.value = state.senderEmail;
    dom.senderPhone.value = state.senderPhone;
    dom.senderAddress.value = state.senderAddress;
    dom.clientName.value = state.clientName;
    dom.clientEmail.value = state.clientEmail;
    dom.clientPhone.value = state.clientPhone;
    dom.clientAddress.value = state.clientAddress;
    dom.discountRate.value = state.discountRate;
    dom.taxRate.value = state.taxRate;
    dom.paymentTerms.value = state.paymentTerms;
    dom.paymentInstructions.value = state.paymentInstructions;
    dom.invoiceNotes.value = state.invoiceNotes;
    dom.templateSelect.value = state.selectedTemplate;
    dom.colorPicker.value = state.accentColor;
    
    setAccentColor(state.accentColor);
    
    if (state.logoDataUrl) {
      dom.logoRemoveBtn.style.display = 'inline-block';
    } else {
      dom.logoRemoveBtn.style.display = 'none';
    }
    
    renderAll();
  }
}

function deleteInvoiceFromHistory(invoiceNo) {
  history = history.filter(inv => inv.invoiceNo !== invoiceNo);
  saveHistory();
  renderHistoryList();
}

function startNewInvoice() {
  // Find highest invoice number in history and increment
  let nextInvoiceNo = 'INV-2026-001';
  if (history.length > 0) {
    let maxNum = 0;
    history.forEach(inv => {
      const match = inv.invoiceNo.match(/\d+$/);
      if (match) {
        const num = parseInt(match[0]);
        if (num > maxNum) maxNum = num;
      }
    });
    if (maxNum > 0) {
      const nextNumStr = (maxNum + 1).toString();
      const padLength = Math.max(3, nextNumStr.length);
      const paddedNum = nextNumStr.padStart(padLength, '0');
      const lastInvoiceNo = history[history.length - 1].invoiceNo;
      nextInvoiceNo = lastInvoiceNo.replace(/\d+$/, paddedNum);
    }
  }
  
  // Clean new invoice state, keep general configurations
  state.invoiceNo = nextInvoiceNo;
  state.clientName = '';
  state.clientEmail = '';
  state.clientPhone = '';
  state.clientAddress = '';
  state.items = [{ id: Date.now().toString(), description: '', qty: 1, rate: 0.00 }];
  
  const newIssue = new Date();
  const newDue = new Date(newIssue);
  newDue.setDate(newIssue.getDate() + 30);
  state.dateIssue = formatDateForInput(newIssue);
  state.dateDue = formatDateForInput(newDue);
  
  saveData();
  
  // Set inputs
  dom.invoiceNo.value = state.invoiceNo;
  dom.clientName.value = '';
  dom.clientEmail.value = '';
  dom.clientPhone.value = '';
  dom.clientAddress.value = '';
  dom.dateIssue.value = state.dateIssue;
  dom.dateDue.value = state.dateDue;
  
  renderAll();
}

// --- Template HTML Generators ---

function buildModernTemplate(totals) {
  return `
    <div style="flex: 1;">
      <!-- Header Banner -->
      <div class="invoice-header inv-flex-between">
        <div class="logo-container">
          ${state.logoDataUrl ? `<img src="${state.logoDataUrl}" class="inv-logo" alt="Logo">` : ''}
          <h2 style="${state.logoDataUrl ? 'font-size: 16px; margin-top: 5px;' : ''}">${escapeHtml(state.senderName || 'Your Business')}</h2>
          <p>${escapeHtml(state.senderEmail || '')} ${state.senderPhone ? '| ' + escapeHtml(state.senderPhone) : ''}</p>
        </div>
        <div class="invoice-title">
          <h3>INVOICE</h3>
          <p><span class="inv-meta-label">Invoice No:</span> <strong class="inv-meta-value">${escapeHtml(state.invoiceNo)}</strong></p>
        </div>
      </div>

      <!-- Parties and Info Metadata -->
      <div class="inv-grid-2" style="margin-bottom: 2rem;">
        <div>
          <span class="inv-meta-label">Billed From</span>
          <p style="font-weight: 700; color: #0f172a; margin-bottom: 5px;">${escapeHtml(state.senderName || 'Your Business')}</p>
          <p style="color: #64748b; white-space: pre-line; font-size: 13px;">${escapeHtml(state.senderAddress || '')}</p>
        </div>
        <div>
          <span class="inv-meta-label">Billed To</span>
          <p style="font-weight: 700; color: #0f172a; margin-bottom: 5px;">${escapeHtml(state.clientName || 'Client Name')}</p>
          <p style="color: #64748b; white-space: pre-line; font-size: 13px;">${escapeHtml(state.clientAddress || '')}</p>
          ${state.clientEmail ? `<p style="font-size: 13px; color: #64748b; margin-top: 5px;"><i class="fa-regular fa-envelope"></i> ${escapeHtml(state.clientEmail)}</p>` : ''}
        </div>
      </div>

      <div class="inv-grid-2" style="border-top: 1px solid #f1f5f9; border-bottom: 1px solid #f1f5f9; padding: 1rem 0; margin-bottom: 2rem;">
        <div>
          <span class="inv-meta-label">Date of Issue</span>
          <span class="inv-meta-value">${formatDateDisplay(state.dateIssue)}</span>
        </div>
        <div>
          <span class="inv-meta-label">Due Date</span>
          <span class="inv-meta-value" style="font-weight: 700; color: var(--accent-color);">${formatDateDisplay(state.dateDue)}</span>
        </div>
      </div>

      <!-- Line Items Table -->
      <table class="inv-table">
        <thead>
          <tr>
            <th class="col-desc">Description</th>
            <th class="col-qty">Qty</th>
            <th class="col-rate">Rate</th>
            <th class="col-total">Total</th>
          </tr>
        </thead>
        <tbody>
          ${buildTableRowsHTML(totals)}
        </tbody>
      </table>
    </div>

    <!-- Summary and Payment Terms Footer -->
    <div>
      <div class="inv-table-totals">
        <div class="inv-total-row">
          <span style="color: #64748b;">Subtotal:</span>
          <span>${totals.symbol}${totals.subtotal}</span>
        </div>
        ${parseFloat(state.discountRate) > 0 ? `
        <div class="inv-total-row">
          <span style="color: #64748b;">Discount (${state.discountRate}%):</span>
          <span style="color: var(--danger);">- ${totals.symbol}${totals.discountAmount}</span>
        </div>` : ''}
        ${parseFloat(state.taxRate) > 0 ? `
        <div class="inv-total-row">
          <span style="color: #64748b;">Tax (${state.taxRate}%):</span>
          <span>${totals.symbol}${totals.taxAmount}</span>
        </div>` : ''}
        <div class="inv-total-row grand-total">
          <span>Total Due:</span>
          <span>${totals.symbol}${totals.grandTotal}</span>
        </div>
      </div>

      <div class="inv-notes-section">
        <div class="inv-notes-block">
          ${state.invoiceNotes ? `
            <h4>Notes</h4>
            <p>${escapeHtml(state.invoiceNotes)}</p>
          ` : ''}
        </div>
        <div class="inv-notes-block">
          ${state.paymentInstructions || state.paymentTerms ? `
            <h4>Payment Info</h4>
            ${state.paymentTerms ? `<p style="margin-bottom: 8px;"><strong>Terms:</strong> ${escapeHtml(state.paymentTerms)}</p>` : ''}
            <p style="font-family: var(--font-mono); font-size: 11px; line-height: 1.4;">${escapeHtml(state.paymentInstructions)}</p>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function buildCorporateTemplate(totals) {
  return `
    <div style="flex: 1;">
      <!-- Solid Color Top Header -->
      <div class="invoice-header">
        <div class="logo-container" style="display: flex; align-items: center; gap: 15px;">
          ${state.logoDataUrl ? `<img src="${state.logoDataUrl}" class="inv-logo" style="max-height: 40px; margin-bottom: 0; background: white; padding: 4px; border-radius: 4px;" alt="Logo">` : ''}
          <div>
            <h2 style="font-size: 20px; font-weight: 700; margin-bottom: 2px;">${escapeHtml(state.senderName || 'Your Business')}</h2>
            <span style="font-size: 11px; opacity: 0.9;">Professional Services Invoice</span>
          </div>
        </div>
        <div class="invoice-title" style="text-align: right;">
          <h3>INVOICE</h3>
          <span style="font-size: 13px; opacity: 0.9;">No. ${escapeHtml(state.invoiceNo)}</span>
        </div>
      </div>

      <!-- Address Grid -->
      <div class="inv-grid-2" style="margin-bottom: 2.5rem;">
        <div>
          <span class="inv-meta-label" style="border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; margin-bottom: 8px;">From</span>
          <p style="font-weight: 700; font-size: 15px;">${escapeHtml(state.senderName || 'Your Business')}</p>
          <p style="white-space: pre-line; color: #475569; font-size: 13px; margin-top: 5px;">${escapeHtml(state.senderAddress || '')}</p>
          ${state.senderPhone ? `<p style="font-size: 12px; color: #64748b; margin-top: 5px;">Phone: ${escapeHtml(state.senderPhone)}</p>` : ''}
          ${state.senderEmail ? `<p style="font-size: 12px; color: #64748b;">Email: ${escapeHtml(state.senderEmail)}</p>` : ''}
        </div>
        <div>
          <span class="inv-meta-label" style="border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; margin-bottom: 8px;">To (Client)</span>
          <p style="font-weight: 700; font-size: 15px;">${escapeHtml(state.clientName || 'Client Name')}</p>
          <p style="white-space: pre-line; color: #475569; font-size: 13px; margin-top: 5px;">${escapeHtml(state.clientAddress || '')}</p>
          ${state.clientPhone ? `<p style="font-size: 12px; color: #64748b; margin-top: 5px;">Phone: ${escapeHtml(state.clientPhone)}</p>` : ''}
          ${state.clientEmail ? `<p style="font-size: 12px; color: #64748b;">Email: ${escapeHtml(state.clientEmail)}</p>` : ''}
        </div>
      </div>

      <div class="inv-grid-2" style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 1.25rem; border-radius: 4px; margin-bottom: 2.5rem;">
        <div>
          <span class="inv-meta-label">Invoice Reference</span>
          <span class="inv-meta-value" style="font-size: 16px; font-weight: 700; color: #0f172a;">${escapeHtml(state.invoiceNo)}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
          <div>
            <span class="inv-meta-label">Issue Date</span>
            <span class="inv-meta-value">${formatDateDisplay(state.dateIssue)}</span>
          </div>
          <div>
            <span class="inv-meta-label">Due Date</span>
            <span class="inv-meta-value" style="font-weight: 700; color: #0f172a;">${formatDateDisplay(state.dateDue)}</span>
          </div>
        </div>
      </div>

      <!-- Line Items Table -->
      <table class="inv-table">
        <thead>
          <tr>
            <th class="col-desc" style="background: none; border-bottom: 2px solid #0f172a;">Description</th>
            <th class="col-qty" style="background: none; border-bottom: 2px solid #0f172a; text-align: center;">Qty</th>
            <th class="col-rate" style="background: none; border-bottom: 2px solid #0f172a; text-align: right;">Unit Price</th>
            <th class="col-total" style="background: none; border-bottom: 2px solid #0f172a; text-align: right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${buildTableRowsHTML(totals)}
        </tbody>
      </table>
    </div>

    <!-- Corporate Totals & Notes -->
    <div>
      <div class="inv-table-totals" style="border-top: 1px solid #e2e8f0; padding-top: 1rem;">
        <div class="inv-total-row">
          <span style="font-weight: 500;">Subtotal:</span>
          <span>${totals.symbol}${totals.subtotal}</span>
        </div>
        ${parseFloat(state.discountRate) > 0 ? `
        <div class="inv-total-row">
          <span>Discount (${state.discountRate}%):</span>
          <span>- ${totals.symbol}${totals.discountAmount}</span>
        </div>` : ''}
        ${parseFloat(state.taxRate) > 0 ? `
        <div class="inv-total-row">
          <span>Tax (${state.taxRate}%):</span>
          <span>${totals.symbol}${totals.taxAmount}</span>
        </div>` : ''}
        <div class="inv-total-row grand-total" style="margin-top: 0.75rem;">
          <span>Grand Total:</span>
          <span>${totals.symbol}${totals.grandTotal}</span>
        </div>
      </div>

      <div class="inv-notes-section">
        <div class="inv-notes-block">
          ${state.invoiceNotes ? `
            <h4 style="font-family: var(--font-serif); font-size: 12px; font-weight: 700; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; display: inline-block;">Important Notes</h4>
            <p style="margin-top: 6px;">${escapeHtml(state.invoiceNotes)}</p>
          ` : ''}
        </div>
        <div class="inv-notes-block">
          ${state.paymentInstructions || state.paymentTerms ? `
            <h4 style="font-family: var(--font-serif); font-size: 12px; font-weight: 700; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; display: inline-block;">Payment & Wire Instructions</h4>
            ${state.paymentTerms ? `<p style="margin-top: 6px; margin-bottom: 6px;"><strong>Terms:</strong> ${escapeHtml(state.paymentTerms)}</p>` : ''}
            <p style="white-space: pre-line; font-size: 11px;">${escapeHtml(state.paymentInstructions)}</p>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function buildCreativeTemplate(totals) {
  return `
    <div style="flex: 1;">
      <!-- Clean Minimal Header with Creative Styling -->
      <div class="invoice-header inv-flex-between">
        <div class="logo-container">
          ${state.logoDataUrl ? `<img src="${state.logoDataUrl}" class="inv-logo" alt="Logo">` : ''}
          <h2 style="font-family: var(--font-sans); font-weight: 800; font-size: ${state.logoDataUrl ? '18px' : '26px'}; letter-spacing: -1px; text-transform: uppercase; margin-top: 5px;">
            ${escapeHtml(state.senderName || 'Your Business')}
          </h2>
          <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: var(--text-muted); margin-top: 2px;">
            Creative Design Studio
          </p>
        </div>
        <div class="invoice-title" style="text-align: right;">
          <h3 style="letter-spacing: -0.5px; border-radius: 6px; font-size: 20px;">INVOICE</h3>
          <p style="font-size: 13px; font-weight: 600; color: #475569; margin-top: 6px;"># ${escapeHtml(state.invoiceNo)}</p>
        </div>
      </div>

      <!-- Address details block in Creative Layout -->
      <div class="inv-grid-2" style="background-color: #faf5ff; border: 1px solid #f3e8ff; border-radius: 12px; padding: 1.5rem; margin-bottom: 2rem;">
        <div>
          <span class="inv-meta-label" style="color: #a855f7;">Billed From</span>
          <p style="font-weight: 700; color: #1e1b4b; margin-top: 4px;">${escapeHtml(state.senderName || 'Your Business')}</p>
          <p style="color: #5850ec; white-space: pre-line; font-size: 13px; margin-top: 4px; line-height: 1.4;">${escapeHtml(state.senderAddress || '')}</p>
        </div>
        <div>
          <span class="inv-meta-label" style="color: #a855f7;">Client Partner</span>
          <p style="font-weight: 700; color: #1e1b4b; margin-top: 4px;">${escapeHtml(state.clientName || 'Client Name')}</p>
          <p style="color: #5850ec; white-space: pre-line; font-size: 13px; margin-top: 4px; line-height: 1.4;">${escapeHtml(state.clientAddress || '')}</p>
        </div>
      </div>

      <!-- Metadata Box -->
      <div style="display: flex; gap: 2rem; margin-bottom: 2.5rem; border-left: 4px solid var(--accent-color); padding-left: 1rem;">
        <div>
          <span class="inv-meta-label">Date Issued</span>
          <span class="inv-meta-value" style="font-size: 13px;">${formatDateDisplay(state.dateIssue)}</span>
        </div>
        <div style="border-left: 1px solid #f1f5f9; padding-left: 2rem;">
          <span class="inv-meta-label">Terms</span>
          <span class="inv-meta-value" style="font-size: 13px;">${escapeHtml(state.paymentTerms)}</span>
        </div>
        <div style="border-left: 1px solid #f1f5f9; padding-left: 2rem;">
          <span class="inv-meta-label">Due Date</span>
          <span class="inv-meta-value" style="font-size: 13px; font-weight: 700; color: var(--accent-color);">${formatDateDisplay(state.dateDue)}</span>
        </div>
      </div>

      <!-- Table Creative -->
      <table class="inv-table" style="margin-top: 1rem;">
        <thead>
          <tr>
            <th class="col-desc">Scope of Work</th>
            <th class="col-qty">Quantity</th>
            <th class="col-rate">Unit Cost</th>
            <th class="col-total">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${buildTableRowsHTML(totals)}
        </tbody>
      </table>
    </div>

    <!-- Bottom Pricing Column & Notes -->
    <div>
      <div class="inv-table-totals" style="margin-top: 2rem;">
        <div class="inv-total-row">
          <span style="font-weight: 500; color: #64748b;">Subtotal:</span>
          <span style="font-weight: 500;">${totals.symbol}${totals.subtotal}</span>
        </div>
        ${parseFloat(state.discountRate) > 0 ? `
        <div class="inv-total-row">
          <span style="color: #64748b;">Discount (${state.discountRate}%):</span>
          <span style="color: var(--danger); font-weight: 500;">- ${totals.symbol}${totals.discountAmount}</span>
        </div>` : ''}
        ${parseFloat(state.taxRate) > 0 ? `
        <div class="inv-total-row">
          <span style="color: #64748b;">Tax (${state.taxRate}%):</span>
          <span style="font-weight: 500;">${totals.symbol}${totals.taxAmount}</span>
        </div>` : ''}
        <div class="inv-total-row grand-total">
          <span style="color: var(--accent-color);">Total Value:</span>
          <span style="color: var(--accent-color);">${totals.symbol}${totals.grandTotal}</span>
        </div>
      </div>

      <div class="inv-notes-section" style="border-top-style: dashed; border-top-color: #e2e8f0; margin-top: 2.5rem;">
        <div class="inv-notes-block">
          ${state.invoiceNotes ? `
            <h4 style="color: var(--accent-color);">Designer Notes</h4>
            <p>${escapeHtml(state.invoiceNotes)}</p>
          ` : ''}
        </div>
        <div class="inv-notes-block" style="background-color: #faf5ff; border: 1px solid #f3e8ff; border-radius: 8px; padding: 1rem;">
          ${state.paymentInstructions || state.paymentTerms ? `
            <h4 style="color: var(--accent-color);">Payment Channel</h4>
            <p style="font-size: 11px; line-height: 1.5; color: #5850ec;">${escapeHtml(state.paymentInstructions)}</p>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function buildBoldTemplate(totals) {
  return `
    <div style="flex: 1;">
      <!-- Bold Editorial Header -->
      <div class="invoice-header" style="border-bottom: 6px solid #0f172a; padding-bottom: 1.5rem; margin-bottom: 2.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: flex-end;">
          <div>
            ${state.logoDataUrl ? `<img src="${state.logoDataUrl}" class="inv-logo" style="max-height: 60px; margin-bottom: 10px;" alt="Logo">` : ''}
            <h1 style="font-family: var(--font-serif); font-size: 38px; font-weight: 700; line-height: 1; letter-spacing: -1px; text-transform: uppercase;">
              ${escapeHtml(state.senderName || 'Your Business')}
            </h1>
          </div>
          <div style="text-align: right;">
            <h2 style="font-family: var(--font-sans); font-weight: 800; font-size: 20px; color: var(--accent-color); letter-spacing: 2px; text-transform: uppercase; margin-bottom: 5px;">
              INVOICE
            </h2>
            <p style="font-family: var(--font-mono); font-size: 13px; font-weight: 600; color: #475569;"># ${escapeHtml(state.invoiceNo)}</p>
          </div>
        </div>
      </div>

      <!-- Address Columns -->
      <div class="inv-grid-2" style="margin-bottom: 3rem; gap: 4rem;">
        <div style="border-right: 1px solid #e2e8f0; padding-right: 2rem;">
          <span class="inv-meta-label" style="font-size: 12px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">ISSUED BY</span>
          <p style="font-family: var(--font-serif); font-size: 16px; font-weight: 600; color: #0f172a; margin-bottom: 6px;">${escapeHtml(state.senderName || 'Your Business')}</p>
          <p style="white-space: pre-line; color: #475569; font-size: 13px; line-height: 1.5;">${escapeHtml(state.senderAddress || '')}</p>
          ${state.senderEmail ? `<p style="font-size: 12px; color: #64748b; margin-top: 8px;"><i class="fa-regular fa-envelope"></i> ${escapeHtml(state.senderEmail)}</p>` : ''}
        </div>
        <div>
          <span class="inv-meta-label" style="font-size: 12px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">PREPARED FOR</span>
          <p style="font-family: var(--font-serif); font-size: 16px; font-weight: 600; color: #0f172a; margin-bottom: 6px;">${escapeHtml(state.clientName || 'Client Name')}</p>
          <p style="white-space: pre-line; color: #475569; font-size: 13px; line-height: 1.5;">${escapeHtml(state.clientAddress || '')}</p>
          ${state.clientEmail ? `<p style="font-size: 12px; color: #64748b; margin-top: 8px;"><i class="fa-regular fa-envelope"></i> ${escapeHtml(state.clientEmail)}</p>` : ''}
        </div>
      </div>

      <!-- Date Box -->
      <div style="background-color: #0f172a; color: #ffffff; padding: 1.25rem 2rem; border-radius: 4px; display: flex; justify-content: space-between; margin-bottom: 2.5rem;">
        <div>
          <span class="inv-meta-label" style="color: #94a3b8;">DATE OF ISSUE</span>
          <span class="inv-meta-value" style="color: #ffffff; font-weight: 600; font-size: 14px;">${formatDateDisplay(state.dateIssue)}</span>
        </div>
        <div style="text-align: right;">
          <span class="inv-meta-label" style="color: #94a3b8;">DUE DATE</span>
          <span class="inv-meta-value" style="color: #ffffff; font-weight: 700; font-size: 14px; border-bottom: 2px solid var(--accent-color); padding-bottom: 2px;">${formatDateDisplay(state.dateDue)}</span>
        </div>
      </div>

      <!-- Items Table -->
      <table class="inv-table">
        <thead>
          <tr>
            <th class="col-desc" style="border-bottom: 3px solid #0f172a; color: #0f172a; font-weight: 800;">SERVICE / PRODUCT</th>
            <th class="col-qty" style="border-bottom: 3px solid #0f172a; color: #0f172a; text-align: center; font-weight: 800;">QTY</th>
            <th class="col-rate" style="border-bottom: 3px solid #0f172a; color: #0f172a; text-align: right; font-weight: 800;">RATE</th>
            <th class="col-total" style="border-bottom: 3px solid #0f172a; color: #0f172a; text-align: right; font-weight: 800;">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          ${buildTableRowsHTML(totals)}
        </tbody>
      </table>
    </div>

    <!-- Totals and Notes -->
    <div>
      <div class="inv-table-totals" style="border-top: 2px solid #0f172a; padding-top: 1.5rem; margin-top: 2rem;">
        <div class="inv-total-row">
          <span style="font-weight: 600; color: #475569;">SUBTOTAL</span>
          <span>${totals.symbol}${totals.subtotal}</span>
        </div>
        ${parseFloat(state.discountRate) > 0 ? `
        <div class="inv-total-row">
          <span style="font-weight: 600; color: #475569;">DISCOUNT (${state.discountRate}%)</span>
          <span style="color: var(--danger);">- ${totals.symbol}${totals.discountAmount}</span>
        </div>` : ''}
        ${parseFloat(state.taxRate) > 0 ? `
        <div class="inv-total-row">
          <span style="font-weight: 600; color: #475569;">TAX (${state.taxRate}%)</span>
          <span>${totals.symbol}${totals.taxAmount}</span>
        </div>` : ''}
        <div class="inv-total-row grand-total" style="border-top: 3px solid #0f172a; font-size: 20px; font-family: var(--font-serif); font-weight: 700; color: #0f172a; margin-top: 0.5rem; padding-top: 0.5rem;">
          <span>AMOUNT DUE</span>
          <span>${totals.symbol}${totals.grandTotal}</span>
        </div>
      </div>

      <div class="inv-notes-section" style="border-top: 1px solid #e2e8f0; margin-top: 3rem;">
        <div class="inv-notes-block">
          ${state.invoiceNotes ? `
            <h4 style="font-family: var(--font-serif); font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase;">Note from Issuer</h4>
            <p style="margin-top: 8px;">${escapeHtml(state.invoiceNotes)}</p>
          ` : ''}
        </div>
        <div class="inv-notes-block">
          ${state.paymentInstructions || state.paymentTerms ? `
            <h4 style="font-family: var(--font-serif); font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase;">Settlement Details</h4>
            ${state.paymentTerms ? `<p style="margin-top: 8px; margin-bottom: 8px;"><strong>Terms:</strong> ${escapeHtml(state.paymentTerms)}</p>` : ''}
            <p style="white-space: pre-line; line-height: 1.5; font-size: 11px;">${escapeHtml(state.paymentInstructions)}</p>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function buildLedgerTemplate(totals) {
  return `
    <div style="flex: 1;">
      <!-- Classic Ledger Top -->
      <div class="inv-flex-between" style="border: 1px solid #000000; padding: 1.5rem; margin-bottom: 2rem;">
        <div>
          ${state.logoDataUrl ? `<img src="${state.logoDataUrl}" class="inv-logo" style="max-height: 45px; margin-bottom: 8px;" alt="Logo">` : ''}
          <h2 style="font-family: var(--font-sans); font-size: 20px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">
            ${escapeHtml(state.senderName || 'Your Business')}
          </h2>
          <p style="font-size: 12px; color: #334155; white-space: pre-line; margin-top: 5px;">${escapeHtml(state.senderAddress || '')}</p>
        </div>
        <div style="text-align: right; display: flex; flex-direction: column; justify-content: space-between; height: 100%;">
          <div>
            <h1 style="font-family: var(--font-sans); font-size: 26px; font-weight: 800; letter-spacing: 1px; color: #000000; margin-bottom: 5px;">
              INVOICE STATEMENT
            </h1>
          </div>
          <div style="font-family: var(--font-mono); font-size: 12px; border: 1px solid #000000; padding: 0.5rem; background: #f8fafc; text-align: left;">
            <div style="margin-bottom: 3px;"><strong>INVOICE NO:</strong> ${escapeHtml(state.invoiceNo)}</div>
            <div style="margin-bottom: 3px;"><strong>ISSUE DATE:</strong> ${state.dateIssue}</div>
            <div><strong>DUE DATE:</strong> ${state.dateDue}</div>
          </div>
        </div>
      </div>

      <!-- Ledger Address Block -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 2rem; border: 1px solid #000000;">
        <thead>
          <tr style="background-color: #f1f5f9; border-bottom: 1px solid #000000;">
            <th style="font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 0.5rem; border-right: 1px solid #000000; width: 50%;">RECIPIENT (BILL TO)</th>
            <th style="font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 0.5rem; width: 50%;">PAYMENT CONTEXT</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 1rem; border-right: 1px solid #000000; vertical-align: top; font-size: 12px;">
              <p style="font-weight: 700; color: #000000; margin-bottom: 5px;">${escapeHtml(state.clientName || 'Client Name')}</p>
              <p style="white-space: pre-line; color: #334155; line-height: 1.4;">${escapeHtml(state.clientAddress || '')}</p>
              ${state.clientEmail ? `<p style="margin-top: 5px; color: #64748b;">${escapeHtml(state.clientEmail)}</p>` : ''}
            </td>
            <td style="padding: 1rem; vertical-align: top; font-size: 12px; line-height: 1.5;">
              <div><strong>Terms:</strong> ${escapeHtml(state.paymentTerms)}</div>
              <div style="margin-top: 8px;"><strong>Issuer Contacts:</strong></div>
              <div style="color: #334155;">${escapeHtml(state.senderEmail || '')}</div>
              <div style="color: #334155;">${escapeHtml(state.senderPhone || '')}</div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Ledger Items Table -->
      <table class="inv-table ledger-table" style="width: 100%; border-collapse: collapse; border: 1px solid #000000; margin: 1.5rem 0;">
        <thead>
          <tr style="background-color: #f1f5f9; border-bottom: 1px solid #000000;">
            <th style="font-family: var(--font-sans); border-right: 1px solid #000000; padding: 0.6rem; font-weight: 700; font-size: 11px;">ITEM DESCRIPTION</th>
            <th style="font-family: var(--font-sans); border-right: 1px solid #000000; padding: 0.6rem; text-align: center; width: 10%; font-weight: 700; font-size: 11px;">QTY</th>
            <th style="font-family: var(--font-sans); border-right: 1px solid #000000; padding: 0.6rem; text-align: right; width: 15%; font-weight: 700; font-size: 11px;">UNIT RATE</th>
            <th style="font-family: var(--font-sans); padding: 0.6rem; text-align: right; width: 20%; font-weight: 700; font-size: 11px;">TOTAL AMOUNT</th>
          </tr>
        </thead>
        <tbody>
          ${buildLedgerTableRowsHTML(totals)}
        </tbody>
      </table>
    </div>

    <!-- Ledger Totals -->
    <div style="display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 2rem; margin-top: 1.5rem;">
      <div style="border: 1px solid #000000; padding: 1rem; font-size: 11px; background: #f8fafc; height: fit-content;">
        <h4 style="font-size: 11px; text-transform: uppercase; font-weight: 700; margin-bottom: 5px; color: #000000; border-bottom: 1px solid #000000; padding-bottom: 3px;">NOTES & INSTRUCTIONS</h4>
        ${state.invoiceNotes ? `<p style="margin-bottom: 10px; font-style: italic;">"${escapeHtml(state.invoiceNotes)}"</p>` : ''}
        <p style="white-space: pre-line; font-family: var(--font-mono); line-height: 1.4;">${escapeHtml(state.paymentInstructions)}</p>
      </div>
      <div style="border: 1px solid #000000; height: fit-content; background: #f1f5f9;">
        <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #000000; padding: 0.5rem; font-size: 12px;">
          <strong>Subtotal:</strong>
          <span>${totals.symbol}${totals.subtotal}</span>
        </div>
        ${parseFloat(state.discountRate) > 0 ? `
        <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #000000; padding: 0.5rem; font-size: 12px; color: #b91c1c;">
          <strong>Discount (${state.discountRate}%):</strong>
          <span>- ${totals.symbol}${totals.discountAmount}</span>
        </div>` : ''}
        ${parseFloat(state.taxRate) > 0 ? `
        <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #000000; padding: 0.5rem; font-size: 12px;">
          <strong>Tax (${state.taxRate}%):</strong>
          <span>${totals.symbol}${totals.taxAmount}</span>
        </div>` : ''}
        <div style="display: flex; justify-content: space-between; padding: 0.75rem 0.5rem; font-size: 15px; background: #000000; color: #ffffff;">
          <strong>GRAND TOTAL:</strong>
          <strong>${totals.symbol}${totals.grandTotal}</strong>
        </div>
      </div>
    </div>
  `;
}

function buildLedgerTableRowsHTML(totals) {
  if (totals.items.length === 0) {
    return `
      <tr>
        <td colspan="4" style="text-align: center; color: #94a3b8; font-style: italic; padding: 1.5rem;">
          No items added
        </td>
      </tr>
    `;
  }
  
  return totals.items.map(item => `
    <tr style="border-bottom: 1px solid #000000;">
      <td style="border-right: 1px solid #000000; padding: 0.6rem; font-size: 12px; font-weight: 500;">
        ${escapeHtml(item.description || 'Untitled Item')}
      </td>
      <td style="border-right: 1px solid #000000; padding: 0.6rem; text-align: center; font-size: 12px; font-family: var(--font-mono);">${item.qty}</td>
      <td style="border-right: 1px solid #000000; padding: 0.6rem; text-align: right; font-size: 12px; font-family: var(--font-mono);">${totals.symbol}${item.rate.toFixed(2)}</td>
      <td style="padding: 0.6rem; text-align: right; font-size: 12px; font-family: var(--font-mono); font-weight: 600;">${totals.symbol}${item.total.toFixed(2)}</td>
    </tr>
  `).join('');
}

// --- Dynamic Row Builders ---
function buildTableRowsHTML(totals) {
  if (totals.items.length === 0) {
    return `
      <tr>
        <td colspan="4" style="text-align: center; color: #94a3b8; font-style: italic; padding: 2rem;">
          No items added
        </td>
      </tr>
    `;
  }
  
  return totals.items.map(item => `
    <tr>
      <td class="col-desc">
        <span style="font-weight: 600; color: #1e293b; display: block;">${escapeHtml(item.description || 'Untitled Item')}</span>
      </td>
      <td class="col-qty">${item.qty}</td>
      <td class="col-rate">${totals.symbol}${item.rate.toFixed(2)}</td>
      <td class="col-total">${totals.symbol}${item.total.toFixed(2)}</td>
    </tr>
  `).join('');
}

// --- Date Formatting Helper ---
function formatDateDisplay(dateString) {
  if (!dateString) return '';
  const dateObj = new Date(dateString);
  if (isNaN(dateObj.getTime())) return dateString;
  
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return dateObj.toLocaleDateString('en-US', options);
}

// --- HTML Escaper Helper ---
function escapeHtml(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// --- Authentication & Validation Helper Functions ---
function checkSession() {
  const session = sessionStorage.getItem(SESSION_KEY);
  if (session) {
    dom.authOverlay.style.display = 'none';
    dom.appContainer.style.display = 'block';
    updateHeaderAvatar();
  } else {
    dom.authOverlay.style.display = 'flex';
    dom.appContainer.style.display = 'none';
  }
}

function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePassword(password) {
  if (password.length < 6) return false;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  return hasLetter && hasNumber;
}

async function hashPassword(password) {
  try {
    const msgBuffer = new TextEncoder().encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    return 'fb_' + hash.toString(16);
  }
}

function showRegisterError(msg) {
  dom.registerError.textContent = msg;
  dom.registerError.style.display = 'block';
}

function showLoginError(msg) {
  dom.loginError.textContent = msg;
  dom.loginError.style.display = 'block';
}

// --- Profile Settings Management Helpers ---
function updateHeaderAvatar() {
  const session = sessionStorage.getItem(SESSION_KEY);
  if (!session) return;
  
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const user = users.find(u => u.email === session);
  if (user && user.avatarDataUrl) {
    dom.profileAvatarHeader.innerHTML = `<img src="${user.avatarDataUrl}" alt="Avatar">`;
  } else {
    dom.profileAvatarHeader.innerHTML = `<i class="fa-solid fa-user"></i>`;
  }
}

function openProfileModal() {
  dom.profileDetailsError.style.display = 'none';
  dom.profileDetailsSuccess.style.display = 'none';
  dom.profilePasswordError.style.display = 'none';
  dom.profilePasswordSuccess.style.display = 'none';
  dom.currentPassword.value = '';
  dom.newPassword.value = '';
  dom.confirmNewPassword.value = '';
  
  const session = sessionStorage.getItem(SESSION_KEY);
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const user = users.find(u => u.email === session);
  
  if (user) {
    dom.profileName.value = user.name || '';
    dom.profileEmail.value = user.email || '';
    
    if (user.avatarDataUrl) {
      dom.avatarPreview.src = user.avatarDataUrl;
      dom.avatarPreview.style.display = 'block';
      dom.avatarPlaceholder.style.display = 'none';
      dom.avatarRemoveBtn.style.display = 'inline-block';
    } else {
      dom.avatarPreview.style.display = 'none';
      dom.avatarPlaceholder.style.display = 'block';
      dom.avatarRemoveBtn.style.display = 'none';
    }
  }
  dom.profileModal.style.display = 'flex';
}

function closeProfileModal() {
  dom.profileModal.style.display = 'none';
}

function handleAvatarUpload(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      
      const session = sessionStorage.getItem(SESSION_KEY);
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      const userIndex = users.findIndex(u => u.email === session);
      
      if (userIndex > -1) {
        users[userIndex].avatarDataUrl = dataUrl;
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        
        dom.avatarPreview.src = dataUrl;
        dom.avatarPreview.style.display = 'block';
        dom.avatarPlaceholder.style.display = 'none';
        dom.avatarRemoveBtn.style.display = 'inline-block';
        
        updateHeaderAvatar();
      }
    };
    reader.readAsDataURL(file);
  }
}

function handleAvatarRemove() {
  const session = sessionStorage.getItem(SESSION_KEY);
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const userIndex = users.findIndex(u => u.email === session);
  
  if (userIndex > -1) {
    users[userIndex].avatarDataUrl = '';
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    dom.avatarInput.value = '';
    dom.avatarPreview.style.display = 'none';
    dom.avatarPlaceholder.style.display = 'block';
    dom.avatarRemoveBtn.style.display = 'none';
    
    updateHeaderAvatar();
  }
}

async function handleProfileDetailsSubmit(e) {
  e.preventDefault();
  dom.profileDetailsError.style.display = 'none';
  dom.profileDetailsSuccess.style.display = 'none';
  
  const name = dom.profileName.value.trim();
  const email = dom.profileEmail.value.trim().toLowerCase();
  const session = sessionStorage.getItem(SESSION_KEY);
  
  if (!name) {
    showProfileDetailsError('Name cannot be empty.');
    return;
  }
  if (!validateEmail(email)) {
    showProfileDetailsError('Invalid email format.');
    return;
  }
  
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const userIndex = users.findIndex(u => u.email === session);
  
  if (userIndex > -1) {
    if (email !== session && users.some(u => u.email === email)) {
      showProfileDetailsError('An account with this email already exists.');
      return;
    }
    
    users[userIndex].name = name;
    users[userIndex].email = email;
    
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    sessionStorage.setItem(SESSION_KEY, email);
    
    dom.profileDetailsSuccess.style.display = 'block';
  }
}

async function handleProfilePasswordSubmit(e) {
  e.preventDefault();
  dom.profilePasswordError.style.display = 'none';
  dom.profilePasswordSuccess.style.display = 'none';
  
  const curPass = dom.currentPassword.value;
  const newPass = dom.newPassword.value;
  const confPass = dom.confirmNewPassword.value;
  const session = sessionStorage.getItem(SESSION_KEY);
  
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const userIndex = users.findIndex(u => u.email === session);
  
  if (userIndex > -1) {
    const user = users[userIndex];
    
    const hashedCurPass = await hashPassword(curPass);
    if (user.password !== hashedCurPass) {
      showProfilePasswordError('Incorrect current password.');
      return;
    }
    
    if (!validatePassword(newPass)) {
      showProfilePasswordError('New password must be at least 6 characters and contain both letters and numbers.');
      return;
    }
    
    if (newPass !== confPass) {
      showProfilePasswordError('Passwords do not match.');
      return;
    }
    
    users[userIndex].password = await hashPassword(newPass);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    dom.currentPassword.value = '';
    dom.newPassword.value = '';
    dom.confirmNewPassword.value = '';
    
    dom.profilePasswordSuccess.style.display = 'block';
  }
}

function showProfileDetailsError(msg) {
  dom.profileDetailsError.textContent = msg;
  dom.profileDetailsError.style.display = 'block';
}

function showProfilePasswordError(msg) {
  dom.profilePasswordError.textContent = msg;
  dom.profilePasswordError.style.display = 'block';
}

function setupClickAnimations() {
  document.addEventListener('click', (e) => {
    const target = e.target.closest('.btn, .control-btn, .mobile-nav-btn, .history-item, .auth-tab-btn, .auth-form button');
    if (target) {
      target.classList.remove('click-animate');
      void target.offsetWidth;
      target.classList.add('click-animate');
      target.addEventListener('animationend', () => {
        target.classList.remove('click-animate');
      }, { once: true });
    }
  });
}

function initCustomDropdowns() {
  const dropdowns = document.querySelectorAll('.custom-select-wrapper');
  
  dropdowns.forEach(wrapper => {
    const trigger = wrapper.querySelector('.custom-select-trigger');
    const options = wrapper.querySelectorAll('.custom-select-option');
    const nativeSelect = wrapper.querySelector('select');
    const labelSpan = trigger.querySelector('span');
    
    // Toggle menu
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.custom-select-wrapper.open').forEach(openWrapper => {
        if (openWrapper !== wrapper) {
          openWrapper.classList.remove('open');
          openWrapper.querySelector('.custom-select-trigger').setAttribute('aria-expanded', 'false');
        }
      });
      
      const isOpen = wrapper.classList.toggle('open');
      trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    
    // Option selection
    options.forEach(opt => {
      opt.addEventListener('click', () => {
        const val = opt.getAttribute('data-value');
        
        options.forEach(o => {
          o.classList.remove('active');
          o.setAttribute('aria-selected', 'false');
        });
        opt.classList.add('active');
        opt.setAttribute('aria-selected', 'true');
        
        labelSpan.textContent = opt.textContent;
        
        if (nativeSelect) {
          nativeSelect.value = val;
          const event = new Event('change', { bubbles: true });
          nativeSelect.dispatchEvent(event);
        }
        
        wrapper.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      });
    });
  });
  
  // Close menu when clicking outside
  document.addEventListener('click', () => {
    document.querySelectorAll('.custom-select-wrapper.open').forEach(wrapper => {
      wrapper.classList.remove('open');
      wrapper.querySelector('.custom-select-trigger').setAttribute('aria-expanded', 'false');
    });
  });
}

function syncCustomDropdowns() {
  const dropdowns = document.querySelectorAll('.custom-select-wrapper');
  dropdowns.forEach(wrapper => {
    const nativeSelect = wrapper.querySelector('select');
    const labelSpan = wrapper.querySelector('.custom-select-trigger span');
    const options = wrapper.querySelectorAll('.custom-select-option');
    if (nativeSelect && labelSpan) {
      const val = nativeSelect.value;
      options.forEach(opt => {
        if (opt.getAttribute('data-value') === val) {
          opt.classList.add('active');
          opt.setAttribute('aria-selected', 'true');
          labelSpan.textContent = opt.textContent;
        } else {
          opt.classList.remove('active');
          opt.setAttribute('aria-selected', 'false');
        }
      });
    }
  });
}

// --- Run Init on Page Load ---
document.addEventListener('DOMContentLoaded', init);
