/* ==========================================================================
   NexVora Tools — Storage layer
   All persistence goes through here. Nothing sensitive (tool inputs,
   passwords, uploaded content) is ever stored — only safe metadata.
   ========================================================================== */

const NXStore = (function(){
  const KEYS = {
    favorites: 'nexvora:favorites',
    recents:   'nexvora:recents',
    theme:     'nexvora:theme',
    language:  'nexvora:language',
    prefs:     'nexvora:prefs',
  };

  function read(key, fallback){
    try{
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    }catch(e){ return fallback; }
  }
  function write(key, value){
    try{ localStorage.setItem(key, JSON.stringify(value)); }catch(e){ /* storage unavailable — fail silently */ }
  }

  const defaultPrefs = { saveRecents:true, saveFavorites:true, reduceAnimations:false };

  return {
    getFavorites(){ return read(KEYS.favorites, []); },
    isFavorite(slug){ return this.getFavorites().includes(slug); },
    toggleFavorite(slug){
      const prefs = this.getPrefs();
      if(!prefs.saveFavorites) return this.getFavorites();
      let favs = this.getFavorites();
      favs = favs.includes(slug) ? favs.filter(s => s !== slug) : [...favs, slug];
      write(KEYS.favorites, favs);
      return favs;
    },

    getRecents(){ return read(KEYS.recents, []); },
    addRecent(slug){
      const prefs = this.getPrefs();
      if(!prefs.saveRecents) return;
      let recents = this.getRecents().filter(r => r.toolId !== slug);
      recents.unshift({ toolId: slug, timestamp: Date.now() });
      recents = recents.slice(0, 12);
      write(KEYS.recents, recents);
    },
    clearRecents(){ write(KEYS.recents, []); },

    getTheme(){ return read(KEYS.theme, 'system'); },
    setTheme(t){ write(KEYS.theme, t); },

    getLanguage(){ return read(KEYS.language, 'en'); },
    setLanguage(l){ write(KEYS.language, l); },

    getPrefs(){ return Object.assign({}, defaultPrefs, read(KEYS.prefs, {})); },
    setPrefs(p){ write(KEYS.prefs, Object.assign({}, this.getPrefs(), p)); },

    timeAgo(ts){
      const diff = Math.max(0, Date.now() - ts);
      const min = Math.floor(diff/60000);
      if(min < 1) return 'just now';
      if(min < 60) return min + ' min ago';
      const hr = Math.floor(min/60);
      if(hr < 24) return hr + (hr===1?' hour ago':' hours ago');
      const day = Math.floor(hr/24);
      if(day === 1) return 'Yesterday';
      if(day < 7) return day + ' days ago';
      return new Date(ts).toLocaleDateString();
    }
  };
})();
