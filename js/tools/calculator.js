(function(){
  // ---- Safe recursive-descent expression parser (no eval) ----
  function evaluate(expr){
    let i = 0;
    const s = expr.replace(/×/g,'*').replace(/÷/g,'/').replace(/\s+/g,'');
    if(!s) return null;

    function peek(){ return s[i]; }
    function eatNumber(){
      let start = i;
      while(i < s.length && /[0-9.]/.test(s[i])) i++;
      if(start === i) throw new Error('Unexpected character');
      return parseFloat(s.slice(start,i));
    }
    function parseFactor(){
      if(peek() === '('){ i++; const v = parseExpr(); if(peek() !== ')') throw new Error('Missing )'); i++; return v; }
      if(peek() === '-'){ i++; return -parseFactor(); }
      if(peek() === '+'){ i++; return parseFactor(); }
      return eatNumber();
    }
    function parsePow(){
      let base = parseFactor();
      if(peek() === '^'){ i++; return Math.pow(base, parsePow()); }
      return base;
    }
    function parseTerm(){
      let v = parsePow();
      while(peek() === '*' || peek() === '/' || peek() === '%'){
        const op = s[i]; i++;
        const rhs = parsePow();
        if(op === '*') v *= rhs;
        else if(op === '/') v /= rhs;
        else v = v % rhs;
      }
      return v;
    }
    function parseExpr(){
      let v = parseTerm();
      while(peek() === '+' || peek() === '-'){
        const op = s[i]; i++;
        const rhs = parseTerm();
        v = op === '+' ? v + rhs : v - rhs;
      }
      return v;
    }
    const result = parseExpr();
    if(i < s.length) throw new Error('Unexpected character at ' + i);
    if(!isFinite(result)) throw new Error('Result is not a finite number');
    return result;
  }

  const KEYS = ['7','8','9','÷','4','5','6','×','1','2','3','-','0','.','%','+','(',')','⌫','C'];

  function render(container){
    container.innerHTML = `
      <div class="stack">
        <div class="result-box big" id="calcExpr" style="min-height:34px;font-size:16px;color:var(--ink-500);"> </div>
        <div class="result-box big" id="calcResult">0</div>
        <div class="grid-3" style="grid-template-columns:repeat(5,1fr);gap:8px;" id="calcKeys"></div>
        <div class="row" style="justify-content:space-between;">
          <button class="btn btn-sm" id="calcHistoryToggle">History</button>
          <button class="btn btn-sm" id="calcCopy">Copy result</button>
        </div>
        <div id="calcHistory" style="display:none;" class="stack"></div>
      </div>
    `;
    const exprEl = container.querySelector('#calcExpr');
    const resultEl = container.querySelector('#calcResult');
    const keysEl = container.querySelector('#calcKeys');
    const historyEl = container.querySelector('#calcHistory');
    let expr = '';
    let history = [];

    function renderKeys(){
      keysEl.innerHTML = KEYS.map(k => `<button class="btn" data-key="${k}">${k}</button>`).join('');
    }
    function update(){
      exprEl.textContent = expr || ' ';
      try{
        const val = expr ? evaluate(expr) : 0;
        resultEl.textContent = Number.isFinite(val) ? trimNumber(val) : 'Error';
      }catch(e){
        resultEl.textContent = expr ? '…' : '0';
      }
    }
    function trimNumber(n){
      return Math.abs(n) < 1e15 ? parseFloat(n.toFixed(10)).toString() : n.toString();
    }
    function commit(){
      try{
        const val = evaluate(expr);
        history.unshift({ expr, val: trimNumber(val) });
        history = history.slice(0,8);
        renderHistory();
        expr = trimNumber(val);
        update();
      }catch(e){ resultEl.textContent = 'Error'; }
    }
    function renderHistory(){
      historyEl.innerHTML = history.length
        ? history.map(h => `<div class="result-row"><span class="k">${h.expr}</span><span class="v">${h.val}</span></div>`).join('')
        : '<p class="hint">No calculations yet.</p>';
    }

    keysEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-key]');
      if(!btn) return;
      const k = btn.getAttribute('data-key');
      if(k === 'C'){ expr = ''; }
      else if(k === '⌫'){ expr = expr.slice(0,-1); }
      else { expr += k; }
      update();
    });

    container.querySelector('#calcCopy').addEventListener('click', (e) => nxCopyToClipboard(resultEl.textContent, e.target));
    container.querySelector('#calcHistoryToggle').addEventListener('click', () => {
      historyEl.style.display = historyEl.style.display === 'none' ? '' : 'none';
    });

    document.addEventListener('keydown', function keyHandler(e){
      if(!document.body.contains(container)) return document.removeEventListener('keydown', keyHandler);
      if(document.activeElement && ['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return;
      if(/[0-9.+\-*/%()]/.test(e.key)){ expr += e.key; update(); }
      else if(e.key === 'Enter' || e.key === '='){ e.preventDefault(); commit(); }
      else if(e.key === 'Backspace'){ expr = expr.slice(0,-1); update(); }
      else if(e.key === 'Escape'){ expr=''; update(); }
    });

    renderKeys();
    renderHistory();
    update();

    // Enter/= via a dedicated button too
    keysEl.insertAdjacentHTML('beforeend', '<button class="btn btn-primary" data-equals style="grid-column:span 5;">=</button>');
    keysEl.querySelector('[data-equals]').addEventListener('click', commit);
  }

  NXTools.register('calculator', render);
})();
