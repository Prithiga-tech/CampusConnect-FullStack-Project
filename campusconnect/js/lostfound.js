/* ============================================================
   Lost & Found page logic
   ============================================================ */

const demoLostFound = [
  { id: 1, type: 'Lost', title: 'Blue Hydro Flask Water Bottle', description: 'Navy blue with a campus sticker on the side. Last seen near the library.', category: 'Accessories', location: 'Central Library', date_occurred: '2026-06-28', image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=600&auto=format&fit=crop', reporter_name: 'Aarav Sharma', status: 'Open' },
  { id: 2, type: 'Found', title: 'Student ID Card', description: 'Found near the cafeteria entrance. Name starts with "R".', category: 'Documents', location: 'Main Cafeteria', date_occurred: '2026-06-30', image_url: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?q=80&w=600&auto=format&fit=crop', reporter_name: 'Diya Patel', status: 'Open' },
  { id: 3, type: 'Lost', title: 'Wireless Earbuds Case', description: 'White charging case, left in the lecture hall row 5.', category: 'Electronics', location: 'Lecture Hall B', date_occurred: '2026-06-27', image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600&auto=format&fit=crop', reporter_name: 'Rohan Kumar', status: 'Open' },
  { id: 4, type: 'Found', title: 'Black Umbrella', description: 'Left in the engineering building lobby after the rain.', category: 'Other', location: 'Engineering Block', date_occurred: '2026-07-01', image_url: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=600&auto=format&fit=crop', reporter_name: 'Sara Iyer', status: 'Resolved' },
  { id: 5, type: 'Lost', title: 'Silver Wristwatch', description: 'Family heirloom, engraved initials "M.N." on the back.', category: 'Accessories', location: 'Sports Complex', date_occurred: '2026-06-29', image_url: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600&auto=format&fit=crop', reporter_name: 'Meera Nair', status: 'Open' },
  { id: 6, type: 'Found', title: 'USB Flash Drive', description: '32GB drive labeled "CS Projects". Found in computer lab 3.', category: 'Electronics', location: 'Computer Lab 3', date_occurred: '2026-07-02', image_url: 'https://images.unsplash.com/photo-1618410320928-25228d811631?q=80&w=600&auto=format&fit=crop', reporter_name: 'Kabir Singh', status: 'Open' },
];

let currentReports = [];
let currentType = 'All';
let currentCategory = 'All';
let currentSearch = '';

const grid = document.getElementById('itemGrid');
const emptyState = document.getElementById('emptyState');

function skeletonCards(n = 6) {
  return Array.from({ length: n }).map(() => `
    <div class="item-card">
      <div class="skeleton" style="height:180px"></div>
      <div style="padding:18px">
        <div class="skeleton" style="height:16px;width:80%;margin-bottom:10px"></div>
        <div class="skeleton" style="height:14px;width:50%;margin-bottom:16px"></div>
        <div class="skeleton" style="height:34px;width:100%"></div>
      </div>
    </div>`).join('');
}

async function loadReports() {
  grid.innerHTML = skeletonCards();
  const params = new URLSearchParams();
  if (currentSearch) params.set('search', currentSearch);
  if (currentCategory !== 'All') params.set('category', currentCategory);
  if (currentType !== 'All') params.set('type', currentType);

  const res = await apiRequest(`lostfound.php?${params.toString()}`, 'GET');
  currentReports = (res.success && res.items && res.items.length) ? res.items : filterDemo();
  renderItems(currentReports);
}

function filterDemo() {
  return demoLostFound.filter(item => {
    const matchesType = currentType === 'All' || item.type === currentType;
    const matchesCat = currentCategory === 'All' || item.category === currentCategory;
    const matchesSearch = !currentSearch || (item.title + item.description + item.location).toLowerCase().includes(currentSearch.toLowerCase());
    return matchesType && matchesCat && matchesSearch;
  });
}

function renderItems(items) {
  grid.innerHTML = '';
  emptyState.style.display = items.length ? 'none' : 'block';
  items.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'item-card reveal';
    card.style.transitionDelay = `${i * 0.05}s`;
    card.innerHTML = `
      <div class="item-media">
        <img src="${item.image_url}" alt="${item.title}">
        <span class="item-badge ${item.type.toLowerCase()}">${item.type}</span>
      </div>
      <div class="item-body">
        <h4>${item.title}</h4>
        <div class="item-meta"><i class="fa-solid fa-location-dot"></i> ${item.location || 'Unknown location'}</div>
        <div class="item-meta"><i class="fa-regular fa-calendar"></i> ${formatDate(item.date_occurred)} · <span class="badge ${item.status === 'Open' ? 'badge-amber' : 'badge-green'}">${item.status}</span></div>
        <div class="item-foot">
          <span class="text-muted" style="font-size:.85rem">${item.category}</span>
          <button class="btn btn-sm btn-outline ripple view-btn" data-id="${item.id}">View Details</button>
        </div>
      </div>`;
    grid.appendChild(card);
    revealObserver.observe(card);
  });
  grid.querySelectorAll('.view-btn').forEach(btn => btn.addEventListener('click', () => openDetails(btn.dataset.id)));
}

function formatDate(d) {
  if (!d) return 'Unknown date';
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function openDetails(id) {
  const item = currentReports.find(i => String(i.id) === String(id)) || demoLostFound.find(i => String(i.id) === String(id));
  if (!item) return;
  document.getElementById('detailsContent').innerHTML = `
    <div class="modal-head">
      <h3>${item.title}</h3>
      <button class="modal-close" onclick="closeModal('detailsModal')"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <img src="${item.image_url}" alt="${item.title}" style="width:100%; border-radius:14px; margin-bottom:18px; max-height:240px; object-fit:cover">
    <div class="flex items-center gap-8" style="margin-bottom:14px; flex-wrap:wrap">
      <span class="badge ${item.type === 'Lost' ? 'badge-red' : 'badge-blue'}">${item.type}</span>
      <span class="badge badge-green">${item.category}</span>
      <span class="badge ${item.status === 'Open' ? 'badge-amber' : 'badge-green'}">${item.status}</span>
    </div>
    <p class="text-muted" style="margin-bottom:16px">${item.description || 'No description provided.'}</p>
    <div class="flex items-center gap-8" style="margin-bottom:8px"><i class="fa-solid fa-location-dot text-muted"></i> ${item.location || 'Unknown location'}</div>
    <div class="flex items-center gap-8" style="margin-bottom:20px"><i class="fa-regular fa-calendar text-muted"></i> ${formatDate(item.date_occurred)}</div>
    <span class="text-muted">Reported by <strong>${item.reporter_name || 'a student'}</strong></span>
    <button class="btn btn-primary btn-block ripple" style="margin-top:18px" onclick="contactOwner('${item.reporter_name || 'the reporter'}')"><i class="fa-solid fa-message"></i> Contact ${item.type === 'Lost' ? 'Owner' : 'Finder'}</button>
  `;
  openModal('detailsModal');
}

function contactOwner(name) {
  closeModal('detailsModal');
  showToast(`Your message to ${name} has been sent!`, 'success');
}

document.querySelectorAll('.tab-btn').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  currentType = tab.dataset.type;
  loadReports();
}));

document.querySelectorAll('.filter-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  currentCategory = chip.dataset.cat;
  loadReports();
}));

