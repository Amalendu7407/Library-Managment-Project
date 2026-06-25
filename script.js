const ADMIN_NAME = "AMALENDU";
const ADMIN_PASS = "7407671661";

let books = [
  { name: "HTML",  price: 550,  author: "John Doe" },
  { name: "CSS",   price: 450,  author: "Elon Musk" },
  { name: "JS",    price: 800,  author: "J.K" },
  { name: "C++",   price: 1000, author: "E Balaguruswami" },
  { name: "AI",    price: 1500, author: "Max Tegmark" }
];
let purchaseHistory = [];
let pendingAdminAction = null;

const ACCENTS = ["#F5A623","#3D9A8B","#9B6EE5","#E05C5C","#4BA3D4"];
function accentFor(i) { return ACCENTS[i % ACCENTS.length]; }

function toast(msg, type='success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'show ' + (type === 'error' ? 'error' : type === 'warn' ? 'warn' : '');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.className = '', 3000);
}

function showPage(id, navBtn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  if(navBtn) navBtn.classList.add('active');
  if(id === 'allbooks') renderAllBooks();
  if(id === 'purchase') renderPurchasePage();
  if(id === 'history') renderHistory();
  if(id === 'dashboard') renderDashboard();
}

function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.getElementById(id).querySelectorAll('input, select').forEach(el => el.value = '');
}

function openAdminModal(action) {
  pendingAdminAction = action;
  document.getElementById('admin-modal-title').textContent =
    action === 'add' ? 'Verify to Add Book' : 'Verify to Delete Book';
  document.getElementById('admin-name-input').value = '';
  document.getElementById('admin-pass-input').value = '';
  openModal('modal-admin');
  setTimeout(() => document.getElementById('admin-name-input').focus(), 100);
}

function verifyAdmin() {
  const name = document.getElementById('admin-name-input').value.trim();
  const pass = document.getElementById('admin-pass-input').value.trim();
  if(name.toLowerCase() === ADMIN_NAME.toLowerCase() && pass === ADMIN_PASS) {
    closeModal('modal-admin');
    if(pendingAdminAction === 'add') {
      openModal('modal-add');
      setTimeout(() => document.getElementById('add-name').focus(), 100);
    } else if(pendingAdminAction === 'delete') {
      populateDeleteSelect();
      openModal('modal-delete');
    }
  } else {
    toast('Access Denied: Invalid credentials', 'error');
    document.getElementById('admin-pass-input').value = '';
  }
}

function confirmAdd() {
  const name   = document.getElementById('add-name').value.trim();
  const author = document.getElementById('add-author').value.trim();
  const price  = parseFloat(document.getElementById('add-price').value);
  if(!name || !author || isNaN(price) || price <= 0) {
    toast('Please fill all fields correctly', 'warn'); return;
  }
  if(books.find(b => b.name.toLowerCase() === name.toLowerCase())) {
    toast('A book with this name already exists', 'warn'); return;
  }
  books.push({ name, price, author });
  closeModal('modal-add');
  toast(`"${name}" added to catalogue!`);
  renderDashboard(); updateBadge();
}

function populateDeleteSelect() {
  const sel = document.getElementById('delete-select');
  sel.innerHTML = books.map((b,i) =>
    `<option value="${i}">${b.name} — ${b.author} (₹${b.price})</option>`
  ).join('');
}

function confirmDelete() {
  const idx = parseInt(document.getElementById('delete-select').value);
  const book = books[idx];
  books.splice(idx, 1);
  closeModal('modal-delete');
  toast(`"${book.name}" removed from catalogue`, 'warn');
  renderDashboard(); renderAllBooks(); updateBadge();
}

function bookCardHTML(book, idx, showBuy = false) {
  const accent = accentFor(idx);
  const buyBtn = showBuy
    ? `<button class="btn btn-teal" onclick="quickBuy('${book.name}')">Buy</button>`
    : '';
  return `
    <div class="book-card" style="--accent-color:${accent}">
      <div class="book-tag">Book No. ${idx+1}</div>
      <div class="book-title">${book.name}</div>
      <div class="book-author">by ${book.author}</div>
      <div class="book-price">₹${book.price}<span>INR</span></div>
      <div class="book-actions">
        ${buyBtn}
        <button class="btn btn-danger" onclick="openAdminModal('delete')" title="Delete">
          <svg width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
        </button>
      </div>
    </div>`;
}

