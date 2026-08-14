(function(){
  function render(container){
    const today = new Date().toISOString().slice(0,10);
    container.innerHTML = `
      <div class="grid-2">
        <div class="field"><label for="ageDob">Date of birth</label><input type="date" id="ageDob" value="2000-01-01" max="${today}"></div>
        <div class="field"><label for="ageAsOf">As of</label><input type="date" id="ageAsOf" value="${today}"></div>
      </div>
      <div id="ageResults"></div>
    `;
    const dob = container.querySelector('#ageDob');
    const asOf = container.querySelector('#ageAsOf');
    const out = container.querySelector('#ageResults');

    function calc(){
      const d1 = new Date(dob.value);
      const d2 = new Date(asOf.value);
      if(isNaN(d1) || isNaN(d2) || d1 > d2){
        out.innerHTML = '<div class="state-msg state-error">Please choose a valid date of birth on or before the "as of" date.</div>';
        return;
      }
      let years = d2.getFullYear() - d1.getFullYear();
      let months = d2.getMonth() - d1.getMonth();
      let days = d2.getDate() - d1.getDate();
      if(days < 0){
        months--;
        const prevMonth = new Date(d2.getFullYear(), d2.getMonth(), 0);
        days += prevMonth.getDate();
      }
      if(months < 0){ years--; months += 12; }

      const totalDays = Math.floor((d2 - d1) / 86400000);
      const next = new Date(d2.getFullYear(), d1.getMonth(), d1.getDate());
      if(next < d2) next.setFullYear(next.getFullYear()+1);
      const daysToNext = Math.ceil((next - d2) / 86400000);

      out.innerHTML = `
        <div class="result-box big">${years}y ${months}m ${days}d</div>
        <div class="result-row"><span class="k">Total days lived</span><span class="v">${totalDays.toLocaleString()}</span></div>
        <div class="result-row"><span class="k">Days to next birthday</span><span class="v">${daysToNext}</span></div>
      `;
    }
    [dob, asOf].forEach(el => el.addEventListener('input', calc));
    calc();
  }
  NXTools.register('age-calculator', render);
})();
