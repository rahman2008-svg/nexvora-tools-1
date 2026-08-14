document.addEventListener('DOMContentLoaded', function(){
  const grid = document.getElementById('favGrid');
  const empty = document.getElementById('favEmpty');
  const favs = NXStore.getFavorites().map(nxToolBySlug).filter(Boolean);
  if(favs.length === 0){
    grid.style.display = 'none';
    empty.style.display = '';
  } else {
    grid.innerHTML = favs.map(nxToolCardHTML).join('');
  }
});
