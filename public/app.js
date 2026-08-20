const form = document.getElementById('entry-form');
const entriesEl = document.getElementById('entries');
const countEl = document.getElementById('count');
const emptyEl = document.getElementById('empty');
const errorEl = document.getElementById('form-error');

function formatDate(iso) {
  return new Date(iso).toLocaleString();
}

function render(entries) {
  entriesEl.innerHTML = '';
  countEl.textContent = String(entries.length);
  emptyEl.style.display = entries.length ? 'none' : 'block';

  for (const entry of entries) {
    const li = document.createElement('li');
    li.className = 'entry';

    const tags = entry.tags
      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
      .join('');

    li.innerHTML = `
      <div class="entry-title">
        <h3>${escapeHtml(entry.title)}</h3>
        <button class="delete" data-id="${entry.id}">Delete</button>
      </div>
      ${entry.notes ? `<p class="entry-notes">${escapeHtml(entry.notes)}</p>` : ''}
      <div class="entry-meta">
        ${tags}
        <span class="timestamp">${formatDate(entry.createdAt)}</span>
      </div>
    `;
    entriesEl.appendChild(li);
  }
}

function escapeHtml(value) {
  const div = document.createElement('div');
  div.textContent = value;
  return div.innerHTML;
}

async function loadEntries() {
  const res = await fetch('/api/entries');
  render(await res.json());
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorEl.textContent = '';

  const payload = {
    title: document.getElementById('title').value,
    notes: document.getElementById('notes').value,
    tags: document
      .getElementById('tags')
      .value.split(',')
      .map((t) => t.trim())
      .filter(Boolean),
  };

  const res = await fetch('/api/entries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    errorEl.textContent = data.error ?? 'Something went wrong.';
    return;
  }

  form.reset();
  await loadEntries();
});

entriesEl.addEventListener('click', async (event) => {
  const button = event.target.closest('.delete');
  if (!button) return;
  await fetch(`/api/entries/${button.dataset.id}`, { method: 'DELETE' });
  await loadEntries();
});

loadEntries();
