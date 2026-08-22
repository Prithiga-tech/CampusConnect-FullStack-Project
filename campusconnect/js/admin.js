/* ============================================================
   Admin Panel logic
   Requires an authenticated session with is_admin = true.
   Falls back to read-only demo data if the PHP/MySQL backend
   isn't reachable, so the UI can still be explored.
   ============================================================ */

const demoStats = {
  counts: { users: 5, marketplace: 6, rentals: 6, bookings: 3, lost_found: 6, open_reports: 4, messages: 5, new_messages: 3 },
  recent_users: [
    { id: 1, full_name: 'Aarav Sharma', email: 'aarav.sharma@campus.edu', department: 'Computer Science', created_at: '2026-07-10' },
    { id: 2, full_name: 'Diya Patel', email: 'diya.patel@campus.edu', department: 'Electrical Engineering', created_at: '2026-07-08' },
    { id: 3, full_name: 'Rohan Kumar', email: 'rohan.kumar@campus.edu', department: 'Mechanical Engineering', created_at: '2026-07-05' },
  ],
  recent_messages: [
    { id: 1, name: 'Kabir Singh', email: 'kabir.singh@campus.edu', subject: 'Question about rentals', status: 'New', created_at: '2026-07-14' },
    { id: 2, name: 'Priya Menon', email: 'priya.menon@campus.edu', subject: 'Account verification issue', status: 'New', created_at: '2026-07-12' },
  ],
};

const demoUsers = [
  { id: 1, full_name: 'Aarav Sharma', email: 'aarav.sharma@campus.edu', student_id: 'CS2023001', department: 'Computer Science', is_admin: 0, status: 'Active', created_at: '2026-07-10' },
  { id: 2, full_name: 'Diya Patel', email: 'diya.patel@campus.edu', student_id: 'EE2023045', department: 'Electrical Engineering', is_admin: 0, status: 'Active', created_at: '2026-07-08' },
  { id: 3, full_name: 'Rohan Kumar', email: 'rohan.kumar@campus.edu', student_id: 'ME2023078', department: 'Mechanical Engineering', is_admin: 0, status: 'Active', created_at: '2026-07-05' },
  { id: 4, full_name: 'Sara Iyer', email: 'sara.iyer@campus.edu', student_id: 'BT2023019', department: 'Biotechnology', is_admin: 0, status: 'Suspended', created_at: '2026-06-30' },
  { id: 6, full_name: 'Admin User', email: 'admin@campusconnect.edu', student_id: '—', department: 'Platform Administration', is_admin: 1, status: 'Active', created_at: '2026-06-01' },
];

let isDemoMode = false;

/* ---------- Access check ---------- */
(async function initAdmin() {
  const res = await apiRequest('admin/stats.php', 'GET');
  if (res.success) {
    localStorage.setItem('cc-is-admin', 'true');
    document.getElementById('adminShell').style.display = '';
    renderOverview(res);
    loadAllTabs();
  } else if (res.message && res.message.toLowerCase().includes('admin access required')) {
    document.getElementById('accessGate').style.display = 'flex';
  } else {
    // Backend unreachable or not logged in — show demo mode so the UI is still explorable
    isDemoMode = true;
    document.getElementById('adminShell').style.display = '';
    showToast('Showing demo data — connect the PHP/MySQL backend and log in as an admin for live data.', 'warn', 6000);
    renderOverview(demoStats);
    loadAllTabs();
  }
})();

/* ---------- Sidebar tab switching ---------- */
document.querySelectorAll('.sidebar-link[data-tab]').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.sidebar-link[data-tab]').forEach(l => l.classList.remove('active'));
    document.querySelectorAll('.admin-tabpanel').forEach(p => p.classList.remove('active'));
    link.classList.add('active');
    document.getElementById('tab-' + link.dataset.tab).classList.add('active');
  });
});

