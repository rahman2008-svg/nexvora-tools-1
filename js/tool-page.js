/* ==========================================================================
   NexVora Tools — Tool page shell
   Every /tools/<slug>/index.html loads this, then its own /js/tools/<slug>.js
   which calls NXTools.register(slug, renderFn). renderFn(container, tool)
   is responsible for building that tool's UI and wiring its logic.
   ========================================================================== */

const NXTools = (function(){
  const registry = {};
  return {
    register(slug, renderFn){ registry[slug] = renderFn; },
    get(slug){ return registry[slug]; }
  };
})();

document.addEventListener('DOMContentLoaded', function(){
  const container = document.getElementById('tool-app');
  if(!container) return;
  const slug = container.getAttribute('data-tool');
  const tool = nxToolBySlug(slug);
  if(!tool) return;

  // Reflect true favorite state (page shell is generated statically as false)
  const favBtn = document.querySelector(`.fav-btn[data-fav-slug="${slug}"]`);
  if(favBtn){
    const isFav = NXStore.isFavorite(slug);
    favBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
    favBtn.textContent = isFav ? '★' : '☆';
  }

  // Record as recently used
  NXStore.addRecent(slug);

  // Share button
  const shareBtn = document.getElementById('shareBtn');
  if(shareBtn){
    shareBtn.addEventListener('click', async () => {
      const url = window.location.href;
      if(navigator.share){
        try{ await navigator.share({ title: tool.name + ' — NexVora Tools', url }); }catch(e){ /* user cancelled */ }
      } else {
        try{
          await navigator.clipboard.writeText(url);
          shareBtn.textContent = 'Link copied!';
          setTimeout(() => { shareBtn.textContent = 'Share tool'; }, 1800);
        }catch(e){ /* clipboard unavailable */ }
      }
    });
  }

  // Related tools
  const relatedGrid = document.getElementById('relatedGrid');
  if(relatedGrid){
    const related = nxRelated(tool);
    relatedGrid.innerHTML = related.length
      ? related.map(nxToolCardHTML).join('')
      : '<p style="color:var(--ink-400);">No related tools yet.</p>';
  }

  // Render the tool itself
  const renderFn = NXTools.get(slug);
  if(renderFn){
    container.innerHTML = '';
    try{
      renderFn(container, tool);
    }catch(err){
      console.error(err);
      container.innerHTML = '<div class="state-msg state-error">Something went wrong loading this tool. Please refresh the page.</div>';
    }
  } else {
    container.innerHTML = '<div class="state-msg state-error">This tool is not available yet.</div>';
  }
});

/* ---------- Small shared UI helpers for tool scripts ---------- */
function nxCopyToClipboard(text, btn){
  navigator.clipboard.writeText(text).then(() => {
    if(btn){
      const original = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = original; }, 1400);
    }
  }).catch(() => {
    if(btn){ btn.textContent = 'Copy failed'; setTimeout(() => { btn.textContent = 'Copy'; }, 1400); }
  });
}
function nxDownloadBlob(blob, filename){
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function nxFormatBytes(bytes){
  if(bytes < 1024) return bytes + ' B';
  if(bytes < 1024*1024) return (bytes/1024).toFixed(1) + ' KB';
  return (bytes/(1024*1024)).toFixed(2) + ' MB';
}
