const API_BASE = 'http://localhost:5000/api/movies';

let allMovies    = [];
let currentFilter = 'all';
let editingId     = null;
let selectedRating = null;
let pendingDeleteId = null;

const movieGrid    = document.getElementById('movieGrid');
const movieForm    = document.getElementById('movieForm');
const formTitle    = document.getElementById('formTitle');
const submitBtn    = document.getElementById('submitBtn');
const cancelBtn    = document.getElementById('cancelBtn');
const editIdField  = document.getElementById('editId');
const titleInput   = document.getElementById('title');
const directorInput= document.getElementById('director');
const yearInput    = document.getElementById('year');
const genreInput   = document.getElementById('genre');
const notesInput   = document.getElementById('notes');
const isWatchedCb  = document.getElementById('isWatched');
const ratingInput  = document.getElementById('rating');
const watchedSection = document.getElementById('watchedSection');
const ratingSection  = document.getElementById('ratingSection');
const searchInput  = document.getElementById('searchInput');
const totalCount   = document.getElementById('totalCount');
const watchedCount = document.getElementById('watchedCount');
const toast        = document.getElementById('toast');
const deleteModal  = document.getElementById('deleteModal');
const deleteTitle  = document.getElementById('deleteMovieTitle');

// ─── API helpers ─────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });

  if (res.status === 204) return null; // No content

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = data?.message || data?.title || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