/* ---------- Overview ---------- */
function renderOverview(res) {
  const c = res.counts;
  const grid = document.getElementById('statsGrid');
  grid.innerHTML = `
    <div class="quick-card reveal in"><div class="qi" style="background:var(--primary)"><i class="fa-solid fa-users"></i></div><div class="stat-num" style="font-size:1.6rem;color:var(--text)">${c.users}</div><div class="text-muted" style="font-size:.85rem">Total Users</div></div>
    <div class="quick-card reveal in"><div class="qi" style="background:var(--secondary)"><i class="fa-solid fa-shop"></i></div><div class="stat-num" style="font-size:1.6rem;color:var(--text)">${c.marketplace}</div><div class="text-muted" style="font-size:.85rem">Marketplace Items</div></div>
    <div class="quick-card reveal in"><div class="qi" style="background:var(--accent)"><i class="fa-solid fa-repeat"></i></div><div class="stat-num" style="font-size:1.6rem;color:var(--text)">${c.rentals}</div><div class="text-muted" style="font-size:.85rem">Rental Listings</div></div>
    <div class="quick-card reveal in"><div class="qi" style="background:#f59e0b"><i class="fa-solid fa-magnifying-glass-location"></i></div><div class="stat-num" style="font-size:1.6rem;color:var(--text)">${c.open_reports}</div><div class="text-muted" style="font-size:.85rem">Open Lost &amp; Found</div></div>
  `;

  const usersList = document.getElementById('recentUsersList');
  usersList.innerHTML = res.recent_users.map(u => `
    <div class="activity-row">
      <div class="mini-avatar">${initials(u.full_name)}</div>
      <div style="flex:1"><strong>${u.full_name}</strong><div class="text-muted" style="font-size:.83rem">${u.email} · ${u.department || 'No department'}</div></div>
      <span class="text-muted" style="font-size:.8rem">${formatDate(u.created_at)}</span>
    </div>`).join('') || '<p class="text-muted">No users yet.</p>';

  const msgList = document.getElementById('recentMessagesList');
  msgList.innerHTML = res.recent_messages.map(m => `
    <div class="activity-row">
      <div class="activity-icon" style="background:${m.status === 'New' ? 'var(--secondary)' : 'var(--border)'}"><i class="fa-solid fa-envelope"></i></div>
      <div style="flex:1"><strong>${m.subject || 'No subject'}</strong><div class="text-muted" style="font-size:.83rem">${m.name} · ${formatDate(m.created_at)}</div></div>
      <span class="badge ${m.status === 'New' ? 'badge-blue' : 'badge-green'}">${m.status}</span>
    </div>`).join('') || '<p class="text-muted">No messages yet.</p>';

  const badge = document.getElementById('msgBadge');
  if (c.new_messages > 0) { badge.textContent = c.new_messages; badge.style.display = ''; } else { badge.style.display = 'none'; }
}

function initials(name) { return (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(); }
function formatDate(d) { if (!d) return '—'; return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }

/* ---------- Confirm modal helper ---------- */
function confirmAction(title, text, onConfirm) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmText').textContent = text;
  const btn = document.getElementById('confirmActionBtn');
  const freshBtn = btn.cloneNode(true);
  btn.replaceWith(freshBtn);
  freshBtn.addEventListener('click', async () => { closeModal('confirmModal'); await onConfirm(); });
  openModal('confirmModal');
}

/* ---------- Load all tabs in parallel ---------- */
function loadAllTabs() {
  loadUsers();
  loadMarketplace();
  loadRentals();
  loadLostFound();
  loadMessages();
}

document.getElementById('refreshBtn').addEventListener('click', async () => {
  const res = isDemoMode ? demoStats : await apiRequest('admin/stats.php', 'GET');
  renderOverview(res.success !== undefined ? res : res);
  loadAllTabs();
  showToast('Dashboard refreshed.', 'success', 2000);
});

