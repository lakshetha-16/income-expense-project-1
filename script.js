'use strict';

/* =========================================================
   Income & Expense Tracker - script.js
   Flow:  user action -> change `transactions` -> save -> render()
   `transactions` is the single source of truth; the screen is
   always redrawn from it, so the UI can never go out of sync.
   ========================================================= */

// ---------- 1. Config & state ----------
const STORAGE_KEY = 'tracker.transactions';
const THEME_KEY = 'tracker.theme';
// true  = history is kept after refresh/closing the tab (localStorage)
// false = everything resets to zero on every reload
const PERSIST = true;

let transactions = [];

// ---------- 2. DOM references (queried once) ----------
const form = document.querySelector('#transaction-form');
const listEl = document.querySelector('#transaction-list');
const emptyStateEl = document.querySelector('#empty-state');
const filterEl = document.querySelector('#filter');
const incomeEl = document.querySelector('#total-income');
const expenseEl = document.querySelector('#total-expense');
const balanceEl = document.querySelector('#balance');
const dateEl = document.querySelector('#date');
const themeBtn = document.querySelector('#theme-toggle');
const exportBtn = document.querySelector('#export-btn');
const clearBtn = document.querySelector('#clear-btn');

const FIELDS = ['description', 'amount', 'type', 'category', 'date'];

// ---------- 3. Small helpers ----------
const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// Today as YYYY-MM-DD in the user's LOCAL time zone (toISOString would use UTC).
const today = () => new Date().toLocaleDateString('en-CA');

const round2 = (n) => Math.round(n * 100) / 100; // avoids 0.1 + 0.2 = 0.30000000000000004

// Pure function: data in -> data out, no DOM.
const calculateTotals = (list) => {
  const sumOf = (type) =>
    list.filter((t) => t.type === type).reduce((sum, t) => sum + t.amount, 0);
  const income = round2(sumOf('income'));
  const expense = round2(sumOf('expense'));
  return { income, expense, balance: round2(income - expense) };
};

// ---------- 4. Storage ----------
const loadTransactions = () => {
  if (!PERSIST) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Could not read saved data:', err); // corrupted JSON must not crash the app
    return [];
  }
};

const saveTransactions = () => {
  if (!PERSIST) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (err) {
    console.error('Could not save data:', err);
  }
};

// ---------- 5. Validation ----------
// Returns an object of errors. An empty object means the form is valid.
const validateForm = (data) => {
  const errors = {};
  const { description, amount, type, category, date } = data; // destructuring

  if (!description.trim()) errors.description = 'Description is required.';

  if (amount === '') {
    errors.amount = 'Amount is required.';
  } else if (Number.isNaN(Number(amount)) || Number(amount) <= 0) {
    errors.amount = 'Amount must be a positive number.';
  }

  if (!type) errors.type = 'Please choose Income or Expense.';
  if (!category) errors.category = 'Please choose a category.';
  if (!date) errors.date = 'Please pick a date.';

  return errors;
};

const clearErrors = () => {
  FIELDS.forEach((name) => {
    document.querySelector(`#${name}-error`).textContent = '';
    document.querySelector(`#${name}`).classList.remove('invalid');
  });
};

const showErrors = (errors) => {
  clearErrors();
  Object.entries(errors).forEach(([name, message]) => {
    document.querySelector(`#${name}-error`).textContent = message;
    document.querySelector(`#${name}`).classList.add('invalid');
  });
  // Move focus to the first invalid field so keyboard users land on it
  const first = FIELDS.find((name) => errors[name]);
  if (first) document.querySelector(`#${first}`).focus();
};

// ---------- 6. Core actions ----------
const addTransaction = (data) => {
  const newItem = {
    id: generateId(),
    description: data.description.trim(),
    amount: Number(data.amount),      // form values are strings -> convert!
    type: data.type,
    category: data.category,
    date: data.date,
  };
  transactions = [newItem, ...transactions];
  saveTransactions();
  render();
};

const deleteTransaction = (id) => {
  transactions = transactions.filter((t) => t.id !== id);
  saveTransactions();
  render();
};

