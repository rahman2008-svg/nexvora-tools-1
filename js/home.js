document.addEventListener('DOMContentLoaded', function(){
  const popularGrid = document.getElementById('popularGrid');
  if(popularGrid) popularGrid.innerHTML = nxPopularTools().map(nxToolCardHTML).join('');

  const featuredGrid = document.getElementById('featuredGrid');
  const featuredSection = document.getElementById('featuredSection');
  const featured = nxFeaturedTools();
  if(featuredGrid && featuredSection){
    if(featured.length){
      featuredGrid.innerHTML = featured.map(nxToolCardHTML).join('');
    } else {
      featuredSection.style.display = 'none';
    }
  }

  const categoryGrid = document.getElementById('categoryGrid');
  if(categoryGrid) categoryGrid.innerHTML = NX_CATEGORIES.map(nxCategoryCardHTML).join('');

  const recents = NXStore.getRecents();
  const recentGrid = document.getElementById('recentGrid');
  const recentEmpty = document.getElementById('recentEmpty');
  if(recentGrid && recentEmpty){
    if(recents.length){
      recentGrid.style.display = '';
      recentEmpty.style.display = 'none';
      recentGrid.innerHTML = recents.slice(0,5).map(nxRecentRowHTML).join('');
    } else {
      recentGrid.style.display = 'none';
      recentEmpty.style.display = '';
    }
  }

  const popularStrip = document.getElementById('heroPopularStrip');
  if(popularStrip){
    const top = nxPopularTools().slice(0,4);
    popularStrip.innerHTML = top.map(t => `<a href="/tools/${t.slug}/">${t.name}</a>`).join('<span aria-hidden="true"> · </span>');
  }

  // Subtle reveal-on-scroll for sections — respects prefers-reduced-motion via CSS.
  const revealTargets = document.querySelectorAll('[data-reveal]');
  if(revealTargets.length && 'IntersectionObserver' in window){
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){ entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.1 });
    revealTargets.forEach(el => obs.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('is-visible'));
  }
});
