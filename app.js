const COLORS = [
  { bg: '#EEF2FF', fg: '#4F46E5' },
  { bg: '#DCFCE7', fg: '#15803D' },
  { bg: '#FEF3C7', fg: '#B45309' },
  { bg: '#FCE7F3', fg: '#BE185D' },
  { bg: '#E0F2FE', fg: '#0369A1' },
  { bg: '#F3E8FF', fg: '#7C3AED' },
  { bg: '#FFF7ED', fg: '#C2410C' },
  { bg: '#F0FDF4', fg: '#166534' },
];

let DATA = {
  contacts: [
    { id: 1, name: 'Alisher Karimov', phone: '+998 90 123 45 67', color: 0 },
    { id: 2, name: 'Mohira Yusupova', phone: '+998 91 234 56 78', color: 1 },
    { id: 3, name: 'Bobur Toshmatov', phone: '+998 93 345 67 89', color: 2 },
    { id: 4, name: 'Dilnoza Nazarova', phone: '+998 94 456 78 90', color: 3 },
  ],
  transactions: [
    { id: 1, cid: 1, type: 'qarz', amount: 150000, desc: 'Un 25kg', date: '2026-06-15' },
    { id: 2, cid: 1, type: 'tolov', amount: 100000, desc: "To'lov", date: '2026-06-18' },
    { id: 3, cid: 2, type: 'qarz', amount: 320000, desc: "Shakar, yog'", date: '2026-06-20' },
    { id: 4, cid: 3, type: 'tolov', amount: 200000, desc: "To'lov", date: '2026-06-22' },
    { id: 5, cid: 3, type: 'qarz', amount: 450000, desc: 'Guruch 50kg', date: '2026-06-25' },
    { id: 6, cid: 4, type: 'qarz', amount: 80000, desc: 'Choy, shakar', date: '2026-06-27' },
    { id: 7, cid: 4, type: 'tolov', amount: 80000, desc: "To'liq to'lov", date: '2026-06-28' },
  ],
};

let UI = {
  view: 'contacts',
  selectedCid: null,
  filter: 'all',
  search: '',
  nextId: 100,
};

/* ── HELPERS ── */
function fmt(n) {
  return new Intl.NumberFormat('uz-UZ').format(Math.round(Math.abs(n))) + " so'm";
}
function todayStr() { return new Date().toISOString().split('T')[0]; }
function initials(name) {
  const w = name.trim().split(/\s+/);
  return (w[0][0] + (w[1] ? w[1][0] : '')).toUpperCase();
}
function getColor(idx) { return COLORS[idx % COLORS.length]; }
function balance(cid) {
  return DATA.transactions
    .filter(t => t.cid === cid)
    .reduce((s, t) => t.type === 'qarz' ? s + t.amount : s - t.amount, 0);
}
function totalDebt() { return DATA.contacts.reduce((s, c) => { const b = balance(c.id); return b > 0 ? s + b : s; }, 0); }
function totalPaid() { return DATA.transactions.filter(t => t.type === 'tolov').reduce((s, t) => s + t.amount, 0); }
function totalGiven() { return DATA.transactions.filter(t => t.type === 'qarz').reduce((s, t) => s + t.amount, 0); }

/* SVG icons */
const IC = {
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>',
  chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>',
  empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
};

/* ── HEADER DATE ── */
document.getElementById('header-date').textContent =
  new Date().toLocaleDateString('uz-UZ', { day: '2-digit', month: 'long', year: 'numeric' });

/* ── TABS ── */
function showTab(tab) {
  UI.view = tab;
  UI.selectedCid = null;
  ['contacts', 'transactions', 'summary'].forEach(t =>
    document.getElementById('tab-' + t).classList.toggle('active', t === tab)
  );
  updateFab();
  render();
}

