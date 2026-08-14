(function(){
  function toTitle(s){ return s.replace(/\w\S*/g, t => t[0].toUpperCase()+t.slice(1).toLowerCase()); }
  function toSentence(s){ return s.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase()); }
  function toAlternating(s){ return s.split('').map((c,i) => i%2? c.toLowerCase() : c.toUpperCase()).join(''); }

  function render(container){
    container.innerHTML = `
      <div class="field"><label for="ccInput">Text</label><textarea id="ccInput" rows="6">NexVora Tools makes everyday tasks fast and private.</textarea></div>
      <div class="row" id="ccButtons"></div>
      <div class="field" style="margin-top:14px;"><label for="ccOutput">Result</label><textarea id="ccOutput" rows="6" readonly></textarea></div>
      <div class="row"><button class="btn" id="ccCopy">Copy</button></div>
    `;
    const input = container.querySelector('#ccInput');
    const output = container.querySelector('#ccOutput');
    const buttons = container.querySelector('#ccButtons');
    const modes = [
      ['UPPERCASE', s => s.toUpperCase()],
      ['lowercase', s => s.toLowerCase()],
      ['Title Case', toTitle],
      ['Sentence case', toSentence],
      ['aLtErNaTiNg', toAlternating],
    ];
    buttons.innerHTML = modes.map(([label]) => `<button class="btn btn-sm" data-mode="${label}">${label}</button>`).join('');
    buttons.addEventListener('click', e => {
      const btn = e.target.closest('button[data-mode]');
      if(!btn) return;
      const fn = modes.find(m => m[0] === btn.getAttribute('data-mode'))[1];
      output.value = fn(input.value);
    });
    container.querySelector('#ccCopy').addEventListener('click', e => nxCopyToClipboard(output.value, e.target));
    output.value = toTitle(input.value);
  }
  NXTools.register('case-converter', render);
})();
