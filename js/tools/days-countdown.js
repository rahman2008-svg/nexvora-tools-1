(function(){
  function render(container){
    const soon = new Date(Date.now() + 86400000*7);
    const defDate = soon.toISOString().slice(0,10);
    container.innerHTML = `
      <div class="grid-2">
        <div class="field"><label for="cdDate">Target date</label><input type="date" id="cdDate" value="${defDate}"></div>
        <div class="field"><label for="cdTime">Target time</label><input type="text" id="cdTime" value="09:00" placeholder="HH:MM"></div>
      </div>
      <div class="result-box big" id="cdOut" style="text-align:center;">—</div>
    `;
    const dateEl = container.querySelector('#cdDate');
    const timeEl = container.querySelector('#cdTime');
    const out = container.querySelector('#cdOut');
    let timer;

    function tick(){
      const m = /^(\d{1,2}):(\d{2})$/.exec(timeEl.value.trim());
      const target = new Date(dateEl.value);
      if(isNaN(target)){ out.textContent = 'Pick a valid date'; return; }
      if(m) target.setHours(parseInt(m[1]), parseInt(m[2]), 0, 0);
      const diff = target - new Date();
      if(diff <= 0){ out.textContent = '🎉 The date has arrived'; return; }
      const d = Math.floor(diff/86400000);
      const h = Math.floor(diff%86400000/3600000);
      const mi = Math.floor(diff%3600000/60000);
      const s = Math.floor(diff%60000/1000);
      out.textContent = `${d}d ${h}h ${mi}m ${s}s`;
    }
    [dateEl, timeEl].forEach(el => el.addEventListener('input', tick));
    tick();
    timer = setInterval(tick, 1000);

    const obs = new MutationObserver(() => { if(!document.body.contains(container)) clearInterval(timer); });
    obs.observe(document.body, { childList:true, subtree:true });
  }
  NXTools.register('days-countdown', render);
})();
