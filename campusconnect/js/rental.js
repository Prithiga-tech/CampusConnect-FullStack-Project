/* ============================================================
   Rental Hub page logic
   ============================================================ */

const demoRentals = [
  { id: 1, title: 'Canon DSLR Camera', description: 'Great for photography projects and events. Comes with extra battery and 32GB card.', category: 'Electronics', rate_per_day: 12, image_url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?q=80&w=600&auto=format&fit=crop', owner_name: 'Diya Patel', availability: 'Available' },
  { id: 2, title: 'Electric Drill Set', description: 'Cordless drill with full bit set. Perfect for dorm projects.', category: 'Tools', rate_per_day: 6, image_url: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?q=80&w=600&auto=format&fit=crop', owner_name: 'Kabir Singh', availability: 'Available' },
  { id: 3, title: 'Camping Tent (4-person)', description: 'Waterproof, easy setup — great for weekend trips.', category: 'Sports', rate_per_day: 15, image_url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?q=80&w=600&auto=format&fit=crop', owner_name: 'Sara Iyer', availability: 'Rented' },
  { id: 4, title: 'Halloween Costume Set', description: 'Full costume with accessories, dry cleaned after every use.', category: 'Costumes', rate_per_day: 8, image_url: 'https://images.unsplash.com/photo-1509557965875-b88c97052f0e?q=80&w=600&auto=format&fit=crop', owner_name: 'Meera Nair', availability: 'Available' },
  { id: 5, title: 'Portable Projector', description: 'HD projector, ideal for movie nights and presentations.', category: 'Electronics', rate_per_day: 10, image_url: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=600&auto=format&fit=crop', owner_name: 'Rohan Kumar', availability: 'Available' },
  { id: 6, title: 'Badminton Racket Set', description: 'Two rackets and a tube of shuttlecocks included.', category: 'Sports', rate_per_day: 4, image_url: 'https://images.unsplash.com/photo-1521537634581-0dced2fee2ef?q=80&w=600&auto=format&fit=crop', owner_name: 'Aarav Sharma', availability: 'Available' },
];

let currentRentals = [];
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

async function loadRentals() {
  grid.innerHTML = skeletonCards();
  const params = new URLSearchParams();
  if (currentSearch) params.set('search', currentSearch);
  if (currentCategory !== 'All') params.set('category', currentCategory);

  const res = await apiRequest(`rental.php?${params.toString()}`, 'GET');
  currentRentals = (res.success && res.items && res.items.length) ? res.items : filterDemo();
  renderItems(currentRentals);
}

function filterDemo() {
  return demoRentals.filter(item => {
    const matchesCat = currentCategory === 'All' || item.category === currentCategory;
    const matchesSearch = !currentSearch || (item.title + item.description).toLowerCase().includes(currentSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });
}

function renderItems(items) {
  grid.innerHTML = '';
  emptyState.style.display = items.length ? 'none' : 'block';
  items.forEach((item, i) => {
    const available = item.availability === 'Available';
    const card = document.createElement('div');
    card.className = 'item-card reveal';
    card.style.transitionDelay = `${i * 0.05}s`;
    card.innerHTML = `
      <div class="item-media">
        <img src="${item.image_url}" alt="${item.title}">
        <span class="item-badge">${item.category}</span>
      </div>
      <div class="item-body">
        <h4>${item.title}</h4>
        <div class="item-meta"><i class="fa-solid fa-user"></i> ${item.owner_name || 'Student Owner'} · <span class="badge ${available ? 'badge-green' : 'badge-amber'}">${item.availability}</span></div>
        <div class="item-foot">
          <span class="item-price">$${Number(item.rate_per_day).toFixed(2)}<small class="text-muted" style="font-weight:500">/day</small></span>
          <button class="btn btn-sm ${available ? 'btn-primary' : 'btn-outline'} ripple rent-btn" data-id="${item.id}" ${available ? '' : 'disabled'}>${available ? 'Rent Now' : 'Unavailable'}</button>
        </div>
      </div>`;
    grid.appendChild(card);
    revealObserver.observe(card);
  });

  grid.querySelectorAll('.rent-btn').forEach(btn => btn.addEventListener('click', () => openRentModal(btn.dataset.id)));
}

function openRentModal(id) {
  const item = currentRentals.find(i => String(i.id) === String(id)) || demoRentals.find(i => String(i.id) === String(id));
  if (!item) return;
  document.getElementById('rentContent').innerHTML = `
    <div class="modal-head">
      <h3>Rent "${item.title}"</h3>
      <button class="modal-close" onclick="closeModal('rentModal')"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <img src="${item.image_url}" alt="${item.title}" style="width:100%; border-radius:14px; margin-bottom:18px; max-height:220px; object-fit:cover">
    <p class="text-muted" style="margin-bottom:18px">${item.description}</p>
    <div class="grid-2">
      <div class="field"><label>Start Date</label><input type="date" id="rentStart"></div>
      <div class="field"><label>End Date</label><input type="date" id="rentEnd"></div>
    </div>
    <div class="flex items-center" style="justify-content:space-between; margin:14px 0 20px">
      <span class="text-muted">Rate</span><strong>$${Number(item.rate_per_day).toFixed(2)} / day</strong>
    </div>
    <div class="flex items-center" style="justify-content:space-between; margin-bottom:20px">
      <span class="text-muted">Estimated Total</span><strong id="rentTotal" style="color:var(--primary-dark); font-size:1.15rem">$0.00</strong>
    </div>
    <button class="btn btn-primary btn-block ripple" id="confirmRentBtn"><i class="fa-solid fa-calendar-check"></i> Confirm Booking</button>
  `;
  const startEl = document.getElementById('rentStart');
  const endEl = document.getElementById('rentEnd');
  const totalEl = document.getElementById('rentTotal');
  const updateTotal = () => {
    const s = new Date(startEl.value), e = new Date(endEl.value);
    const days = (e - s) / 86400000;
    totalEl.textContent = '$' + (days > 0 ? (days * item.rate_per_day).toFixed(2) : '0.00');
  };
  startEl.addEventListener('change', updateTotal);
  endEl.addEventListener('change', updateTotal);

  document.getElementById('confirmRentBtn').addEventListener('click', async () => {
    if (!startEl.value || !endEl.value || new Date(endEl.value) <= new Date(startEl.value)) {
      showToast('Please select a valid date range.', 'error');
      return;
    }
    const res = await apiRequest(`rental.php?action=book&id=${item.id}`, 'POST', { start_date: startEl.value, end_date: endEl.value });
    closeModal('rentModal');
    if (res.success) {
      showToast('Rental booked successfully!', 'success');
    } else {
      showToast(res.message || 'Log in to book this rental.', 'warn');
    }
    item.availability = 'Rented';
    loadRentals();
  });
  openModal('rentModal');
}

document.querySelectorAll('.filter-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  currentCategory = chip.dataset.cat;
  loadRentals();
}));

let searchTimeout;
document.getElementById('searchInput').addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => { currentSearch = e.target.value.trim(); loadRentals(); }, 350);
});

document.getElementById('addRentalForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById('r-title').value.trim(),
    description: document.getElementById('r-desc').value.trim(),
    category: document.getElementById('r-category').value,
    rate_per_day: document.getElementById('r-rate').value,
    image_url: document.getElementById('r-image').value.trim(),
  };
  if (!payload.title || !payload.rate_per_day) { showToast('Please enter a title and daily rate.', 'error'); return; }

  const res = await apiRequest('rental.php', 'POST', payload);
  closeModal('addRentalModal');
  if (res.success) {
    showToast('Your item is now listed for rent!', 'success');
  } else {
    showToast(res.message || 'Log in to list an item. Showing it locally for now.', 'warn');
    demoRentals.unshift({ id: Date.now(), ...payload, rate_per_day: Number(payload.rate_per_day), owner_name: 'You', availability: 'Available' });
  }
  e.target.reset();
  loadRentals();
});

loadRentals();
