/* ==========================================================================
   NexVora Tools — App shell runtime
   Shared by every page: theme, language, mobile nav, search, favorite
   buttons, and small render helpers for tool/category cards.
   ========================================================================== */

/* ---------- Theme ---------- */
function nxApplyTheme(){
  const pref = NXStore.getTheme();
  const system = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const resolved = pref === 'system' ? system : pref;
  document.documentElement.setAttribute('data-theme', resolved);
}
function nxCycleTheme(){
  const order = ['system','light','dark'];
  const cur = NXStore.getTheme();
  const next = order[(order.indexOf(cur)+1) % order.length];
  NXStore.setTheme(next);
  nxApplyTheme();
  const btn = document.getElementById('themeToggle');
  if(btn) btn.setAttribute('data-mode', next);
}

/* ---------- Reduced motion ---------- */
function nxApplyMotionPref(){
  const prefs = NXStore.getPrefs();
  document.documentElement.setAttribute('data-reduce-motion', prefs.reduceAnimations ? 'true' : 'false');
}

/* ---------- Language ---------- */
function nxCycleLanguage(){
  const codes = NX_LANGS.map(l=>l.code);
  const cur = NXStore.getLanguage();
  const next = codes[(codes.indexOf(cur)+1) % codes.length];
  NXStore.setLanguage(next);
  nxApplyTranslations();
}

/* ---------- Favorites (delegated) ---------- */
function nxWireFavoriteButtons(root){
  (root||document).addEventListener('click', function(e){
    const btn = e.target.closest('.fav-btn');
    if(!btn) return;
    e.preventDefault();
    const slug = btn.getAttribute('data-fav-slug');
    const favs = NXStore.toggleFavorite(slug);
    const pressed = favs.includes(slug);
    document.querySelectorAll(`.fav-btn[data-fav-slug="${slug}"]`).forEach(b => {
      b.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      b.textContent = pressed ? '★' : '☆';
    });
  });
}

/* ---------- Render helpers ---------- */
function nxToolCardHTML(tool){
  const fav = NXStore.isFavorite(tool.slug);
  const cat = nxCategoryById(tool.category);
  const processingBadge = tool.offline
    ? '<span class="badge badge-offline">🔒 Local</span>'
    : '<span class="badge badge-online">🌐 Needs network once</span>';
  const privacyBadge = tool.privacy === 'local' ? '<span class="badge badge-privacy">Private</span>' : '';
  return `
  <article class="tool-card">
    <div class="top">
      <div class="icon" aria-hidden="true">${tool.icon}</div>
      <button class="fav-btn" data-fav-slug="${tool.slug}" aria-pressed="${fav}" aria-label="Toggle favorite: ${tool.name}">${fav?'★':'☆'}</button>
    </div>
    <h3><a href="/tools/${tool.slug}/">${tool.name}</a></h3>
    <p class="clamp-2">${tool.description}</p>
    ${cat ? `<span class="tool-card-cat">${cat.emoji} ${cat.name}</span>` : ''}
    <div class="badges">${processingBadge}${privacyBadge}</div>
    <a class="tool-card-open" href="/tools/${tool.slug}/">Open tool →</a>
  </article>`;
}

function nxCategoryCardHTML(cat){
  const count = nxToolsByCategory(cat.id).length;
  return `
  <a class="category-card" href="/categories.html?id=${cat.id}">
    <span class="emoji" aria-hidden="true">${cat.emoji}</span>
    <h3>${cat.name}</h3>
    <span>${count} tool${count===1?'':'s'}</span>
  </a>`;
}

function nxRecentRowHTML(entry){
  const tool = nxToolBySlug(entry.toolId);
  if(!tool) return '';
  return `
  <li class="tool-card" style="flex-direction:row;align-items:center;">
    <div class="icon" aria-hidden="true" style="margin-right:12px;">${tool.icon}</div>
    <div style="flex:1;min-width:0;">
      <h3 style="margin-bottom:2px;"><a href="/tools/${tool.slug}/">${tool.name}</a></h3>
      <p style="margin:0;">${NXStore.timeAgo(entry.timestamp)}</p>
    </div>
  </li>`;
}

