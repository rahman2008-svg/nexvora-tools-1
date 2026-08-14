(function(){
  function render(container){
    container.innerHTML = `
      <div class="tabs" role="tablist">
        <button role="tab" aria-selected="true" data-mode="encode">Encode</button>
        <button role="tab" aria-selected="false" data-mode="decode">Decode</button>
      </div>
      <div class="field"><label for="b64In">Input</label><textarea id="b64In" rows="6" placeholder="Type text to encode..."></textarea></div>
      <div class="field"><label for="b64Out">Output</label><textarea id="b64Out" rows="6" readonly></textarea></div>
      <div class="row"><button class="btn" id="b64Copy">Copy</button></div>
      <div id="b64Status"></div>
    `;
    const tabs = container.querySelectorAll('[role="tab"]');
    const input = container.querySelector('#b64In');
    const output = container.querySelector('#b64Out');
    const status = container.querySelector('#b64Status');
    let mode = 'encode';

    function run(){
      status.innerHTML = '';
      try{
        if(mode === 'encode'){
          output.value = btoa(unescape(encodeURIComponent(input.value)));
        } else {
          output.value = decodeURIComponent(escape(atob(input.value.trim())));
        }
      }catch(e){
        output.value = '';
        status.innerHTML = `<div class="state-msg state-error">${mode === 'decode' ? 'That is not valid Base64.' : 'Could not encode this input.'}</div>`;
      }
    }
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(t => t.setAttribute('aria-selected', t===tab?'true':'false'));
      mode = tab.getAttribute('data-mode');
      input.placeholder = mode === 'encode' ? 'Type text to encode...' : 'Paste Base64 to decode...';
      run();
    }));
    input.addEventListener('input', run);
    container.querySelector('#b64Copy').addEventListener('click', e => nxCopyToClipboard(output.value, e.target));
    input.value = 'Every useful tool. One simple place.';
    run();
  }
  NXTools.register('base64-tool', render);
})();
