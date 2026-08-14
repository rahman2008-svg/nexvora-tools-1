(function(){
  const SETS = {
    lower: 'abcdefghijklmnopqrstuvwxyz',
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    digits: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  };
  function generate(length, opts){
    let pool = '';
    Object.keys(opts).forEach(k => { if(opts[k]) pool += SETS[k]; });
    if(!pool) return '';
    const bytes = crypto.getRandomValues(new Uint32Array(length));
    return Array.from(bytes, b => pool[b % pool.length]).join('');
  }
  function strength(pw){
    let score = 0;
    if(pw.length >= 8) score++;
    if(pw.length >= 14) score++;
    if(/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if(/\d/.test(pw)) score++;
    if(/[^A-Za-z0-9]/.test(pw)) score++;
    return Math.min(score, 5);
  }

  function render(container){
    container.innerHTML = `
      <div class="result-box big" id="pgOut" style="letter-spacing:1px;">—</div>
      <div class="field" style="margin-top:16px;">
        <label for="pgLength">Length: <span id="pgLenVal">16</span></label>
        <input type="range" id="pgLength" min="6" max="64" value="16">
      </div>
      <div class="stack">
        <label style="font-size:13px;"><input type="checkbox" id="pgUpper" checked> Uppercase (A–Z)</label>
        <label style="font-size:13px;"><input type="checkbox" id="pgLower" checked> Lowercase (a–z)</label>
        <label style="font-size:13px;"><input type="checkbox" id="pgDigits" checked> Numbers (0–9)</label>
        <label style="font-size:13px;"><input type="checkbox" id="pgSymbols"> Symbols (!@#$…)</label>
      </div>
      <div class="row" style="margin-top:14px;">
        <button class="btn btn-primary" id="pgGenerate">Generate</button>
        <button class="btn" id="pgCopy">Copy</button>
      </div>
      <div class="field" style="margin-top:14px;">
        <label>Strength</label>
        <div class="progress"><span id="pgStrengthBar" style="background:var(--danger);"></span></div>
        <span class="hint" id="pgStrengthLabel"></span>
      </div>
    `;
    const out = container.querySelector('#pgOut');
    const length = container.querySelector('#pgLength');
    const lenVal = container.querySelector('#pgLenVal');
    const upper = container.querySelector('#pgUpper');
    const lower = container.querySelector('#pgLower');
    const digits = container.querySelector('#pgDigits');
    const symbols = container.querySelector('#pgSymbols');
    const bar = container.querySelector('#pgStrengthBar');
    const label = container.querySelector('#pgStrengthLabel');
    const LABELS = ['Very weak','Weak','Fair','Good','Strong','Very strong'];
    const COLORS = ['var(--danger)','var(--danger)','var(--warn)','var(--warn)','var(--ok)','var(--ok)'];

    function run(){
      const opts = { upper:upper.checked, lower:lower.checked, digits:digits.checked, symbols:symbols.checked };
      const pw = generate(parseInt(length.value), opts);
      out.textContent = pw || 'Select at least one character set';
      const s = pw ? strength(pw) : 0;
      bar.style.width = (s/5*100) + '%';
      bar.style.background = COLORS[s];
      label.textContent = pw ? LABELS[s] : '';
    }
    length.addEventListener('input', () => { lenVal.textContent = length.value; run(); });
    [upper,lower,digits,symbols].forEach(el => el.addEventListener('change', run));
    container.querySelector('#pgGenerate').addEventListener('click', run);
    container.querySelector('#pgCopy').addEventListener('click', e => nxCopyToClipboard(out.textContent, e.target));
    run();
  }
  NXTools.register('password-generator', render);
})();
