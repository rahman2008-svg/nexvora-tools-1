(function(){
  function genUUID(){
    if(crypto.randomUUID) return crypto.randomUUID();
    // Fallback using crypto.getRandomValues
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map(b => b.toString(16).padStart(2,'0'));
    return `${hex.slice(0,4).join('')}-${hex.slice(4,6).join('')}-${hex.slice(6,8).join('')}-${hex.slice(8,10).join('')}-${hex.slice(10,16).join('')}`;
  }
  function render(container){
    container.innerHTML = `
      <div class="row">
        <div class="field" style="max-width:160px;"><label for="uuCount">How many</label><input type="number" id="uuCount" value="5" min="1" max="100"></div>
        <button class="btn btn-primary" id="uuGenerate" style="margin-top:22px;">Generate</button>
      </div>
      <textarea id="uuOut" rows="8" readonly></textarea>
      <div class="row" style="margin-top:10px;"><button class="btn" id="uuCopyAll">Copy all</button></div>
    `;
    const count = container.querySelector('#uuCount');
    const out = container.querySelector('#uuOut');
    function generate(){
      const n = Math.min(100, Math.max(1, parseInt(count.value)||1));
      out.value = Array.from({length:n}, genUUID).join('\n');
    }
    container.querySelector('#uuGenerate').addEventListener('click', generate);
    container.querySelector('#uuCopyAll').addEventListener('click', e => nxCopyToClipboard(out.value, e.target));
    generate();
  }
  NXTools.register('uuid-generator', render);
})();
