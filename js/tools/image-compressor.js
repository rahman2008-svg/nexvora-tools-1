(function(){
  function render(container){
    container.innerHTML = `
      <div class="dropzone" id="icDrop" tabindex="0" role="button" aria-label="Choose or drop an image">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4M12 4l-4 4M12 4l4 4"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>
        <div>Drop image here or <strong>choose a file</strong></div>
        <div class="sub">JPG, PNG or WebP · processed locally</div>
        <input type="file" id="icFile" accept="image/jpeg,image/png,image/webp" style="display:none;">
      </div>
      <div id="icBody" style="display:none;">
        <div class="field" style="margin-top:20px;">
          <label for="icQuality">Quality: <span id="icQualityVal">75</span>%</label>
          <input type="range" id="icQuality" min="10" max="95" value="75">
        </div>
        <div class="field">
          <label for="icFormat">Output format</label>
          <select id="icFormat"><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select>
        </div>
        <div class="result-row"><span class="k">Original size</span><span class="v" id="icOrigSize">—</span></div>
        <div class="result-row"><span class="k">Compressed size</span><span class="v" id="icNewSize">—</span></div>
        <div class="result-row"><span class="k">Reduction</span><span class="v" id="icReduction">—</span></div>
        <div class="row" style="margin-top:14px;">
          <button class="btn btn-primary" id="icDownload">Download</button>
          <button class="btn" id="icAnother">Compress another</button>
        </div>
      </div>
      <div id="icError"></div>
    `;
    const drop = container.querySelector('#icDrop');
    const fileInput = container.querySelector('#icFile');
    const body = container.querySelector('#icBody');
    const quality = container.querySelector('#icQuality');
    const qualityVal = container.querySelector('#icQualityVal');
    const format = container.querySelector('#icFormat');
    const origSize = container.querySelector('#icOrigSize');
    const newSize = container.querySelector('#icNewSize');
    const reduction = container.querySelector('#icReduction');
    const downloadBtn = container.querySelector('#icDownload');
    const anotherBtn = container.querySelector('#icAnother');
    const errorBox = container.querySelector('#icError');

    let img = null, originalBytes = 0, compressedBlob = null, originalName = 'image';

    drop.addEventListener('click', () => fileInput.click());
    drop.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' ') fileInput.click(); });
    ['dragover','dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('drag'); }));
    ['dragleave','drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('drag'); }));
    drop.addEventListener('drop', e => { if(e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
    fileInput.addEventListener('change', () => { if(fileInput.files[0]) handleFile(fileInput.files[0]); });

    function handleFile(file){
      errorBox.innerHTML = '';
      if(!file.type.startsWith('image/')){
        errorBox.innerHTML = '<div class="state-msg state-error">Please choose an image file.</div>'; return;
      }
      originalName = file.name.replace(/\.[^.]+$/,'');
      originalBytes = file.size;
      const reader = new FileReader();
      reader.onload = e => {
        img = new Image();
        img.onload = () => { body.style.display=''; compress(); };
        img.onerror = () => { errorBox.innerHTML = '<div class="state-msg state-error">Could not read that image.</div>'; };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    function compress(){
      if(!img) return;
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      canvas.toBlob(blob => {
        compressedBlob = blob;
        origSize.textContent = nxFormatBytes(originalBytes);
        newSize.textContent = nxFormatBytes(blob.size);
        const pct = originalBytes ? Math.max(0, (1 - blob.size/originalBytes) * 100) : 0;
        reduction.textContent = pct.toFixed(0) + '% smaller';
      }, format.value, quality.value/100);
    }

    quality.addEventListener('input', () => { qualityVal.textContent = quality.value; compress(); });
    format.addEventListener('change', compress);
    downloadBtn.addEventListener('click', () => {
      if(compressedBlob) nxDownloadBlob(compressedBlob, `${originalName}-compressed.${format.value==='image/webp'?'webp':'jpg'}`);
    });
    anotherBtn.addEventListener('click', () => {
      img = null; compressedBlob = null; fileInput.value = '';
      body.style.display = 'none';
    });
  }
  NXTools.register('image-compressor', render);
})();