function renderDashboard() {
  document.getElementById('stat-total').textContent = books.length;
  document.getElementById('stat-purchased').textContent = purchaseHistory.length;
  const rev = purchaseHistory.reduce((s,p) => s + p.price, 0);
  document.getElementById('stat-revenue').textContent = '₹' + rev.toLocaleString('en-IN');
  const grid = document.getElementById('dashboard-books');
  if(books.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg><p>No books in catalogue. Add one!</p></div>`;
  } else {
    grid.innerHTML = books.slice(0, 4).map((b, i) => bookCardHTML(b, i, true)).join('');
  }
  updateBadge();
}

function renderAllBooks() {
  const q = (document.getElementById('allbooks-search')?.value || '').toLowerCase();
  const filtered = books.filter(b =>
    b.name.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
  );
  const grid = document.getElementById('allbooks-grid');
  if(filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg><p>No books match your search.</p></div>`;
  } else {
    grid.innerHTML = filtered.map((b, i) => bookCardHTML(b, books.indexOf(b), true)).join('');
  }
}

function doSearch() {
  const q = document.getElementById('search-input').value.trim();
  const res = document.getElementById('search-result');
  if(!q) { res.innerHTML = ''; return; }
  const found = books.find(b => b.name.toLowerCase() === q.toLowerCase());
  if(found) {
    const i = books.indexOf(found);
    res.innerHTML = `
      <div style="margin-top:0; max-width:320px">
        ${bookCardHTML(found, i, true)}
      </div>`;
  } else {
    res.innerHTML = `<div class="empty-state" style="max-width:480px">
      <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
      <p>No book named "<strong>${q}</strong>" found in the catalogue.</p>
    </div>`;
  }
}

function renderPurchasePage() {
  const sel = document.getElementById('buy-book-select');
  sel.innerHTML = '<option value="">— Choose a book —</option>' +
    books.map((b,i) => `<option value="${i}">${b.name} — ₹${b.price}</option>`).join('');
  sel.onchange = updateBuyPreview;
  document.getElementById('buy-preview').style.display = 'none';
}

function updateBuyPreview() {
  const idx = parseInt(document.getElementById('buy-book-select').value);
  if(isNaN(idx)) { document.getElementById('buy-preview').style.display = 'none'; return; }
  const b = books[idx];
  document.getElementById('bp-title').textContent = b.name;
  document.getElementById('bp-author').textContent = 'by ' + b.author;
  document.getElementById('bp-price').innerHTML = `₹${b.price}<span>INR</span>`;
  document.getElementById('buy-preview').style.display = 'block';
}

function doPurchase() {
  const name = document.getElementById('buyer-name').value.trim();
  const idx  = parseInt(document.getElementById('buy-book-select').value);
  if(!name) { toast('Please enter your name', 'warn'); return; }
  if(isNaN(idx)) { toast('Please select a book', 'warn'); return; }
  const book = books[idx];
  purchaseHistory.push({ book: book.name, owner: name, price: book.price });
  books.splice(idx, 1);
  toast(`✓ "${book.name}" purchased by ${name}`);
  renderDashboard();
  renderPurchasePage();
  document.getElementById('buyer-name').value = '';
}

function quickBuy(bookName) {
  showPage('purchase', document.querySelectorAll('.nav-btn')[3]);
  setTimeout(() => {
    renderPurchasePage();
    const sel = document.getElementById('buy-book-select');
    for(let i = 0; i < sel.options.length; i++) {
      if(sel.options[i].text.startsWith(bookName)) { sel.value = sel.options[i].value; break; }
    }
    updateBuyPreview();
  }, 50);
}

function renderHistory() {
  const body = document.getElementById('history-body');
  const total = purchaseHistory.reduce((s,p) => s + p.price, 0);
  document.getElementById('history-total').textContent =
    purchaseHistory.length ? `Total: ₹${total.toLocaleString('en-IN')}` : '';
  if(purchaseHistory.length === 0) {
    body.innerHTML = `<div class="empty-state"><svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg><p>No purchases yet. Buy a book to see history here.</p></div>`;
    return;
  }
  body.innerHTML = `
    <table class="history-table">
      <thead>
        <tr>
          <th>#</th><th>Book</th><th>Buyer</th><th>Price</th>
        </tr>
      </thead>
      <tbody>
        ${purchaseHistory.map((p,i) => `
          <tr>
            <td style="color:var(--muted)">${i+1}</td>
            <td>${p.book}</td>
            <td>${p.owner}</td>
            <td><span class="price-pill">₹${p.price}</span></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function updateBadge() {
  document.getElementById('book-count-badge').textContent = books.length;
}

document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if(e.target === overlay) overlay.classList.remove('open');
  });
});

renderDashboard();