function updateFab() {
  const fab = document.getElementById('fab-btn');
  const lbl = document.getElementById('fab-label');
  if (UI.view === 'summary') { fab.style.display = 'none'; return; }
  fab.style.display = 'flex';
  if (UI.selectedCid !== null) lbl.textContent = "Xarid qo'shish";
  else if (UI.view === 'contacts') lbl.textContent = "Yangi kontakt";
  else lbl.textContent = "Tranzaktsiya qo'shish";
}

function openFab() {
  if (UI.selectedCid !== null) openAddPurchase(UI.selectedCid);
  else if (UI.view === 'contacts') openAddContact();
  else openAddTransaction(null);
}

/* ── RENDER ROUTER ── */
function render() {
  const c = document.getElementById('main-content');
  if (UI.selectedCid !== null) renderDetail(c);
  else if (UI.view === 'contacts') renderContacts(c);
  else if (UI.view === 'transactions') renderAllTx(c);
  else renderSummary(c);
}

/* ── CONTACTS LIST ── */
function renderContacts(c) {
  const filtered = DATA.contacts.filter(ct => {
    const b = balance(ct.id);
    if (UI.filter === 'qarz' && b <= 0) return false;
    if (UI.filter === 'tozalangan' && b !== 0) return false;
    const s = UI.search.toLowerCase();
    return ct.name.toLowerCase().includes(s) || ct.phone.includes(s);
  });

  c.innerHTML = `
    <div class="search-wrap">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input type="text" placeholder="Ism yoki telefon..." value="${UI.search}"
        oninput="UI.search=this.value;render()" />
    </div>
    <div class="filter-row">
      <button class="filter-pill ${UI.filter === 'all' ? 'active' : ''}" onclick="UI.filter='all';render()">
        Barchasi (${DATA.contacts.length})
      </button>
      <button class="filter-pill ${UI.filter === 'qarz' ? 'active' : ''}" onclick="UI.filter='qarz';render()">
        Qarzdorlar
      </button>
      <button class="filter-pill ${UI.filter === 'tozalangan' ? 'active' : ''}" onclick="UI.filter='tozalangan';render()">
        Hisoblashilgan
      </button>
    </div>
    ${filtered.length === 0 ? `<div class="empty">${IC.empty}<div>Kontakt topilmadi</div></div>` : ''}
    ${filtered.map(ct => {
    const b = balance(ct.id);
    const col = getColor(ct.color);
    let bClass = 'badge-neutral', bText = 'Hisob-kitob';
    if (b > 0) { bClass = 'badge-danger'; bText = '− ' + fmt(b); }
    if (b < 0) { bClass = 'badge-success'; bText = '+ ' + fmt(-b); }
    const txCount = DATA.transactions.filter(t => t.cid === ct.id).length;
    return `<div class="card">
        <div class="contact-row" onclick="openContact(${ct.id})">
          <div class="avatar" style="background:${col.bg};color:${col.fg}">${initials(ct.name)}</div>
          <div class="contact-info">
            <div class="contact-name">${ct.name}</div>
            <div class="contact-meta">${ct.phone} &middot; ${txCount} tranzaktsiya</div>
          </div>
          <span class="badge ${bClass}">${bText}</span>
          <span style="color:var(--text3);margin-left:2px;flex-shrink:0;width:16px;height:16px;display:flex;align-items:center">${IC.chev}</span>
        </div>
        <div class="action-row">
          <button class="action-btn action-btn-danger" onclick="openAddPurchase(${ct.id})">
            ${IC.bag} Xarid qo'shish
          </button>
          <button class="action-btn action-btn-success" onclick="openAddPayment(${ct.id})">
            ${IC.down} To'lov qabul
          </button>
        </div>
      </div>`;
  }).join('')}
  `;
}

/* ── CONTACT DETAIL ── */
function openContact(cid) { UI.selectedCid = cid; updateFab(); render(); }

