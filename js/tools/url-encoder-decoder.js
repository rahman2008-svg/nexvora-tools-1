(function(){
  function render(container){
    container.innerHTML = `
      <div class="tabs" role="tablist">
        <button role="tab" aria-selected="true" data-mode="encode">Encode</button>
        <button role="tab" aria-selected="false" data-mode="decode">Decode</button>
      </div>
      <div class="field"><label for="urlIn">Input</label><textarea id="urlIn" rows="5"></textarea></div>
      <div class="field"><label for="urlOut">Output</label><textarea id="urlOut" rows="5" readonly></textarea></div>
      <div class="row"><button class="btn" id="urlCopy">Copy</button></div>
      <div id="urlStatus"></div>
    `;
    const tabs = container.querySelectorAll('[role="tab"]');
    const input = container.querySelector('#urlIn');
    const output = container.querySelector('#urlOut');
    const status = container.querySelector('#urlStatus');
    let mode = 'encode';

    function run(){
      status.innerHTML = '';
      try{
        output.value = mode === 'encode' ? encodeURIComponent(input.value) : decodeURIComponent(input.value);
      }catch(e){
        output.value = '';
        status.innerHTML = '<div class="state-msg state-error">Could not decode this input.</div>';
      }
    }
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(t => t.setAttribute('aria-selected', t===tab?'true':'false'));
      mode = tab.getAttribute('data-mode');
      run();
    }));
    input.addEventListener('input', run);
    container.querySelector('#urlCopy').addEventListener('click', e => nxCopyToClipboard(output.value, e.target));
    input.value = 'https://nexvoratools.com/search?q=json formatter&lang=en';
    run();
  }
  NXTools.register('url-encoder-decoder', render);
})();
