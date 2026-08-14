(function(){
  function render(container){
    const today = new Date().toISOString().slice(0,10);
    container.innerHTML = `
      <div class="grid-2">
        <div class="field"><label for="ddStart">Start date</label><input type="date" id="ddStart" value="${today}"></div>
        <div class="field"><label for="ddEnd">End date</label><input type="date" id="ddEnd" value="${today}"></div>
      </div>
      <div id="ddResults"></div>
    `;
    const start = container.querySelector('#ddStart');
    const end = container.querySelector('#ddEnd');
    const out = container.querySelector('#ddResults');

    function calc(){
      let d1 = new Date(start.value), d2 = new Date(end.value);
      if(isNaN(d1) || isNaN(d2)){ out.innerHTML = '<div class="state-msg state-error">Pick two valid dates.</div>'; return; }
      if(d1 > d2) [d1,d2] = [d2,d1];
      const totalDays = Math.round((d2-d1)/86400000);

      let years = d2.getFullYear()-d1.getFullYear();
      let months = d2.getMonth()-d1.getMonth();
      let days = d2.getDate()-d1.getDate();
      if(days<0){ months--; days += new Date(d2.getFullYear(), d2.getMonth(), 0).getDate(); }
      if(months<0){ years--; months+=12; }

      out.innerHTML = `
        <div class="result-box big">${totalDays.toLocaleString()} days</div>
        <div class="result-row"><span class="k">Calendar breakdown</span><span class="v">${years}y ${months}m ${days}d</span></div>
        <div class="result-row"><span class="k">Total weeks</span><span class="v">${(totalDays/7).toFixed(1)}</span></div>
      `;
    }
    [start,end].forEach(el => el.addEventListener('input', calc));
    calc();
  }
  NXTools.register('date-difference', render);
})();
