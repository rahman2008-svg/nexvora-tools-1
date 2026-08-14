(function(){
  function render(container){
    container.innerHTML = `
      <div class="dropzone" id="irDrop" tabindex="0" role="button" aria-label="Choose or drop an image">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4M12 4l-4 4M12 4l4 4"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>
        <div>Drop image here or <strong>choose a file</strong></div>
        <div class="sub">Resized locally in your browser</div>
        <input type="file" id="irFile" accept="image/*" style="display:none;">
      </div>
      <div id="irBody" style="display:none;">
        <div class="row" style="margin:16px 0;">
          <label style="font-size:13px;"><input type="checkbox" id="irLock" checked> Lock aspect ratio</label>
        </div>
        <div class="grid-2">
          <div class="field"><label for="irWidth">Width (px)</label><input type="number" id="irWidth"></div>
          <div class="field"><label for="irHeight">Height (px)</label><input type="number" id="irHeight"></div>
        </div>
        <div class="field">
          <label for="irScale">Or scale: <span id="irScaleVal">100</span>%</label>
          <input type="range" id="irScale" min="1" max="200" value="100">
        </div>
        <div class="result-row"><span class="k">Original dimensions</span><span class="v" id="irOrigDim">—</span></div>
        <div class="result-row"><span class="k">New dimensions</span><span class="v" id="irNewDim">—</span></div>
        <div class="row" style="margin-top:14px;">
          <button class="btn btn-primary" id="irDownload">Download</button>
          <button class="btn" id="irAnother">Choose another</button>
        </div>
      </div>
      <div id="irError"></div>
    `;
    const drop = container.querySelector('#irDrop');
    const fileInput = container.querySelector('#irFile');
    const body = container.querySelector('#irBody');
    const widthEl = container.querySelector('#irWidth');
    const heightEl = container.querySelector('#irHeight');
    const scaleEl = container.querySelector('#irScale');
    const scaleVal = container.querySelector('#irScaleVal');
    const lockEl = container.querySelector('#irLock');
    const origDim = container.querySelector('#irOrigDim');
    const newDim = container.querySelector('#irNewDim');
    const downloadBtn = container.querySelector('#irDownload');
    const anotherBtn = container.querySelector('#irAnother');
    const errorBox = container.querySelector('#irError');

    let img = null, ratio = 1, originalName = 'image', fileType = 'image/jpeg';

    drop.addEventListener('click', () => fileInput.click());
    drop.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' ') fileInput.click(); });
    ['dragover','dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('drag'); }));
    ['dragleave','drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('drag'); }));
    drop.addEventListener('drop', e => { if(e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
    fileInput.addEventListener('change', () => { if(fileInput.files[0]) handleFile(fileInput.files[0]); });

    function handleFile(file){
      errorBox.innerHTML = '';
      if(!file.type.startsWith('image/')){ errorBox.innerHTML = '<div class="state-msg state-error">Please choose an image file.</div>'; return; }
      originalName = file.name.replace(/\.[^.]+$/,'');
      fileType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      const reader = new FileReader();
      reader.onload = e => {
        img = new Image();
        img.onload = () => {
          ratio = img.naturalWidth / img.naturalHeight;
          widthEl.value = img.naturalWidth; heightEl.value = img.naturalHeight;
          origDim.textContent = `${img.naturalWidth} × ${img.naturalHeight}`;
          body.style.display = '';
          updateNewDim();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    function updateNewDim(){
      newDim.textContent = `${widthEl.value || 0} × ${heightEl.value || 0}`;
    }

    widthEl.addEventListener('input', () => {
      if(lockEl.checked && widthEl.value) heightEl.value = Math.round(widthEl.value / ratio);
      updateNewDim();
    });
    heightEl.addEventListener('input', () => {
      if(lockEl.checked && heightEl.value) widthEl.value = Math.round(heightEl.value * ratio);
      updateNewDim();
    });
    scaleEl.addEventListener('input', () => {
      scaleVal.textContent = scaleEl.value;
      if(img){
        widthEl.value = Math.round(img.naturalWidth * scaleEl.value/100);
        heightEl.value = Math.round(img.naturalHeight * scaleEl.value/100);
        updateNewDim();
      }
    });

    function buildBlob(cb){
      const w = parseInt(widthEl.value), h = parseInt(heightEl.value);
      if(!img || !w || !h) return;
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      canvas.toBlob(cb, fileType, 0.92);
    }

    downloadBtn.addEventListener('click', () => {
      buildBlob(blob => { if(blob) nxDownloadBlob(blob, `${originalName}-resized.${fileType==='image/png'?'png':'jpg'}`); });
    });
    anotherBtn.addEventListener('click', () => { img = null; fileInput.value=''; body.style.display='none'; });
  }
  NXTools.register('image-resizer', render);
})();
