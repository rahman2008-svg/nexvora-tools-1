(function(){
  function render(container){
    container.innerHTML = `
      <div class="grid-2">
        <div class="field"><label for="emiAmount">Loan amount</label><input type="number" id="emiAmount" value="20000"></div>
        <div class="field"><label for="emiRate">Annual interest rate (%)</label><input type="number" id="emiRate" value="7.5" step="0.1"></div>
      </div>
      <div class="field"><label for="emiTerm">Term (months)</label><input type="number" id="emiTerm" value="36"></div>
      <div class="result-box big" id="emiResult">—</div>
      <div class="result-row"><span class="k">Total interest</span><span class="v" id="emiInterest">—</span></div>
      <div class="result-row"><span class="k">Total repayment</span><span class="v" id="emiTotal">—</span></div>
    `;
    const amount = container.querySelector('#emiAmount');
    const rate = container.querySelector('#emiRate');
    const term = container.querySelector('#emiTerm');

    function fmt(n){ return '$' + n.toLocaleString(undefined,{maximumFractionDigits:2, minimumFractionDigits:2}); }
    function calc(){
      const P = parseFloat(amount.value), annualR = parseFloat(rate.value)/100, N = parseInt(term.value);
      if(![P,annualR,N].every(isFinite) || N<=0){ return; }
      const r = annualR/12;
      const emi = r === 0 ? P/N : P * r * Math.pow(1+r,N) / (Math.pow(1+r,N)-1);
      const total = emi*N;
      container.querySelector('#emiResult').textContent = fmt(emi) + ' / month';
      container.querySelector('#emiInterest').textContent = fmt(total-P);
      container.querySelector('#emiTotal').textContent = fmt(total);
    }
    [amount,rate,term].forEach(el => el.addEventListener('input', calc));
    calc();
  }
  NXTools.register('loan-emi-calculator', render);
})();
