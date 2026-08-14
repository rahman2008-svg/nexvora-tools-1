(function(){
  function render(container){
    container.innerHTML = `
      <div class="grid-2">
        <div class="field"><label for="siPrincipal">Principal</label><input type="number" id="siPrincipal" value="10000"></div>
        <div class="field"><label for="siRate">Annual rate (%)</label><input type="number" id="siRate" value="6" step="0.1"></div>
      </div>
      <div class="grid-2">
        <div class="field"><label for="siYears">Years</label><input type="number" id="siYears" value="5" step="0.5"></div>
        <div class="field"><label for="siFreq">Compounding frequency</label>
          <select id="siFreq"><option value="1">Annually</option><option value="4">Quarterly</option><option value="12" selected>Monthly</option><option value="365">Daily</option></select>
        </div>
      </div>
      <div class="result-row"><span class="k">Simple interest earned</span><span class="v" id="siSimple">—</span></div>
      <div class="result-row"><span class="k">Simple interest total</span><span class="v" id="siSimpleTotal">—</span></div>
      <div class="result-row"><span class="k">Compound interest earned</span><span class="v" id="siCompound">—</span></div>
      <div class="result-row"><span class="k">Compound interest total</span><span class="v" id="siCompoundTotal">—</span></div>
    `;
    const p = container.querySelector('#siPrincipal');
    const r = container.querySelector('#siRate');
    const y = container.querySelector('#siYears');
    const freq = container.querySelector('#siFreq');

    function fmt(n){ return '$' + n.toLocaleString(undefined,{maximumFractionDigits:2, minimumFractionDigits:2}); }
    function calc(){
      const P = parseFloat(p.value), R = parseFloat(r.value)/100, Y = parseFloat(y.value), n = parseFloat(freq.value);
      if(![P,R,Y,n].every(isFinite)){ return; }
      const simpleInterest = P*R*Y;
      const compoundTotal = P*Math.pow(1+R/n, n*Y);
      container.querySelector('#siSimple').textContent = fmt(simpleInterest);
      container.querySelector('#siSimpleTotal').textContent = fmt(P+simpleInterest);
      container.querySelector('#siCompound').textContent = fmt(compoundTotal-P);
      container.querySelector('#siCompoundTotal').textContent = fmt(compoundTotal);
    }
    [p,r,y,freq].forEach(el => el.addEventListener('input', calc));
    calc();
  }
  NXTools.register('simple-compound-interest', render);
})();