function renderDetail(c) {
  const ct = DATA.contacts.find(x => x.id === UI.selectedCid);
  if (!ct) return;
  const b = balance(ct.id);
  const col = getColor(ct.color);
  const txs = DATA.transactions.filter(t => t.cid === ct.id).sort((a, z) => z.date.localeCompare(a.date));
  const paid = txs.filter(t => t.type === 'tolov').reduce((s, t) => s + t.amount, 0);
  const given = txs.filter(t => t.type === 'qarz').reduce((s, t) => s + t.amount, 0);
  const pct = given > 0 ? Math.min(100, Math.round(paid / given * 100)) : 0;
  let statusText = '', statusColor = 'var(--text)';
  if (b > 0) { statusText = 'Qarzdor: ' + fmt(b); statusColor = 'var(--danger-text)'; }
  else if (b < 0) { statusText = "Ortiqcha to'lov: " + fmt(-b); statusColor = 'var(--success-text)'; }
  else statusText = 'Hisob-kitob qilingan ✓';

  c.innerHTML = `
    <div class="detail-header">
      <button class="back-btn" onclick="UI.selectedCid=null;updateFab();render()" aria-label="Orqaga">${IC.back}</button>
      <div class="avatar" style="background:${col.bg};color:${col.fg};width:40px;height:40px;font-size:14px">${initials(ct.name)}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:16px;font-weight:600;color:var(--text)">${ct.name}</div>
        <div style="font-size:12px;color:var(--text3)">${ct.phone}</div>
      </div>
      <button onclick="deleteContact(${ct.id})"
        style="background:var(--danger-bg);border:none;border-radius:8px;width:36px;height:36px;cursor:pointer;display:flex;align-items:center;justify-content:center;color:var(--danger-text);flex-shrink:0"
        aria-label="Kontaktni o'chirish">
        <span style="width:16px;height:16px;display:flex">${IC.trash}</span>
      </button>
    </div>

    <div class="card" style="${b > 0 ? 'border-color:var(--danger);background:var(--danger-bg)' : b < 0 ? 'border-color:var(--success);background:var(--success-bg)' : ''}">
      <div style="font-size:17px;font-weight:700;color:${statusColor};margin-bottom:10px">${statusText}</div>
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text3);margin-bottom:6px">
        <span>Tovar: ${fmt(given)}</span>
        <span>To'landi: ${fmt(paid)}</span>
      </div>
      <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
      <div style="font-size:11px;color:var(--text3);margin-top:4px;text-align:right">${pct}% to'langan</div>
    </div>

    <div class="action-row" style="margin-bottom:16px">
      <button class="action-btn action-btn-danger" onclick="openAddPurchase(${ct.id})">
        ${IC.bag} Yangi xarid qo'shish
      </button>
      <button class="action-btn action-btn-success" onclick="openAddPayment(${ct.id})">
        ${IC.down} To'lov qabul qilish
      </button>
    </div>

    <div class="section-title">Tranzaktsiyalar tarixi (${txs.length})</div>
    ${txs.length === 0 ? `<div class="empty" style="padding:24px 0">${IC.empty}<div>Tranzaktsiya mavjud emas</div></div>` : ''}
    ${txs.length > 0 ? `<div class="card">
      ${txs.map(t => `
        <div class="tx-item">
          <div class="tx-icon ${t.type === 'qarz' ? 'out' : 'in'}">${t.type === 'qarz' ? IC.up : IC.down}</div>
          <div class="tx-info">
            <div class="tx-desc">${t.desc}</div>
            <div class="tx-sub">${t.date} &middot; ${t.type === 'qarz' ? "Qarz" : "To'lov"}</div>
          </div>
          <div class="tx-amt ${t.type === 'qarz' ? 'out' : 'in'}">${t.type === 'qarz' ? '−' : '+'}${fmt(t.amount)}</div>
          <button class="tx-del" onclick="deleteTx(${t.id})" aria-label="O'chirish">${IC.trash}</button>
        </div>`).join('')}
    </div>` : ''}
  `;
}