/* ---------- Search ---------- */
const NXSearch = (function(){
  let activeIndex = -1;
  let matches = [];

  function score(tool, q){
    q = q.toLowerCase();
    const hay = {
      name: tool.name.toLowerCase(),
      desc: tool.description.toLowerCase(),
      kw: (tool.keywords||[]).join(' ').toLowerCase(),
      cat: (nxCategoryById(tool.category)||{}).name?.toLowerCase() || '',
      tags: (tool.tags||[]).join(' ').toLowerCase(),
    };
    if(hay.name === q) return 100;
    if(hay.name.startsWith(q)) return 90;
    if(hay.name.includes(q)) return 70;
    if(hay.kw.split(' ').some(k => k.startsWith(q))) return 60;
    if(hay.kw.includes(q)) return 45;
    if(hay.desc.includes(q)) return 30;
    if(hay.cat.includes(q)) return 20;
    if(hay.tags.includes(q)) return 15;
    return 0;
  }

  function query(q){
    if(!q || !q.trim()) return [];
    return NX_TOOLS
      .map(t => ({ tool:t, s:score(t,q) }))
      .filter(r => r.s > 0)
      .sort((a,b) => b.s - a.s)
      .slice(0, 8)
      .map(r => r.tool);
  }

  function renderResults(container, list){
    activeIndex = -1;
    matches = list;
    if(list.length === 0){
      container.innerHTML = `<div class="search-empty">${nxT('search.empty')}</div>`;
      container.classList.add('open');
      return;
    }
    container.innerHTML = list.map((t,i) => `
      <div class="search-result" role="option" id="nx-result-${i}" aria-selected="false" data-slug="${t.slug}">
        <div class="icon" aria-hidden="true">${t.icon}</div>
        <div class="meta">
          <div class="name">${t.name}</div>
          <div class="desc">${t.description}</div>
        </div>
      </div>`).join('');
    container.classList.add('open');
  }

  function init(inputEl, resultsEl){
    if(!inputEl || !resultsEl) return;

    inputEl.addEventListener('input', () => {
      renderResults(resultsEl, query(inputEl.value));
    });
    inputEl.addEventListener('focus', () => {
      if(inputEl.value.trim()) renderResults(resultsEl, query(inputEl.value));
    });
    inputEl.addEventListener('keydown', (e) => {
      const items = resultsEl.querySelectorAll('.search-result');
      if(e.key === 'ArrowDown'){
        e.preventDefault();
        activeIndex = Math.min(activeIndex+1, items.length-1);
        highlight(items);
      } else if(e.key === 'ArrowUp'){
        e.preventDefault();
        activeIndex = Math.max(activeIndex-1, 0);
        highlight(items);
      } else if(e.key === 'Enter'){
        if(activeIndex >= 0 && matches[activeIndex]){
          window.location.href = `/tools/${matches[activeIndex].slug}/`;
        } else if(matches[0]){
          window.location.href = `/tools/${matches[0].slug}/`;
        }
      } else if(e.key === 'Escape'){
        resultsEl.classList.remove('open');
        inputEl.blur();
      }
    });
    resultsEl.addEventListener('click', (e) => {
      const row = e.target.closest('.search-result');
      if(row) window.location.href = `/tools/${row.getAttribute('data-slug')}/`;
    });
    document.addEventListener('click', (e) => {
      if(!inputEl.contains(e.target) && !resultsEl.contains(e.target)) resultsEl.classList.remove('open');
    });

    function highlight(items){
      items.forEach((it,i) => it.setAttribute('aria-selected', i===activeIndex ? 'true':'false'));
      if(items[activeIndex]) items[activeIndex].scrollIntoView({block:'nearest'});
    }

    // Global shortcuts: "/" and Cmd/Ctrl+K focus search
    document.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable;
      if((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')){
        e.preventDefault();
        inputEl.focus();
      }
    });
  }

  return { init, query };
})();

/* ---------- Mobile nav drawer ---------- */
function nxWireMobileNav(){
  const toggle = document.getElementById('mobileToggle');
  const drawer = document.getElementById('mobileDrawer');
  if(!toggle || !drawer) return;
  const close = () => { drawer.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); };
  toggle.addEventListener('click', () => {
    const open = drawer.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true':'false');
  });
  drawer.addEventListener('click', (e) => { if(e.target === drawer) close(); });
  drawer.querySelectorAll('a,button').forEach(el => el.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if(e.key === 'Escape') close(); });
}

/* ---------- Header scroll feedback ---------- */
function nxWireHeaderScroll(){
  const header = document.querySelector('.site-header');
  if(!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 4);
  update();
  window.addEventListener('scroll', update, { passive:true });
}

/* ---------- Init on every page ---------- */
function nxInitShell(){
  nxApplyTheme();
  nxApplyMotionPref();
  nxApplyTranslations();
  nxWireFavoriteButtons(document);
  nxWireMobileNav();
  nxWireHeaderScroll();

  const themeBtn = document.getElementById('themeToggle');
  if(themeBtn) themeBtn.addEventListener('click', nxCycleTheme);
  const langBtn = document.getElementById('langToggle');
  if(langBtn) langBtn.addEventListener('click', nxCycleLanguage);

  const searchInput = document.getElementById('nxSearchInput');
  const searchResults = document.getElementById('nxSearchResults');
  NXSearch.init(searchInput, searchResults);

  document.querySelectorAll('.search-examples button').forEach(btn => {
    btn.addEventListener('click', () => {
      if(searchInput){
        searchInput.value = btn.textContent.trim();
        searchInput.dispatchEvent(new Event('input'));
        searchInput.focus();
      }
    });
  });

  if(window.matchMedia){
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if(NXStore.getTheme() === 'system') nxApplyTheme();
    });
  }

  if('serviceWorker' in navigator){
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* offline support unavailable — fail silently */ });
    });
  }
}

document.addEventListener('DOMContentLoaded', nxInitShell);