/* ---------- Users tab ---------- */
async function loadUsers(search = '') {
  const body = document.getElementById('usersTableBody');
  const empty = document.getElementById('usersEmpty');
  let users;
  if (isDemoMode) {
    users = demoUsers.filter(u => !search || (u.full_name + u.email).toLowerCase().includes(search.toLowerCase()));
  } else {
    const res = await apiRequest(`admin/users.php?search=${encodeURIComponent(search)}`, 'GET');
    users = res.success ? res.users : [];
  }
  empty.style.display = users.length ? 'none' : 'block';
  body.innerHTML = users.map(u => `
    <tr>
      <td><div class="name-cell"><div class="mini-avatar">${initials(u.full_name)}</div><div><strong>${u.full_name}</strong><div class="text-muted" style="font-size:.78rem">${u.student_id || '—'}</div></div></div></td>
      <td>${u.email}</td>
      <td>${u.department || '—'}</td>
      <td>${u.is_admin == 1 ? '<span class="badge badge-blue">Admin</span>' : '<span class="badge badge-green">Student</span>'}</td>
      <td>${u.status === 'Suspended' ? '<span class="badge badge-red">Suspended</span>' : '<span class="badge badge-green">Active</span>'}</td>
      <td class="text-muted">${formatDate(u.created_at)}</td>
      <td>
        <div class="row-actions">
          ${u.status === 'Suspended'
            ? `<button data-id="${u.id}" data-action="activate" class="user-action"><i class="fa-solid fa-circle-check"></i> Activate</button>`
            : `<button data-id="${u.id}" data-action="suspend" class="user-action"><i class="fa-solid fa-ban"></i> Suspend</button>`}
          ${u.is_admin == 1
            ? `<button data-id="${u.id}" data-action="demote" class="user-action"><i class="fa-solid fa-user-minus"></i> Demote</button>`
            : `<button data-id="${u.id}" data-action="promote" class="user-action"><i class="fa-solid fa-user-shield"></i> Promote</button>`}
          <button data-id="${u.id}" data-name="${u.full_name}" class="user-delete danger"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>`).join('');

  body.querySelectorAll('.user-action').forEach(btn => btn.addEventListener('click', async () => {
    const id = btn.dataset.id, action = btn.dataset.action;
    if (isDemoMode) { showToast('Connect the backend to perform this action for real.', 'warn'); return; }
    const res = await apiRequest(`admin/users.php?id=${id}&action=${action}`, 'PUT');
    showToast(res.message || (res.success ? 'Updated.' : 'Action failed.'), res.success ? 'success' : 'error');
    if (res.success) loadUsers(document.getElementById('userSearch').value.trim());
  }));

  body.querySelectorAll('.user-delete').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.id, name = btn.dataset.name;
    confirmAction(`Remove ${name}?`, 'This will permanently delete the user and cannot be undone.', async () => {
      if (isDemoMode) { showToast('Connect the backend to perform this action for real.', 'warn'); return; }
      const res = await apiRequest(`admin/users.php?id=${id}`, 'DELETE');
      showToast(res.message || (res.success ? 'User removed.' : 'Could not remove user.'), res.success ? 'success' : 'error');
      if (res.success) loadUsers(document.getElementById('userSearch').value.trim());
    });
  }));
}

let userSearchTimeout;
document.getElementById('userSearch').addEventListener('input', (e) => {
  clearTimeout(userSearchTimeout);
  userSearchTimeout = setTimeout(() => loadUsers(e.target.value.trim()), 300);
});

/* ---------- Marketplace tab ---------- */
async function loadMarketplace() {
  const body = document.getElementById('marketplaceTableBody');
  const empty = document.getElementById('marketplaceEmpty');
  const res = await apiRequest('marketplace.php', 'GET');
  const items = res.success ? res.items : [];
  empty.style.display = items.length ? 'none' : 'block';
  body.innerHTML = items.map(item => `
    <tr>
      <td><strong>${item.title}</strong></td>
      <td>${item.seller_name || '—'}</td>
      <td>${item.category}</td>
      <td>$${Number(item.price).toFixed(2)}</td>
      <td><span class="badge ${item.status === 'Available' ? 'badge-green' : 'badge-amber'}">${item.status}</span></td>
      <td class="text-muted">${formatDate(item.created_at)}</td>
      <td><div class="row-actions"><button data-id="${item.id}" data-title="${item.title}" class="mp-delete danger"><i class="fa-solid fa-trash"></i> Remove</button></div></td>
    </tr>`).join('');

  body.querySelectorAll('.mp-delete').forEach(btn => btn.addEventListener('click', () => {
    confirmAction(`Remove "${btn.dataset.title}"?`, 'This listing will be permanently deleted.', async () => {
      const r = await apiRequest(`marketplace.php?id=${btn.dataset.id}`, 'DELETE');
      showToast(r.message || (r.success ? 'Listing removed.' : 'Could not remove listing.'), r.success ? 'success' : 'error');
      if (r.success) loadMarketplace();
    });
  }));
}

/* ---------- Rentals tab ---------- */
async function loadRentals() {
  const body = document.getElementById('rentalsTableBody');
  const empty = document.getElementById('rentalsEmpty');
  const res = await apiRequest('rental.php', 'GET');
  const items = res.success ? res.items : [];
  empty.style.display = items.length ? 'none' : 'block';
  body.innerHTML = items.map(item => `
    <tr>
      <td><strong>${item.title}</strong></td>
      <td>${item.owner_name || '—'}</td>
      <td>${item.category}</td>
      <td>$${Number(item.rate_per_day).toFixed(2)}</td>
      <td><span class="badge ${item.availability === 'Available' ? 'badge-green' : 'badge-amber'}">${item.availability}</span></td>
      <td class="text-muted">${formatDate(item.created_at)}</td>
      <td><div class="row-actions"><button data-id="${item.id}" data-title="${item.title}" class="rn-delete danger"><i class="fa-solid fa-trash"></i> Remove</button></div></td>
    </tr>`).join('');

  body.querySelectorAll('.rn-delete').forEach(btn => btn.addEventListener('click', () => {
    confirmAction(`Remove "${btn.dataset.title}"?`, 'This rental listing will be permanently deleted.', async () => {
      const r = await apiRequest(`rental.php?id=${btn.dataset.id}`, 'DELETE');
      showToast(r.message || (r.success ? 'Listing removed.' : 'Could not remove listing.'), r.success ? 'success' : 'error');
      if (r.success) loadRentals();
    });
  }));
}

