(function(){
  function render(container){
    container.innerHTML = `
      <div class="tabs" role="tablist">
        <button role="tab" aria-selected="true" data-mode="of">% of a number</button>
        <button role="tab" aria-selected="false" data-mode="change">% change</button>
        <button role="tab" aria-selected="false" data-mode="whatpct">What % is X of Y</button>
      </div>
      <div id="pcBody"></div>
    `;
    const tabs = container.querySelectorAll('[role="tab"]');
    const body = container.querySelector('#pcBody');

    const modes = {
      of(){
        body.innerHTML = `
          <div class="grid-2">
            <div class="field"><label for="pcA">Percentage</label><input type="number" id="pcA" placeholder="e.g. 15" value="15"></div>
            <div class="field"><label for="pcB">Of number</label><input type="number" id="pcB" placeholder="e.g. 240" value="240"></div>
          </div>
          <div class="result-box big" id="pcResult">36</div>`;
        const a = body.querySelector('#pcA'), b = body.querySelector('#pcB'), r = body.querySelector('#pcResult');
        function calc(){
          const av = parseFloat(a.value), bv = parseFloat(b.value);
          r.textContent = (isFinite(av) && isFinite(bv)) ? (av/100*bv).toLocaleString(undefined,{maximumFractionDigits:6}) : '—';
        }
        [a,b].forEach(el => el.addEventListener('input', calc));
        calc();
      },
      change(){
        body.innerHTML = `
          <div class="grid-2">
            <div class="field"><label for="pcOld">Old value</label><input type="number" id="pcOld" value="200"></div>
            <div class="field"><label for="pcNew">New value</label><input type="number" id="pcNew" value="250"></div>
          </div>
          <div class="result-box big" id="pcResult">+25%</div>`;
        const o = body.querySelector('#pcOld'), n = body.querySelector('#pcNew'), r = body.querySelector('#pcResult');
        function calc(){
          const ov = parseFloat(o.value), nv = parseFloat(n.value);
          if(!isFinite(ov) || !isFinite(nv) || ov === 0){ r.textContent = '—'; return; }
          const pct = ((nv-ov)/Math.abs(ov))*100;
          r.textContent = (pct >= 0 ? '+' : '') + pct.toFixed(2) + '%';
        }
        [o,n].forEach(el => el.addEventListener('input', calc));
        calc();
      },
      whatpct(){
        body.innerHTML = `
          <div class="grid-2">
            <div class="field"><label for="pcX">X</label><input type="number" id="pcX" value="45"></div>
            <div class="field"><label for="pcY">is what % of Y</label><input type="number" id="pcY" value="180"></div>
          </div>
          <div class="result-box big" id="pcResult">25%</div>`;
        const x = body.querySelector('#pcX'), y = body.querySelector('#pcY'), r = body.querySelector('#pcResult');
        function calc(){
          const xv = parseFloat(x.value), yv = parseFloat(y.value);
          r.textContent = (isFinite(xv) && isFinite(yv) && yv !== 0) ? ((xv/yv)*100).toFixed(2) + '%' : '—';
        }
        [x,y].forEach(el => el.addEventListener('input', calc));
        calc();
      }
    };

    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(t => t.setAttribute('aria-selected', t === tab ? 'true':'false'));
      modes[tab.getAttribute('data-mode')]();
    }));

    modes.of();
  }
  NXTools.register('percentage-calculator', render);
})();
