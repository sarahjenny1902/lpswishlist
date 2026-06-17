/* =====================================================
   LPS WISH LIST — APP.JS v2
   Dark mode · Music · Acessórios · Mobile · Performance
   ===================================================== */

/* ── 1. SYMBOLS CONFIG ─────────────────────────────── */
const SYMBOLS = {
  fav:      '★',
  heart:    '♡',
  divider:  '꒷꒦',
  star:     '✧',
  progress: '🩰',
  note:     '𑣲⋆',
  accessory:'✦',
};


/* ── 3. THEME ──────────────────────────────────────── */
function initTheme() {
  const saved = localStorage.getItem('lps-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeBtn(saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('lps-theme', next);
  updateThemeBtn(next);
}

function updateThemeBtn(theme) {
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀' : '☽';
}

/* ── 4. TABS ───────────────────────────────────────── */
function initTabs() {
  document.querySelectorAll('.nav-tab-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const tab = link.dataset.tab;
      // Update active link
      document.querySelectorAll('.nav-tab-link').forEach(l => l.classList.remove('active-tab'));
      link.classList.add('active-tab');
      // Show/hide tab panes
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      const pane = document.getElementById(tab + '-tab');
      if (pane) pane.classList.add('active');
      // Toggle gen links visibility
      const genLinks = document.querySelectorAll('.nav-gen-link, .nav-sep');
      genLinks.forEach(l => l.style.display = tab === 'pets' ? '' : 'none');
      closeNav();
    });
  });
}

/* ── 5. MOBILE NAV ─────────────────────────────────── */
function initMobileNav() {
  const hamburger = document.getElementById('navHamburger');
  const navLinks  = document.getElementById('navLinks');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) closeNav();
  });
}

function closeNav() {
  const hamburger = document.getElementById('navHamburger');
  const navLinks  = document.getElementById('navLinks');
  if (navLinks)  navLinks.classList.remove('open');
  if (hamburger) { hamburger.classList.remove('open'); hamburger.setAttribute('aria-expanded', 'false'); }
}


/* ── 7. CARD RENDERING ─────────────────────────────── */
const TILTS = [-4.5, -3.5, -2.8, -2, -1.5, 1.5, 2, 2.8, 3.5, 4.5];
let tiltIndex = 0;
function nextTilt() { return TILTS[tiltIndex++ % TILTS.length]; }