/* ── ALL TRANSACTIONS ── */
function renderAllTx(c) {
  const sorted = [...DATA.transactions].sort((a, z) => z.date.localeCompare(a.date));
  c.innerHTML = `
    <div class="section-title">Barcha tranzaktsiyalar (${sorted.length})</div>
    ${sorted.length === 0 ? `<div class="empty">${IC.empty}<div>Tranzaktsiya mavjud emas</div></div>` : ''}
    ${sorted.length > 0 ? `<div class="card">
      ${sorted.map(t => {
    const ct = DATA.contacts.find(x => x.id === t.cid);
    return `<div class="tx-item">
          <div class="tx-icon ${t.type === 'qarz' ? 'out' : 'in'}">${t.type === 'qarz' ? IC.up : IC.down}</div>
          <div class="tx-info">
            <div class="tx-desc">${t.desc}</div>
            <div class="tx-sub">${ct ? ct.name : '—'} &middot; ${t.date}</div>
          </div>
          <div class="tx-amt ${t.type === 'qarz' ? 'out' : 'in'}">${t.type === 'qarz' ? '−' : '+'}${fmt(t.amount)}</div>
          <button class="tx-del" onclick="deleteTx(${t.id})" aria-label="O'chirish">${IC.trash}</button>
        </div>`;
  }).join('')}
    </div>` : ''}
  `;
}

/* ── SUMMARY ── */
function renderSummary(c) {
  const debtors = DATA.contacts.filter(ct => balance(ct.id) > 0).sort((a, b) => balance(b.id) - balance(a.id));
  const pct = totalGiven() > 0 ? Math.min(100, Math.round(totalPaid() / totalGiven() * 100)) : 0;

  c.innerHTML = `
    <div class="metrics-grid">
      <div class="metric">
        <div class="metric-val" style="color:var(--danger-text)">${fmt(totalDebt())}</div>
        <div class="metric-lbl">Umumiy qarz</div>
      </div>
      <div class="metric">
        <div class="metric-val" style="color:var(--success-text)">${fmt(totalPaid())}</div>
        <div class="metric-lbl">To'langan</div>
      </div>
      <div class="metric">
        <div class="metric-val" style="color:var(--accent)">${DATA.contacts.length}</div>
        <div class="metric-lbl">Kontaktlar</div>
      </div>
    </div>

    <div class="card" style="margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font-size:14px;font-weight:500">Umumiy to'lash holati</span>
        <span class="chip">${pct}%</span>
      </div>
      <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
      <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text3);margin-top:8px">
        <span>Berildi: ${fmt(totalGiven())}</span>
        <span>To'landi: ${fmt(totalPaid())}</span>
      </div>
    </div>

    <div class="section-title">Qarzdorlar (${debtors.length})</div>
    ${debtors.length === 0 ? `<div class="empty">
      <span style="font-size:36px;display:block;margin-bottom:8px">✅</span>
      <div>Hamma hisob-kitob qilgan!</div>
    </div>` : ''}
    ${debtors.map(ct => {
    const b = balance(ct.id);
    const col = getColor(ct.color);
    return `<div class="card" onclick="openContact(${ct.id})" style="cursor:pointer">
        <div class="contact-row">
          <div class="avatar" style="background:${col.bg};color:${col.fg}">${initials(ct.name)}</div>
          <div class="contact-info">
            <div class="contact-name">${ct.name}</div>
            <div class="contact-meta">${ct.phone}</div>
          </div>
          <span class="badge badge-danger">${fmt(b)}</span>
        </div>
      </div>`;
  }).join('')}

    <div class="section-title" style="margin-top:16px">Statistika</div>
    <div class="card">
      ${[
      ['Jami tranzaktsiyalar', DATA.transactions.length + ' ta'],
      ['Qarz berish soni', DATA.transactions.filter(t => t.type === 'qarz').length + ' ta'],
      ["To'lov soni", DATA.transactions.filter(t => t.type === 'tolov').length + ' ta'],
      ['Aktiv qarzdorlar', debtors.length + ' ta'],
    ].map(([l, v]) => `
        <div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--border)">
          <span style="font-size:14px;color:var(--text2)">${l}</span>
          <span style="font-size:14px;font-weight:600;color:var(--text)">${v}</span>
        </div>`).join('')}
      <div style="display:flex;justify-content:space-between;padding:9px 0">
        <span style="font-size:14px;color:var(--text2)">Qolgan qarz</span>
        <span style="font-size:14px;font-weight:700;color:var(--danger-text)">${fmt(totalDebt())}</span>
      </div>
    </div>
  `;
}