const clearAll = () => {
  if (transactions.length === 0) return;
  if (!window.confirm('Delete ALL transactions? This cannot be undone.')) return;
  transactions = [];
  saveTransactions();
  render();
};

// ---------- 7. Rendering ----------
const renderSummary = () => {
  const { income, expense, balance } = calculateTotals(transactions);
  incomeEl.textContent = formatCurrency(income);
  expenseEl.textContent = formatCurrency(expense);
  balanceEl.textContent = formatCurrency(balance);
};

// Builds ONE <li> with DOM methods + textContent (safe: user text can't inject HTML).
const createTransactionItem = ({ id, description, amount, type, category, date }) => {
  const li = document.createElement('li');
  li.className = `transaction transaction--${type}`;

  const info = document.createElement('div');
  info.className = 'transaction__info';
  const title = document.createElement('div');
  title.className = 'transaction__desc';
  title.textContent = description;
  const meta = document.createElement('div');
  meta.className = 'transaction__meta';
  meta.textContent = `${category} • ${date}`;
  info.append(title, meta);

  const right = document.createElement('div');
  right.className = 'transaction__right';
  const amt = document.createElement('span');
  amt.className = `transaction__amount--${type}`;
  amt.textContent = `${type === 'income' ? '+' : '-'}${formatCurrency(amount)}`;
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'btn btn--delete';
  del.textContent = 'Delete';
  del.dataset.id = id;                                   // remembers which item
  del.setAttribute('aria-label', `Delete ${description}`);
  right.append(amt, del);

  li.append(info, right);
  return li;
};

const renderList = () => {
  const filter = filterEl.value; // 'all' | 'income' | 'expense'
  const visible = transactions
    .filter((t) => filter === 'all' || t.type === filter)
    .sort((a, b) => b.date.localeCompare(a.date)); // newest first

  listEl.replaceChildren();                // clear first, or rows duplicate
  emptyStateEl.hidden = visible.length > 0; // empty state when nothing to show
  visible.forEach((t) => listEl.append(createTransactionItem(t)));
};

const render = () => {
  renderSummary();
  renderList();
};

// ---------- 8. Bonus: CSV export ----------
const toCsvCell = (value) => `"${String(value).replace(/"/g, '""')}"`;

const exportCsv = () => {
  if (transactions.length === 0) {
    window.alert('Nothing to export yet.');
    return;
  }
  const header = ['Date', 'Description', 'Category', 'Type', 'Amount'];
  const rows = transactions.map((t) => [t.date, t.description, t.category, t.type, t.amount]);
  const csv = [header, ...rows].map((row) => row.map(toCsvCell).join(',')).join('\n');

  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'transactions.csv';
  link.click();
  URL.revokeObjectURL(url);
};

// ---------- 9. Bonus: dark mode ----------
const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  themeBtn.setAttribute('aria-pressed', String(theme === 'dark'));
};

const initTheme = () => {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (err) { /* storage blocked */ }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));
};

const toggleTheme = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* ignore */ }
};

// ---------- 10. Events ----------
form.addEventListener('submit', (e) => {
  e.preventDefault();                                // stop the page reload
  const data = Object.fromEntries(new FormData(form)); // {description, amount, ...}
  const errors = validateForm(data);

  if (Object.keys(errors).length > 0) {
    showErrors(errors);
    return;
  }
  addTransaction(data);
  form.reset();
  dateEl.value = today();
  clearErrors();
});

// Event delegation: ONE listener on the <ul> handles every Delete button,
// including buttons created later.
listEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-id]');
  if (btn) deleteTransaction(btn.dataset.id);
});

filterEl.addEventListener('change', renderList);
exportBtn.addEventListener('click', exportCsv);
clearBtn.addEventListener('click', clearAll);
themeBtn.addEventListener('click', toggleTheme);

// ---------- 11. Start-up ----------
const init = () => {
  initTheme();
  dateEl.value = today();
  transactions = loadTransactions();
  render();
};
init();
