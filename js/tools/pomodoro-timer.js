(function(){
  function render(container){
    container.innerHTML = `
      <div class="grid-2">
        <div class="field"><label for="pomWork">Work minutes</label><input type="number" id="pomWork" value="25" min="1" max="90"></div>
        <div class="field"><label for="pomBreak">Break minutes</label><input type="number" id="pomBreak" value="5" min="1" max="30"></div>
      </div>
      <div class="result-box big" id="pomTime" style="text-align:center;font-size:44px;">25:00</div>
      <p style="text-align:center;color:var(--ink-500);" id="pomLabel">Focus session · Round 1</p>
      <div class="row" style="justify-content:center;">
        <button class="btn btn-primary" id="pomStart">Start</button>
        <button class="btn" id="pomPause" disabled>Pause</button>
        <button class="btn" id="pomReset">Reset</button>
      </div>
    `;
    const workEl = container.querySelector('#pomWork');
    const breakEl = container.querySelector('#pomBreak');
    const timeEl = container.querySelector('#pomTime');
    const labelEl = container.querySelector('#pomLabel');
    const startBtn = container.querySelector('#pomStart');
    const pauseBtn = container.querySelector('#pomPause');
    const resetBtn = container.querySelector('#pomReset');

    let remaining = 25*60, isBreak = false, round = 1, interval = null;

    function fmt(s){ const m = Math.floor(s/60); const sec = s%60; return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`; }
    function update(){
      timeEl.textContent = fmt(remaining);
      labelEl.textContent = isBreak ? `Break · Round ${round}` : `Focus session · Round ${round}`;
    }
    function tick(){
      remaining--;
      if(remaining < 0){
        if(!isBreak){
          isBreak = true;
          remaining = (round % 4 === 0 ? 15 : parseInt(breakEl.value)) * 60;
        } else {
          isBreak = false; round++;
          remaining = parseInt(workEl.value)*60;
        }
      }
      update();
    }
    startBtn.addEventListener('click', () => {
      if(interval) return;
      if(remaining <= 0) remaining = parseInt(workEl.value)*60;
      interval = setInterval(tick, 1000);
      startBtn.disabled = true; pauseBtn.disabled = false;
    });
    pauseBtn.addEventListener('click', () => {
      clearInterval(interval); interval = null;
      startBtn.disabled = false; pauseBtn.disabled = true;
    });
    resetBtn.addEventListener('click', () => {
      clearInterval(interval); interval = null;
      isBreak = false; round = 1;
      remaining = parseInt(workEl.value)*60;
      startBtn.disabled = false; pauseBtn.disabled = true;
      update();
    });
    [workEl].forEach(el => el.addEventListener('change', () => { if(!interval){ remaining = parseInt(workEl.value)*60; update(); } }));

    update();
  }
  NXTools.register('pomodoro-timer', render);
})();