/* ── MODALS ── */
function showModal(html) {
  document.getElementById('modal-root').innerHTML = `
    <div class="modal-overlay" id="overlay" onclick="closeOnOverlay(event)">
      <div class="modal"><div class="modal-handle"></div>${html}</div>
    </div>`;
}
function closeModal() { document.getElementById('modal-root').innerHTML = ''; }
function closeOnOverlay(e) { if (e.target.id === 'overlay') closeModal(); }

/* Add Contact */
function openAddContact() {
  showModal(`
    <h2>Yangi kontakt qo'shish</h2>
    <div class="form-group">
      <label>Ism Familiya *</label>
      <input type="text" id="f-name" placeholder="Masalan: Alisher Karimov" autofocus />
    </div>
    <div class="form-group">
      <label>Telefon raqam</label>
      <input type="tel" id="f-phone" placeholder="+998 90 000 00 00" />
    </div>
    <p class="hint">* majburiy maydon</p>
    <div class="btn-row">
      <button class="btn btn-cancel" onclick="closeModal()">Bekor</button>
      <button class="btn btn-primary" onclick="saveContact()">Saqlash</button>
    </div>
  `);
}
function saveContact() {
  const name = document.getElementById('f-name').value.trim();
  const phone = document.getElementById('f-phone').value.trim();
  if (!name) { document.getElementById('f-name').style.borderColor = 'var(--danger)'; return; }
  DATA.contacts.push({ id: ++UI.nextId, name, phone: phone || "— telefon yo'q", color: DATA.contacts.length });
  closeModal(); render();
}

/* Add Purchase (qarz, from contact) */
function openAddPurchase(cid) {
  const ct = DATA.contacts.find(x => x.id === cid);
  showModal(`
    <h2>${ct.name} — Xarid qo'shish</h2>
    <div class="form-group">
      <label>Mahsulot nomi *</label>
      <input type="text" id="f-desc" placeholder="Masalan: Un 25kg, Shakar 5kg" autofocus />
    </div>
    <div class="form-group">
      <label>Narxi (so'm) *</label>
      <input type="number" id="f-amount" placeholder="150000" min="1" inputmode="numeric" />
    </div>
    <div class="form-group">
      <label>Sana</label>
      <input type="date" id="f-date" value="${todayStr()}" />
    </div>
    <div class="btn-row">
      <button class="btn btn-cancel" onclick="closeModal()">Bekor</button>
      <button class="btn btn-primary" onclick="savePurchase(${cid})"
        style="background:var(--danger)">Qarz yozish</button>
    </div>
  `);
}
function savePurchase(cid) {
  const desc = document.getElementById('f-desc').value.trim();
  const amount = parseFloat(document.getElementById('f-amount').value);
  const date = document.getElementById('f-date').value || todayStr();
  if (!desc || !amount || amount <= 0) return;
  DATA.transactions.push({ id: ++UI.nextId, cid, type: 'qarz', amount, desc, date });
  closeModal();
  UI.selectedCid = cid; updateFab(); render();
}