/* ---------- Lost & Found tab ---------- */
async function loadLostFound() {
  const body = document.getElementById('lostfoundTableBody');
  const empty = document.getElementById('lostfoundEmpty');
  const res = await apiRequest('lostfound.php', 'GET');
  const items = res.success ? res.items : [];
  empty.style.display = items.length ? 'none' : 'block';
  body.innerHTML = items.map(item => `
    <tr>
      <td><strong>${item.title}</strong></td>
      <td>${item.reporter_name || '—'}</td>
      <td><span class="badge ${item.type === 'Lost' ? 'badge-red' : 'badge-blue'}">${item.type}</span></td>
      <td>${item.location || '—'}</td>
      <td><span class="badge ${item.status === 'Open' ? 'badge-amber' : 'badge-green'}">${item.status}</span></td>
      <td class="text-muted">${formatDate(item.created_at)}</td>
      <td><div class="row-actions"><button data-id="${item.id}" data-title="${item.title}" class="lf-delete danger"><i class="fa-solid fa-trash"></i> Remove</button></div></td>
    </tr>`).join('');

  body.querySelectorAll('.lf-delete').forEach(btn => btn.addEventListener('click', () => {
    confirmAction(`Remove "${btn.dataset.title}"?`, 'This report will be permanently deleted.', async () => {
      const r = await apiRequest(`lostfound.php?id=${btn.dataset.id}`, 'DELETE');
      showToast(r.message || (r.success ? 'Report removed.' : 'Could not remove report.'), r.success ? 'success' : 'error');
      if (r.success) loadLostFound();
    });
  }));
}

/* ---------- Messages tab ---------- */
async function loadMessages() {
  const body = document.getElementById('messagesTableBody');
  const empty = document.getElementById('messagesEmpty');
  let messages;
  if (isDemoMode) {
    messages = demoStats.recent_messages;
  } else {
    const res = await apiRequest('admin/messages.php', 'GET');
    messages = res.success ? res.messages : [];
  }
  empty.style.display = messages.length ? 'none' : 'block';
  body.innerHTML = messages.map(m => `
    <tr>
      <td><strong>${m.name}</strong><div class="text-muted" style="font-size:.78rem">${m.email}</div></td>
      <td>${m.subject || '—'}</td>
      <td style="max-width:260px"><span class="text-muted">${(m.message || '').slice(0, 70)}${m.message && m.message.length > 70 ? '…' : ''}</span></td>
      <td><span class="badge ${m.status === 'New' ? 'badge-blue' : 'badge-green'}">${m.status}</span></td>
      <td class="text-muted">${formatDate(m.created_at)}</td>
      <td>
        <div class="row-actions">
          ${m.status === 'New' ? `<button data-id="${m.id}" class="msg-read"><i class="fa-solid fa-envelope-open"></i> Mark Read</button>` : ''}
          <button data-id="${m.id}" class="msg-delete danger"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>`).join('');

  body.querySelectorAll('.msg-read').forEach(btn => btn.addEventListener('click', async () => {
    if (isDemoMode) { showToast('Connect the backend to perform this action for real.', 'warn'); return; }
    const r = await apiRequest(`admin/messages.php?id=${btn.dataset.id}`, 'PUT');
    if (r.success) loadMessages();
  }));
  body.querySelectorAll('.msg-delete').forEach(btn => btn.addEventListener('click', () => {
    confirmAction('Delete this message?', 'This cannot be undone.', async () => {
      if (isDemoMode) { showToast('Connect the backend to perform this action for real.', 'warn'); return; }
      const r = await apiRequest(`admin/messages.php?id=${btn.dataset.id}`, 'DELETE');
      showToast(r.message || (r.success ? 'Message deleted.' : 'Could not delete message.'), r.success ? 'success' : 'error');
      if (r.success) loadMessages();
    });
  }));
}

/* ---------- Logout ---------- */
document.getElementById('logoutLink').addEventListener('click', async (e) => {
  e.preventDefault();
  await apiRequest('logout.php', 'POST');
  localStorage.setItem('cc-is-admin', 'false');
  window.location.href = 'login.html';
});
