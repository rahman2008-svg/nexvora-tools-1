(function(){
  function render(container){
    container.innerHTML = `
      <div class="grid-2">
        <div class="field">
          <label for="jfInput">Input</label>
          <textarea id="jfInput" rows="12" placeholder='{"name":"NexVora"}'>{"name":"NexVora","tools":["calculator","json-formatter"],"ai":false}</textarea>
        </div>
        <div class="field">
          <label for="jfOutput">Output</label>
          <textarea id="jfOutput" rows="12" readonly></textarea>
        </div>
      </div>
      <div class="row">
        <button class="btn btn-primary" id="jfFormat">Format</button>
        <button class="btn" id="jfMinify">Minify</button>
        <button class="btn" id="jfCopy">Copy</button>
        <button class="btn" id="jfClear">Clear</button>
      </div>
      <div id="jfStatus" style="margin-top:12px;"></div>
    `;
    const input = container.querySelector('#jfInput');
    const output = container.querySelector('#jfOutput');
    const status = container.querySelector('#jfStatus');

    function locateError(text, err){
      const m = /position (\d+)/.exec(err.message);
      if(!m) return err.message;
      const pos = parseInt(m[1]);
      const before = text.slice(0, pos);
      const line = before.split('\n').length;
      const col = pos - before.lastIndexOf('\n');
      return `${err.message} (line ${line}, column ${col})`;
    }

    function run(minify){
      try{
        const parsed = JSON.parse(input.value);
        output.value = minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
        status.innerHTML = '<div class="state-msg state-success">Valid JSON.</div>';
      }catch(e){
        output.value = '';
        status.innerHTML = `<div class="state-msg state-error">${locateError(input.value, e)}</div>`;
      }
    }

    container.querySelector('#jfFormat').addEventListener('click', () => run(false));
    container.querySelector('#jfMinify').addEventListener('click', () => run(true));
    container.querySelector('#jfCopy').addEventListener('click', (e) => nxCopyToClipboard(output.value, e.target));
    container.querySelector('#jfClear').addEventListener('click', () => { input.value=''; output.value=''; status.innerHTML=''; });

    run(false);
  }
  NXTools.register('json-formatter', render);
})();
