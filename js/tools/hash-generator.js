(function(){
  async function hash(algo, text){
    const enc = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest(algo, enc);
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2,'0')).join('');
  }
  function render(container){
    container.innerHTML = `
      <div class="field"><label for="hgInput">Text</label><textarea id="hgInput" rows="4">NexVora Tools</textarea></div>
      <div class="field"><label for="hgAlgo">Algorithm</label>
        <select id="hgAlgo">
          <option value="SHA-256">SHA-256</option>
          <option value="SHA-384">SHA-384</option>
          <option value="SHA-512">SHA-512</option>
        </select>
      </div>
      <div class="result-box" id="hgOut" style="font-size:13px;">—</div>
      <div class="row" style="margin-top:10px;"><button class="btn" id="hgCopy">Copy</button></div>
    `;
    const input = container.querySelector('#hgInput');
    const algo = container.querySelector('#hgAlgo');
    const out = container.querySelector('#hgOut');

    async function run(){
      out.textContent = await hash(algo.value, input.value);
    }
    input.addEventListener('input', run);
    algo.addEventListener('change', run);
    container.querySelector('#hgCopy').addEventListener('click', e => nxCopyToClipboard(out.textContent, e.target));
    run();
  }
  NXTools.register('hash-generator', render);
})();
