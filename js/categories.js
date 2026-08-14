document.addEventListener('DOMContentLoaded', function(){
  const params = new URLSearchParams(window.location.search);
  const activeId = params.get('id');

  const chips = document.getElementById('categoryChips');
  const title = document.getElementById('catTitle');
  const sub = document.getElementById('catSub');
  const grid = document.getElementById('toolsGrid');

  function chipHTML(cat){
    const isActive = cat && cat.id === activeId;
    const href = cat ? `/categories.html?id=${cat.id}` : '/categories.html';
    const label = cat ? `${cat.emoji} ${cat.name}` : 'All';
    return `<a href="${href}" class="badge" style="padding:8px 14px;font-size:13px;${isActive ? 'background:var(--accent);color:#fff;border-color:var(--accent);' : ''}">${label}</a>`;
  }

  chips.innerHTML = [chipHTML(null)].concat(NX_CATEGORIES.map(chipHTML)).join(' ');

  let tools = NX_TOOLS;
  if(activeId){
    const cat = nxCategoryById(activeId);
    tools = nxToolsByCategory(activeId);
    if(cat){ title.textContent = cat.name; sub.textContent = cat.desc; }
  } else {
    title.textContent = 'All tools';
    sub.textContent = `${NX_TOOLS.length} tools across ${NX_CATEGORIES.length} categories.`;
  }

  grid.innerHTML = tools.map(nxToolCardHTML).join('') || '<div class="empty-state">No tools in this category yet.</div>';
});
