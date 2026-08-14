(function(){
  const SCALE = { 'A':4.0,'A-':3.7,'B+':3.3,'B':3.0,'B-':2.7,'C+':2.3,'C':2.0,'C-':1.7,'D+':1.3,'D':1.0,'F':0.0 };
  let rows = [
    { grade:'A', credits:3 },
    { grade:'B+', credits:4 },
    { grade:'B', credits:3 },
  ];

  function render(container){
    container.innerHTML = `
      <div id="gpaRows" class="stack"></div>
      <div class="row" style="margin:14px 0;"><button class="btn" id="gpaAdd">+ Add course</button></div>
      <div class="result-box big" id="gpaResult">—</div>
      <p class="hint">Standard 4.0 scale — check your institution's exact scale if it differs.</p>
    `;
    const rowsEl = container.querySelector('#gpaRows');

    function draw(){
      rowsEl.innerHTML = rows.map((r,i) => `
        <div class="row" data-i="${i}">
          <select class="gpaGrade" style="flex:1;">${Object.keys(SCALE).map(g => `<option ${g===r.grade?'selected':''}>${g}</option>`).join('')}</select>
          <input type="number" class="gpaCredits" value="${r.credits}" min="0" step="0.5" style="flex:1;" placeholder="Credit hours">
          <button class="btn btn-icon btn-ghost gpaRemove" aria-label="Remove course">✕</button>
        </div>
      `).join('');
      calc();
    }
    function calc(){
      let totalPoints = 0, totalCredits = 0;
      rows.forEach(r => { totalPoints += SCALE[r.grade]*r.credits; totalCredits += Number(r.credits)||0; });
      const gpa = totalCredits ? (totalPoints/totalCredits) : 0;
      container.querySelector('#gpaResult').textContent = totalCredits ? gpa.toFixed(2) + ' GPA' : 'Add a course to begin';
    }
    rowsEl.addEventListener('change', e => {
      const rowDiv = e.target.closest('[data-i]');
      if(!rowDiv) return;
      const i = +rowDiv.getAttribute('data-i');
      if(e.target.classList.contains('gpaGrade')) rows[i].grade = e.target.value;
      if(e.target.classList.contains('gpaCredits')) rows[i].credits = parseFloat(e.target.value)||0;
      calc();
    });
    rowsEl.addEventListener('click', e => {
      if(e.target.classList.contains('gpaRemove')){
        const i = +e.target.closest('[data-i]').getAttribute('data-i');
        rows.splice(i,1); draw();
      }
    });
    container.querySelector('#gpaAdd').addEventListener('click', () => { rows.push({grade:'A',credits:3}); draw(); });

    draw();
  }
  NXTools.register('gpa-calculator', render);
})();