let toastTimer;
function showToast(message, type = 'success') {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

function initStarRating() {
  document.querySelectorAll('.star').forEach(star => {
    star.addEventListener('click', () => {
      selectedRating = parseInt(star.dataset.value);
      ratingInput.value = selectedRating;
      updateStarUI(selectedRating);
    });
    star.addEventListener('mouseenter', () => updateStarUI(parseInt(star.dataset.value)));
    star.addEventListener('mouseleave', () => updateStarUI(selectedRating || 0));
  });
}

function updateStarUI(value) {
  document.querySelectorAll('.star').forEach(s => {
    s.classList.toggle('active', parseInt(s.dataset.value) <= value);
  });
}

isWatchedCb.addEventListener('change', () => {
  ratingSection.style.display = isWatchedCb.checked ? 'block' : 'none';
  if (!isWatchedCb.checked) { selectedRating = null; ratingInput.value = ''; updateStarUI(0); }
});

function clearErrors() {
  ['titleError','directorError','yearError','ratingError'].forEach(id => {
    document.getElementById(id).textContent = '';
  });
}

function validateForm() {
  clearErrors();
  let valid = true;

  if (!titleInput.value.trim()) {
    document.getElementById('titleError').textContent = 'Titel krävs';
    valid = false;
  }
  if (!directorInput.value.trim()) {
    document.getElementById('directorError').textContent = 'Regissör krävs';
    valid = false;
  }
  const yr = parseInt(yearInput.value);
  if (!yr || yr < 1888 || yr > new Date().getFullYear() + 5) {
    document.getElementById('yearError').textContent = `År måste vara mellan 1888 och ${new Date().getFullYear() + 5}`;
    valid = false;
  }
  if (isWatchedCb.checked && !selectedRating) {
    document.getElementById('ratingError').textContent = 'Välj ett betyg när filmen är sedd';
    valid = false;
  }
  return valid;
}
function resetForm() {
  editingId = null;
  selectedRating = null;
  movieForm.reset();
  editIdField.value = '';
  ratingInput.value = '';
  updateStarUI(0);
  clearErrors();
  formTitle.textContent = 'Lägg till film';
  submitBtn.textContent = 'Lägg till';
  cancelBtn.style.display = 'none';
  watchedSection.style.display = 'none';
  ratingSection.style.display  = 'none';
}

cancelBtn.addEventListener('click', resetForm);

movieForm.addEventListener('submit', async e => {
  e.preventDefault();
  if (!validateForm()) return;

  submitBtn.disabled = true;
  submitBtn.textContent = editingId ? 'Sparar…' : 'Lägger till…';

  try {
    if (editingId) {
      // UPDATE
      const dto = {
        title:     titleInput.value.trim(),
        director:  directorInput.value.trim(),
        year:      parseInt(yearInput.value),
        genre:     genreInput.value.trim(),
        notes:     notesInput.value.trim() || null,
        isWatched: isWatchedCb.checked,
        rating:    isWatchedCb.checked ? selectedRating : null
      };
      await apiFetch(`/${editingId}`, { method: 'PUT', body: JSON.stringify(dto) });
      showToast('Film uppdaterad ✓');
    } else {
      // CREATE
      const dto = {
        title:    titleInput.value.trim(),
        director: directorInput.value.trim(),
        year:     parseInt(yearInput.value),
        genre:    genreInput.value.trim(),
        notes:    notesInput.value.trim() || null
      };
      await apiFetch('', { method: 'POST', body: JSON.stringify(dto) });
      showToast('Film tillagd ✓');
    }
    resetForm();
    await loadMovies();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = editingId ? 'Spara' : 'Lägg till';
  }
});

function startEdit(movie) {
  editingId = movie.id;
  editIdField.value = movie.id;

  titleInput.value    = movie.title;
  directorInput.value = movie.director;
  yearInput.value     = movie.year;
  genreInput.value    = movie.genre;
  notesInput.value    = movie.notes || '';
  isWatchedCb.checked = movie.isWatched;

  watchedSection.style.display = 'block';

  if (movie.isWatched) {
    ratingSection.style.display = 'block';
    selectedRating = movie.rating;
    ratingInput.value = movie.rating || '';
    updateStarUI(movie.rating || 0);
  } else {
    ratingSection.style.display = 'none';
    selectedRating = null;
  }

  formTitle.textContent = 'Redigera film';
  submitBtn.textContent = 'Spara';
  cancelBtn.style.display = 'inline-flex';

  document.querySelector('.sidebar').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function confirmDelete(id, title) {
  pendingDeleteId = id;
  deleteTitle.textContent = `"${title}" tas bort permanent.`;
  deleteModal.classList.add('open');
}

document.getElementById('cancelDelete').addEventListener('click', () => {
  deleteModal.classList.remove('open');
  pendingDeleteId = null;
});

document.getElementById('confirmDelete').addEventListener('click', async () => {
  if (!pendingDeleteId) return;
  deleteModal.classList.remove('open');
  try {
    await apiFetch(`/${pendingDeleteId}`, { method: 'DELETE' });
    showToast('Film borttagen');
    await loadMovies();
  } catch (err) {
    showToast(err.message, 'error');
  }
  pendingDeleteId = null;
});

function starsHtml(rating) {
  if (!rating) return '';
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += `<span class="${i <= rating ? '' : 'empty-star'}">★</span>`;
  }
  return `<div class="card-stars">${html}</div>`;
}

function renderCard(movie) {
  const card = document.createElement('div');
  card.className = `movie-card${movie.isWatched ? ' watched' : ''}`;
  card.dataset.id = movie.id;

  const watchedTag = movie.isWatched
    ? `<span class="tag watched-tag">Sedd</span>`
    : `<span class="tag unwatched-tag">Att se</span>`;

  card.innerHTML = `
    <div class="card-header">
      <h3 class="card-title">${escHtml(movie.title)}</h3>
      <span class="card-year">${movie.year}</span>
    </div>
    <div class="card-director">${escHtml(movie.director)}</div>
    <div class="card-meta">
      ${watchedTag}
      <span class="tag">${escHtml(movie.genre)}</span>
      ${starsHtml(movie.rating)}
    </div>
    ${movie.notes ? `<p class="card-notes">${escHtml(movie.notes)}</p>` : ''}
    <div class="card-actions">
      <button class="card-btn edit">Redigera</button>
      <button class="card-btn delete">Ta bort</button>
    </div>
  `;

  card.querySelector('.edit').addEventListener('click', () => startEdit(movie));
  card.querySelector('.delete').addEventListener('click', () => confirmDelete(movie.id, movie.title));
  return card;
}

function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function getFilteredMovies() {
  const q = searchInput.value.toLowerCase().trim();
  return allMovies.filter(m => {
    const matchesFilter =
      currentFilter === 'all' ||
      (currentFilter === 'watched'   &&  m.isWatched) ||
      (currentFilter === 'unwatched' && !m.isWatched);
    const matchesSearch = !q ||
      m.title.toLowerCase().includes(q) ||
      m.director.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });
}

function renderGrid() {
  const movies = getFilteredMovies();
  movieGrid.innerHTML = '';

  if (movies.length === 0) {
    movieGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">◈</div>
        <p>${allMovies.length === 0 ? 'Inga filmer ännu. Lägg till din första!' : 'Inga filmer matchar sökningen.'}</p>
      </div>`;
    return;
  }

  movies.forEach((m, i) => {
    const card = renderCard(m);
    card.style.animationDelay = `${i * 40}ms`;
    movieGrid.appendChild(card);
  });
}

function updateStats() {
  totalCount.textContent   = allMovies.length;
  watchedCount.textContent = allMovies.filter(m => m.isWatched).length;
}
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderGrid();
  });
});

searchInput.addEventListener('input', renderGrid);

async function loadMovies() {
  try {
    allMovies = await apiFetch('');
    updateStats();
    renderGrid();
  } catch (err) {
    movieGrid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠</div>
        <p>Kunde inte ansluta till API:et.<br><small>${err.message}</small></p>
      </div>`;
    showToast('Anslutningsfel: ' + err.message, 'error');
  }
}

initStarRating();

loadMovies();
