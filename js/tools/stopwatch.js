(function(){
  function render(container){
    container.innerHTML = `
      <div class="result-box big" id="swTime" style="text-align:center;font-size:44px;">00:00.00</div>
      <div class="row" style="justify-content:center;">
        <button class="btn btn-primary" id="swStart">Start</button>
        <button class="btn" id="swLap" disabled>Lap</button>
        <button class="btn" id="swReset">Reset</button>
      </div>
      <ul id="swLaps" class="stack" style="margin-top:16px;"></ul>
    `;
    const timeEl = container.querySelector('#swTime');
    const startBtn = container.querySelector('#swStart');
    const lapBtn = container.querySelector('#swLap');
    const resetBtn = container.querySelector('#swReset');
    const lapsEl = container.querySelector('#swLaps');

    let running = false, startTs = 0, elapsed = 0, raf = null, laps = [];

    function fmt(ms){
      const m = Math.floor(ms/60000);
      const s = Math.floor(ms%60000/1000);
      const cs = Math.floor(ms%1000/10);
      return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(cs).padStart(2,'0')}`;
    }
    function loop(){
      timeEl.textContent = fmt(elapsed + (Date.now()-startTs));
      raf = requestAnimationFrame(loop);
    }
    startBtn.addEventListener('click', () => {
      if(!running){
        running = true; startTs = Date.now();
        loop();
        startBtn.textContent = 'Stop';
        lapBtn.disabled = false;
      } else {
        running = false;
        elapsed += Date.now()-startTs;
        cancelAnimationFrame(raf);
        startBtn.textContent = 'Start';
        lapBtn.disabled = true;
      }
    });
    lapBtn.addEventListener('click', () => {
      const total = elapsed + (Date.now()-startTs);
      laps.unshift(total);
      lapsEl.innerHTML = laps.map((l,i) => `<li class="result-row"><span class="k">Lap ${laps.length-i}</span><span class="v">${fmt(l)}</span></li>`).join('');
    });
    resetBtn.addEventListener('click', () => {
      running = false; elapsed = 0; laps = [];
      cancelAnimationFrame(raf);
      timeEl.textContent = fmt(0);
      lapsEl.innerHTML = '';
      startBtn.textContent = 'Start'; lapBtn.disabled = true;
    });
  }
  NXTools.register('stopwatch', render);
})();
