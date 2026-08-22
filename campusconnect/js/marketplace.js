/* ============================================================
   Marketplace page logic
   Tries the PHP/MySQL API first; falls back to demo data so the
   page is fully explorable without a live backend.
   ============================================================ */

const demoMarketplace = [
  { id: 1, title: 'Scientific Calculator (Casio fx-991)', description: 'Barely used, all functions working perfectly. Great for engineering courses.', category: 'Electronics', price: 18, condition_type: 'Like New', image_url: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?q=80&w=600&auto=format&fit=crop', seller_name: 'Aarav Sharma', status: 'Available' },
  { id: 2, title: 'Organic Chemistry Textbook Set', description: '3rd edition, includes solutions manual. Some highlighting inside.', category: 'Textbooks', price: 45, condition_type: 'Good', image_url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=600&auto=format&fit=crop', seller_name: 'Diya Patel', status: 'Available' },
  { id: 3, title: 'Compact Study Desk', description: 'Foldable desk, perfect for dorm rooms. Pickup only.', category: 'Furniture', price: 35, condition_type: 'Fair', image_url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?q=80&w=600&auto=format&fit=crop', seller_name: 'Rohan Kumar', status: 'Available' },
  { id: 4, title: 'Mechanical Keyboard', description: 'RGB backlit, blue switches, includes original box.', category: 'Electronics', price: 60, condition_type: 'Like New', image_url: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop', seller_name: 'Sara Iyer', status: 'Available' },
  { id: 5, title: 'Complete Stationery Bundle', description: 'Pens, highlighters, sticky notes, and a planner — all unused.', category: 'Stationery', price: 12, condition_type: 'New', image_url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=600&auto=format&fit=crop', seller_name: 'Meera Nair', status: 'Available' },
  { id: 6, title: 'Data Structures Textbook', description: 'CLRS Introduction to Algorithms, 4th edition. Like new condition.', category: 'Textbooks', price: 55, condition_type: 'Like New', image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=600&auto=format&fit=crop', seller_name: 'Kabir Singh', status: 'Reserved' },
];

let currentItems = [];
let currentCategory = 'All';
let currentSearch = '';
let wishlist = new Set();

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

async function loadMarketplace() {
  grid.innerHTML = skeletonCards();
  const params = new URLSearchParams();
  if (currentSearch) params.set('search', currentSearch);
  if (currentCategory !== 'All') params.set('category', currentCategory);

  const res = await apiRequest(`marketplace.php?${params.toString()}`, 'GET');
  currentItems = (res.success && res.items && res.items.length) ? res.items : filterDemo();
  renderItems(currentItems);
}

function filterDemo() {
  return demoMarketplace.filter(item => {
    const matchesCat = currentCategory === 'All' || item.category === currentCategory;
    const matchesSearch = !currentSearch || (item.title + item.description).toLowerCase().includes(currentSearch.toLowerCase());
    return matchesCat && matchesSearch;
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
        <img src="${item.image_url || 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=600&auto=format&fit=crop'}" alt="${item.title}">
        <span class="item-badge">${item.category}</span>
        <button class="wishlist-btn ${wishlist.has(item.id) ? 'active' : ''}" data-id="${item.id}" aria-label="Add to wishlist"><i class="fa-solid fa-heart"></i></button>
      </div>
      <div class="item-body">
        <h4>${item.title}</h4>
        <div class="item-meta"><i class="fa-solid fa-user"></i> ${item.seller_name || 'Student Seller'} · <span class="badge ${item.status === 'Available' ? 'badge-green' : 'badge-amber'}">${item.status || 'Available'}</span></div>
        <div class="item-foot">
          <span class="item-price">$${Number(item.price).toFixed(2)}</span>
          <button class="btn btn-sm btn-outline ripple view-btn" data-id="${item.id}">View Details</button>
        </div>
      </div>`;
    grid.appendChild(card);
    revealObserver.observe(card);
  });

  grid.querySelectorAll('.wishlist-btn').forEach(btn => btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const id = btn.dataset.id;
    if (wishlist.has(id) || wishlist.has(Number(id))) {
      wishlist.delete(id); wishlist.delete(Number(id));
      btn.classList.remove('active');
      showToast('Removed from wishlist.', 'success', 2000);
    } else {
      wishlist.add(id);
      btn.classList.add('active');
      showToast('Added to wishlist!', 'success', 2000);
    }
  }));

  grid.querySelectorAll('.view-btn').forEach(btn => btn.addEventListener('click', () => openDetails(btn.dataset.id)));
}

function openDetails(id) {
  const item = currentItems.find(i => String(i.id) === String(id)) || demoMarketplace.find(i => String(i.id) === String(id));
  if (!item) return;
  document.getElementById('detailsContent').innerHTML = `
    <div class="modal-head">
      <h3>${item.title}</h3>
      <button class="modal-close" onclick="closeModal('detailsModal')"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <img src="${item.image_url}" alt="${item.title}" style="width:100%; border-radius:14px; margin-bottom:18px; max-height:260px; object-fit:cover">
    <div class="flex items-center gap-8" style="margin-bottom:14px; flex-wrap:wrap">
      <span class="badge badge-blue">${item.category}</span>
      <span class="badge badge-green">${item.condition_type || 'Good'}</span>
      <span class="badge ${item.status === 'Available' ? 'badge-green' : 'badge-amber'}">${item.status || 'Available'}</span>
    </div>
    <p class="text-muted" style="margin-bottom:20px">${item.description || 'No description provided.'}</p>
    <div class="flex items-center" style="justify-content:space-between">
      <span class="item-price" style="font-size:1.4rem">$${Number(item.price).toFixed(2)}</span>
      <span class="text-muted">Sold by <strong>${item.seller_name || 'Student Seller'}</strong></span>
    </div>
    <button class="btn btn-primary btn-block ripple" style="margin-top:20px" onclick="contactSeller('${item.seller_name || 'the seller'}')"><i class="fa-solid fa-message"></i> Contact Seller</button>
  `;
  openModal('detailsModal');
}

function contactSeller(name) {
  closeModal('detailsModal');
  showToast(`Your message to ${name} has been sent!`, 'success');
}

document.querySelectorAll('.filter-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  chip.classList.add('active');
  currentCategory = chip.dataset.cat;
  loadMarketplace();
}));

let searchTimeout;
document.getElementById('searchInput').addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => { currentSearch = e.target.value.trim(); loadMarketplace(); }, 350);
});

document.getElementById('addItemForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById('p-title').value.trim(),
    description: document.getElementById('p-desc').value.trim(),
    category: document.getElementById('p-category').value,
    price: document.getElementById('p-price').value,
    condition: document.getElementById('p-condition').value,
    image_url: document.getElementById('p-image').value.trim(),
  };
  if (!payload.title || !payload.price) { showToast('Please enter a title and price.', 'error'); return; }

  const res = await apiRequest('marketplace.php', 'POST', payload);
  closeModal('addItemModal');
  if (res.success) {
    showToast('Your item has been listed!', 'success');
  } else {
    showToast(res.message || 'Log in to list an item. Showing it locally for now.', 'warn');
    demoMarketplace.unshift({ id: Date.now(), ...payload, price: Number(payload.price), condition_type: payload.condition, seller_name: 'You', status: 'Available' });
  }
  e.target.reset();
  loadMarketplace();
});

loadMarketplace();