let searchTimeout;
document.getElementById('searchInput').addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => { currentSearch = e.target.value.trim(); loadReports(); }, 350);
});

function openReportModal(type) {
  document.getElementById('lf-type').value = type;
  document.getElementById('reportModalTitle').textContent = type === 'Lost' ? 'Report a lost item' : 'Report a found item';
  document.getElementById('lf-date').value = new Date().toISOString().split('T')[0];
  openModal('reportModal');
}

document.getElementById('reportForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    type: document.getElementById('lf-type').value,
    title: document.getElementById('lf-title').value.trim(),
    description: document.getElementById('lf-desc').value.trim(),
    category: document.getElementById('lf-category').value,
    location: document.getElementById('lf-location').value.trim(),
    date_occurred: document.getElementById('lf-date').value,
    image_url: document.getElementById('lf-image').value.trim(),
  };
  if (!payload.title) { showToast('Please describe the item.', 'error'); return; }

  const res = await apiRequest('lostfound.php', 'POST', payload);
  closeModal('reportModal');
  if (res.success) {
    showToast(`${payload.type} item report submitted!`, 'success');
  } else {
    showToast(res.message || 'Log in to submit a report. Showing it locally for now.', 'warn');
    demoLostFound.unshift({ id: Date.now(), ...payload, reporter_name: 'You', status: 'Open' });
  }
  e.target.reset();
  loadReports();
});

loadReports();