/* Add Payment (tolov, from contact) */
function openAddPayment(cid) {
  const ct = DATA.contacts.find(x => x.id === cid);
  const b = balance(cid);
  showModal(`
    <h2>${ct.name} — To'lov qabul qilish</h2>
    ${b > 0 ? `<div style="background:var(--warning-bg);border:1px solid #fbbf24;border-radius:var(--radius);padding:10px 13px;margin-bottom:14px;font-size:13px;color:var(--warning-text)">
      Joriy qarz: <b>${fmt(b)}</b>
    </div>`: ''}
    <div class="form-group">
      <label>Summa (so'm) *</label>
      <input type="number" id="f-amount" placeholder="${b > 0 ? b : 100000}" min="1"
        inputmode="numeric" value="${b > 0 ? b : ''}" autofocus />
    </div>
    <div class="form-group">
      <label>Izoh</label>
      <input type="text" id="f-desc" placeholder="Naqd to'lov" value="To'lov" />
    </div>
    <div class="form-group">
      <label>Sana</label>
      <input type="date" id="f-date" value="${todayStr()}" />
    </div>
    <div class="btn-row">
      <button class="btn btn-cancel" onclick="closeModal()">Bekor</button>
      <button class="btn btn-primary" onclick="savePayment(${cid})"
        style="background:var(--success)">Qabul qilish</button>
    </div>
  `);
}
function savePayment(cid) {
  const amount = parseFloat(document.getElementById('f-amount').value);
  const desc = document.getElementById('f-desc').value.trim() || "To'lov";
  const date = document.getElementById('f-date').value || todayStr();
  if (!amount || amount <= 0) return;
  DATA.transactions.push({ id: ++UI.nextId, cid, type: 'tolov', amount, desc, date });
  closeModal();
  UI.selectedCid = cid; updateFab(); render();
}

/* Add Transaction (general, from transactions tab) */
function openAddTransaction() {
  const ctOpts = DATA.contacts.map(ct => `<option value="${ct.id}">${ct.name}</option>`).join('');
  if (!DATA.contacts.length) {
    showModal(`<h2>Kontakt yo'q</h2>
      <p style="color:var(--text2);font-size:14px;margin-bottom:16px">Avval kontakt qo'shing.</p>
      <div class="btn-row">
        <button class="btn btn-cancel" onclick="closeModal()">Yopish</button>
        <button class="btn btn-primary" onclick="closeModal();showTab('contacts');openAddContact()">Kontakt qo'shish</button>
      </div>`);
    return;
  }
  showModal(`
    <h2>Tranzaktsiya qo'shish</h2>
    <div class="form-group">
      <label>Kontakt *</label>
      <select id="f-cid">${ctOpts}</select>
    </div>
    <div class="form-group">
      <label>Turi *</label>
      <select id="f-type">
        <option value="qarz">Qarz (tovar berish)</option>
        <option value="tolov">To'lov qabul qilish</option>
      </select>
    </div>
    <div class="form-group">
      <label>Summa (so'm) *</label>
      <input type="number" id="f-amount" placeholder="100000" min="1" inputmode="numeric" autofocus />
    </div>
    <div class="form-group">
      <label>Izoh</label>
      <input type="text" id="f-desc" placeholder="Tovar nomi yoki izoh" />
    </div>
    <div class="form-group">
      <label>Sana</label>
      <input type="date" id="f-date" value="${todayStr()}" />
    </div>
    <div class="btn-row">
      <button class="btn btn-cancel" onclick="closeModal()">Bekor</button>
      <button class="btn btn-primary" onclick="saveTx()">Saqlash</button>
    </div>
  `);
}
function saveTx() {
  const cid = parseInt(document.getElementById('f-cid').value);
  const type = document.getElementById('f-type').value;
  const amount = parseFloat(document.getElementById('f-amount').value);
  const desc = document.getElementById('f-desc').value.trim() || (type === 'qarz' ? 'Tovar' : "To'lov");
  const date = document.getElementById('f-date').value || todayStr();
  if (!amount || amount <= 0) return;
  DATA.transactions.push({ id: ++UI.nextId, cid, type, amount, desc, date });
  closeModal(); render();
}

/* ── DELETE ── */
function deleteContact(cid) {
  if (!confirm("Bu kontakt va barcha tranzaktsiyalari o'chiriladi. Davom etasizmi?")) return;
  DATA.contacts = DATA.contacts.filter(c => c.id !== cid);
  DATA.transactions = DATA.transactions.filter(t => t.cid !== cid);
  UI.selectedCid = null;
  updateFab(); render();
}
function deleteTx(id) {
  DATA.transactions = DATA.transactions.filter(t => t.id !== id);
  render();
}

/* ── BOOT ── */
render();
