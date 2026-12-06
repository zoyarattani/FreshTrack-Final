const $ = selector => document.querySelector(selector);
let groceries = [];
let categoryChart = null;
let outcomeChart = null;

const form = $('#grocery-form');
const message = $('#form-message');
const table = $('#grocery-table');

function daysUntil(dateString) {
  const [year, month, day] = dateString.slice(0, 10).split('-').map(Number);
  const target = Date.UTC(year, month - 1, day);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}

function dateLabel(value) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function statusInfo(item) {
  if (item.status === 'used') return ['Used', 'used'];
  if (item.status === 'wasted') return ['Wasted', 'wasted'];
  const days = daysUntil(item.expires_on);
  if (days < 0) return ['Expired', 'expired'];
  if (days <= 3) return ['Expiring soon', 'soon'];
  return ['Fresh', 'fresh'];
}

async function request(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || `Request failed (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}

async function refresh() {
  groceries = await request('/api/items');
  render();
}

function render() {
  const active = groceries.filter(item => item.status === 'active');
  const expiringSoon = active.filter(item => { const days = daysUntil(item.expires_on); return days >= 0 && days <= 3; });
  const expired = active.filter(item => daysUntil(item.expires_on) < 0);
  const used = groceries.filter(item => item.status === 'used');
  const wasted = groceries.filter(item => item.status === 'wasted');

  $('#stat-total').textContent = active.length;
  $('#stat-soon').textContent = expiringSoon.length;
  $('#stat-expired').textContent = expired.length;
  $('#stat-used').textContent = used.length;

  $('#smart-note').textContent = expired.length
    ? `${expired.length} item${expired.length === 1 ? '' : 's'} past the entered expiration date. Check these groceries first.`
    : expiringSoon.length
      ? `${expiringSoon.length} item${expiringSoon.length === 1 ? '' : 's'} expiring in the next 3 days. Consider using them soon.`
      : active.length ? 'Your active groceries are not expiring in the next 3 days.'
        : 'Your grocery list is empty. Add an item to get started.';

  const search = $('#search').value.trim().toLowerCase();
  const filter = $('#filter').value;
  const filtered = groceries.filter(item => {
    const matchesStatus = filter === 'all' || item.status === filter;
    return matchesStatus && `${item.name} ${item.category}`.toLowerCase().includes(search);
  });
  $('#list-count').textContent = `${filtered.length} item${filtered.length === 1 ? '' : 's'}`;
  table.innerHTML = filtered.length ? filtered.map(item => {
    const [label, cls] = statusInfo(item);
    const actions = item.status === 'active'
      ? `<button type="button" data-id="${item.id}" data-action="used">Used</button><button type="button" data-id="${item.id}" data-action="wasted">Wasted</button>`
      : `<button type="button" data-id="${item.id}" data-action="active">Restore</button>`;
    return `<tr><td><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.category)} · Qty ${item.quantity}</small></td><td>${dateLabel(item.expires_on)}</td><td><span class="status ${cls}">${label}</span></td><td><div class="row-actions">${actions}<button type="button" class="delete" data-id="${item.id}" data-action="delete">Delete</button></div></td></tr>`;
  }).join('') : `<tr><td colspan="4" class="empty">${groceries.length ? 'No items match this filter.' : 'No groceries yet. Add your first item!'}</td></tr>`;

  $('#insight-caption').textContent = `${active.length} active, ${used.length} used, and ${wasted.length} wasted. ${expired.length ? 'Some active items are past their entered dates.' : 'Keep checking your expiration dates to stay organized.'}`;
  updateCharts(active, used, wasted);
}

function updateCharts(active, used, wasted) {
  if (typeof Chart === 'undefined') return;
  const categories = ['Produce','Dairy','Meat & Seafood','Pantry','Frozen','Bakery','Other'];
  const values = categories.map(category => active.filter(item => item.category === category).reduce((sum, item) => sum + Number(item.quantity), 0));
  if (categoryChart) categoryChart.destroy();
  if (outcomeChart) outcomeChart.destroy();
  categoryChart = new Chart($('#category-chart'), {
    type: 'bar',
    data: { labels: categories, datasets: [{ label: 'Quantity', data: values, backgroundColor: '#608b64', borderWidth: 0 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
  });
  outcomeChart = new Chart($('#outcome-chart'), {
    type: 'doughnut',
    data: { labels: ['Active', 'Used', 'Wasted'], datasets: [{ data: [active.length, used.length, wasted.length], backgroundColor: ['#315c3a', '#a1bc97', '#d7a89b'] }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
  });
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = $('#save-button');
  button.disabled = true;
  message.textContent = 'Saving...';
  message.classList.remove('error');
  const values = new FormData(form);
  try {
    await request('/api/items', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: values.get('name'), category: values.get('category'), quantity: Number(values.get('quantity')), expires_on: values.get('expires_on') }) });
    form.reset();
    message.textContent = 'Grocery added!';
    await refresh();
    $('#name').focus();
  } catch (error) {
    message.textContent = error.message;
    message.classList.add('error');
  } finally { button.disabled = false; }
});

table.addEventListener('click', async event => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  if (action === 'delete' && !confirm('Delete this grocery from your list?')) return;
  button.disabled = true;
  try {
    if (action === 'delete') await request(`/api/items/${id}`, { method: 'DELETE' });
    else await request(`/api/items/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: action }) });
    await refresh();
  } catch (error) {
    alert(error.message);
    button.disabled = false;
  }
});

$('#search').addEventListener('input', render);
$('#filter').addEventListener('change', render);
// Chart.js loads from the CDN; it might finish after the data fetch.
window.addEventListener('load', () => { if (groceries.length) render(); });
refresh().catch(error => { $('#smart-note').textContent = `Could not load groceries: ${error.message}`; });