function renderCard(item, type = 'pet') {
  const tilt = nextTilt();
  const card = document.createElement('article');
  card.className = 'pet-card' + (item.fav ? ' is-fav' : '');
  card.style.transform = `rotate(${tilt}deg)`;
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Ver detalhes: ${item.officialName || item.name || 'item'}`);

  // Lazy image
  const hasImg = item.image && item.image.trim();
  const imgHTML = hasImg
    ? `<img class="card-img" src="" data-src="${item.image}" alt="${item.officialName || item.name || ''}" loading="lazy">`
    : `<div class="card-placeholder">${type === 'pet' ? SYMBOLS.heart : SYMBOLS.accessory}</div>`;

  // LPS number badge
  const numStr = item.lpsNumber
    ? `<span class="card-lps-num">${item.lpsNumber.startsWith('#') ? item.lpsNumber : '#' + item.lpsNumber}</span>`
    : (item.number ? `<span class="card-lps-num">${item.number.startsWith('#') ? item.number : '#' + item.number}</span>` : '');

  const nameStr  = item.officialName || item.name || '—';
  const nickStr  = item.nickname ? `<p class="card-nickname">"${item.nickname}"</p>` : '';
  const persStr  = (item.personality || item.description)
    ? `<p class="card-reveal-personality">${item.personality || item.description}</p>` : '';

  card.innerHTML = `
    <div class="card-img-wrap">${imgHTML}</div>
    ${numStr}
    <p class="card-name">${nameStr}</p>
    ${nickStr}
    <div class="card-reveal">
      ${persStr}
      <p class="card-reveal-hint">${SYMBOLS.star} toque para ver mais ${SYMBOLS.star}</p>
    </div>`;

  card.addEventListener('click', () => openModal(item, type));
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(item, type); } });
  return card;
}

/* ── 8. LAZY LOADING ───────────────────────────────── */
let imgObserver;
function initLazyImages() {
  if ('IntersectionObserver' in window) {
    imgObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          imgObserver.unobserve(img);
        }
      });
    }, { rootMargin: '200px' }); // preload 200px before entering viewport
  } else {
    // Fallback: load all immediately
    document.querySelectorAll('img[data-src]').forEach(img => {
      img.src = img.dataset.src; img.removeAttribute('data-src');
    });
  }
}

function observeNewImages(container) {
  if (!imgObserver) return;
  container.querySelectorAll('img[data-src]').forEach(img => imgObserver.observe(img));
}

/* ── 9. POPULATE GRIDS ─────────────────────────────── */
function parseLpsNum(raw) {
  if (!raw) return Infinity;
  const n = parseInt(String(raw).replace(/\D/g, ''), 10);
  return isNaN(n) ? Infinity : n;
}

function populatePets(pets) {
  // Ordena por número crescente dentro de cada geração (sem misturar gerações)
  pets = [...pets].sort((a, b) => parseLpsNum(a.lpsNumber) - parseLpsNum(b.lpsNumber));
  const gens = ['g1','g2','g3','g4','g5','g5.5','g6','g7','outras'];
  const counts = {};
  gens.forEach(g => counts[g] = 0);
  let totalFavs = 0;

  const fragment = {};
  gens.forEach(g => fragment[g] = document.createDocumentFragment());

  pets.forEach(pet => {
    const genKey = gens.includes(pet.gen) ? pet.gen : 'outras';
    fragment[genKey].appendChild(renderCard(pet, 'pet'));
    counts[genKey]++;
    if (pet.fav) totalFavs++;
  });

  gens.forEach(g => {
    const grid = document.getElementById('grid-' + g);
    if (grid) {
      grid.appendChild(fragment[g]);
      observeNewImages(grid);
    }
    const cnt = document.getElementById('count-' + g);
    if (cnt) cnt.textContent = counts[g] === 1 ? '1 pet' : `${counts[g]} pets`;
  });

  setEl('heroTotal', pets.length);
  setEl('heroFavs', totalFavs);
  setEl('totalCount', pets.length);
  toggleEl('emptyState', pets.length === 0);
  updateProgress(0, pets.length);
}

function renderBigCard(item) {
  const card = document.createElement('article');
  card.className = 'acess-big-card' + (item.fav ? ' is-fav' : '');
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', 'Ver detalhes: ' + (item.name || 'acessório'));
  if (item.category) card.setAttribute('data-category', item.category);

  const hasImg = item.image && item.image.trim();
  const imgHTML = hasImg
    ? `<img class="acess-big-img" src="" data-src="${item.image}" alt="${item.name || ''}" loading="lazy">`
    : `<div class="card-placeholder" style="height:100%">${SYMBOLS.accessory}</div>`;

  card.innerHTML = `
    <div class="acess-big-img-wrap">${imgHTML}</div>
    <div class="acess-big-info">
      ${item.category ? `<span class="acess-big-cat">${item.category}</span>` : ''}
      <p class="acess-big-name">${item.name || '—'}</p>
      ${item.description ? `<p class="acess-big-desc">${item.description}</p>` : ''}
    </div>`;

  card.addEventListener('click', () => openModal(item, 'acessorio'));
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(item, 'acessorio'); } });
  return card;
}

function populateAcessorios(items) {
  const bigGrid  = document.getElementById('grid-acessorios-big');
  const grid     = document.getElementById('grid-acessorios');
  const countEl  = document.getElementById('count-acessorios');
  const empty    = document.getElementById('emptyAcessorios');
  const filtersEl= document.getElementById('acessFilters');

  const categories = new Set();

  // Itens marcados como "big: true" vão para as caixas grandes;
  // os demais vão para os cards normais
  const bigItems  = items.filter(i => i.big);
  const normItems = items.filter(i => !i.big);

  if (bigGrid) {
    const fragB = document.createDocumentFragment();
    bigItems.forEach(item => {
      fragB.appendChild(renderBigCard(item));
      if (item.category) categories.add(item.category);
    });
    bigGrid.appendChild(fragB);
    observeNewImages(bigGrid);
  }

  if (grid) {
    const frag = document.createDocumentFragment();
    normItems.forEach(item => {
      frag.appendChild(renderCard(item, 'acessorio'));
      if (item.category) categories.add(item.category);
    });
    grid.appendChild(frag);
    observeNewImages(grid);
  }

  if (countEl) countEl.textContent = items.length === 1 ? '1 item' : `${items.length} itens`;
  if (empty)   empty.style.display = items.length === 0 ? 'block' : 'none';

  if (filtersEl && categories.size > 0) {
    const allBtn = makeFilterBtn('Todos', true, () => filterAcessorios(null));
    filtersEl.appendChild(allBtn);
    categories.forEach(cat => {
      filtersEl.appendChild(makeFilterBtn(cat, false, (btn) => filterAcessorios(cat, btn)));
    });
  }
}

function makeFilterBtn(label, active, onClick) {
  const btn = document.createElement('button');
  btn.className = 'filter-btn' + (active ? ' active' : '');
  btn.textContent = label;
  btn.addEventListener('click', () => onClick(btn));
  return btn;
}

function filterAcessorios(category, clickedBtn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (clickedBtn) clickedBtn.classList.add('active');
  // Filter both big cards and normal cards
  document.querySelectorAll('#grid-acessorios-big .acess-big-card, #grid-acessorios .pet-card').forEach(card => {
    const catAttr = card.getAttribute('data-category');
    card.style.display = (!category || catAttr === category) ? '' : 'none';
  });
}

/* ── 10. MODAL ─────────────────────────────────────── */
function openModal(item, type) {
  const overlay = document.getElementById('modalOverlay');
  if (!overlay) return;

  const img = document.getElementById('modalImg');
  if (img) { img.src = item.image || ''; img.alt = item.officialName || item.name || ''; }

  const rawNum = item.lpsNumber || item.number || '';
  const numFmt = rawNum ? (rawNum.startsWith('#') ? rawNum : '#' + rawNum) : '';
  setElText('modalNum', numFmt);
  setElText('modalFav', item.fav ? SYMBOLS.fav : '');
  setElText('modalName', item.officialName || item.name || '—');
  setElText('modalNickname', item.nickname ? `"${item.nickname}"` : '');
  setElText('modalTag', item.category ? item.category : (item.gen ? `Geração ${item.gen.toUpperCase()}` : ''));
  setElText('modalPersonality', item.personality || item.description || '');
  setElText('modalStory', item.story || item.curiosity || '');
  setElText('modalObs', item.notes ? `✎ ${item.notes}` : '');

  overlay.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  document.querySelector('.modal-close')?.focus();
}

function closeModal() {
  document.getElementById('modalOverlay')?.setAttribute('hidden', '');
  document.body.style.overflow = '';
}

/* ── 11. PROGRESS ──────────────────────────────────── */
let seenPets = new Set();
let totalPetsCount = 0;

function updateProgress(seen, total) {
  totalPetsCount = total;
  const pct = total > 0 ? Math.round((seen / total) * 100) : 0;
  const fill = document.getElementById('progressFill');
  const label = document.getElementById('progressLabel');
  if (fill) fill.style.width = pct + '%';
  if (label) label.textContent = `${pct}% explorados`;
}

function setupScrollProgress() {
  const cards = document.querySelectorAll('#pets-tab .pet-card');
  if (!cards.length || !('IntersectionObserver' in window)) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        seenPets.add(e.target);
        updateProgress(seenPets.size, totalPetsCount);
      }
    });
  }, { threshold: 0.2 });
  cards.forEach(c => obs.observe(c));
}

function toggleProgressPanel() {
  document.getElementById('progressPanel')?.classList.toggle('open');
}

/* ── 12. SECTION REVEAL ────────────────────────────── */
function setupSectionReveal() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.gen-section').forEach(s => s.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.06 });
  document.querySelectorAll('.gen-section').forEach(s => obs.observe(s));
}

/* ── 13. NAV ACTIVE GEN ────────────────────────────── */
function setupActiveNav() {
  if (!('IntersectionObserver' in window)) return;
  const links = document.querySelectorAll('.nav-gen-link');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id;
        links.forEach(l => {
          const active = l.getAttribute('href') === '#' + id;
          l.style.background = active ? 'var(--pink)' : '';
          l.style.borderColor = active ? 'var(--pink-mid)' : '';
          l.style.color = active ? 'var(--pink-bright)' : '';
        });
      }
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.gen-section').forEach(s => obs.observe(s));
}

/* ── 14. HELPERS ────────────────────────────────────── */
function setEl(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function setElText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function toggleEl(id, show) { const el = document.getElementById(id); if (el) el.classList.toggle('show', show); }

/* ── 15. DATA LOADING ───────────────────────────────── */
async function fetchJSON(url, fallback = []) {
  try {
    const res = await fetch(url);
    if (!res.ok) return fallback;
    return await res.json();
  } catch { return fallback; }
}

/* ── 16. INIT ───────────────────────────────────────── */
async function init() {
  // Theme must apply immediately (done via initTheme before DOMContentLoaded)
  // Wire keyboard / escape
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

  // Mobile nav
  initMobileNav();

  // Tabs
  initTabs();

  // Lazy image observer setup
  initLazyImages();

  // Load pets and accessories in parallel
  const [pets, acessorios] = await Promise.all([
    fetchJSON('pets.json', DEMO_PETS),
    fetchJSON('acessorios.json', []),
  ]);

  populatePets(pets);
  populateAcessorios(acessorios);

  // Reveal animations
  setupSectionReveal();
  setupActiveNav();

  // After DOM is populated, setup scroll progress
  requestAnimationFrame(() => setupScrollProgress());

 
}

/* ── DEMO PETS (fallback when pets.json not found) ── */
const DEMO_PETS = [
  { id:1, gen:"g1", lpsNumber:"#86",  image:"", officialName:"Orange Tabby Cat",    nickname:"Laranjinha", personality:"Brincalhona e curiosa, adora explorar cada cantinho.", story:"Foi um dos primeiros que eu quis ter.", notes:"", fav:true  },
  { id:2, gen:"g1", lpsNumber:"#340", image:"", officialName:"Spotted Dalmatian",   nickname:"Bolinha",    personality:"Animada e leal. A melhor amiga de todos.",              story:"Fico imaginando ela brincando com todos.", notes:"Difícil de encontrar em bom estado.", fav:false },
  { id:3, gen:"g2", lpsNumber:"#580", image:"", officialName:"Pink Poodle",         nickname:"Rosinha",    personality:"Elegante e um pouco dramática — mas de um jeito fofo.", story:"Ela é exatamente o tipo de pet que eu sempre sonhei ter.", notes:"", fav:true  },
  { id:4, gen:"g2", lpsNumber:"#621", image:"", officialName:"Purple Kitty",        nickname:"Violeta",    personality:"Misteriosa e sonhadora.",                               story:"A cor dela é perfeita — lilás do jeitinho que eu amo.", notes:"", fav:false },
  { id:5, gen:"g3", lpsNumber:"#1750",image:"", officialName:"Shimmer Wing Butterfly",nickname:"Borbolinha",personality:"Livre e alegre. Sempre animando o grupo.",              story:"Essa geração tem pets tão únicos.", notes:"", fav:false },
  { id:6, gen:"g4", lpsNumber:"#2200",image:"", officialName:"Blushing Bunny",      nickname:"Coelhinha",  personality:"Tímida mas carinhosa.",                                 story:"Quando eu a vi pela primeira vez, foi amor imediato.", notes:"Alta na minha lista de prioridades!", fav:true  },
];

// Theme init before paint
initTheme();
document.addEventListener('DOMContentLoaded', init);
