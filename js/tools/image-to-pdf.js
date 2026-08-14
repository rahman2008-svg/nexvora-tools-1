(function(){
  function render(container){
    container.innerHTML = `
      <div class="dropzone" id="ipDrop" tabindex="0" role="button" aria-label="Choose image files">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4M12 4l-4 4M12 4l4 4"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>
        <div>Drop images here or <strong>choose files</strong></div>
        <div class="sub">One image per page, built locally</div>
        <input type="file" id="ipFile" accept="image/jpeg,image/png,image/webp" multiple style="display:none;">
      </div>
      <ul id="ipList" class="stack" style="margin-top:16px;"></ul>
      <div class="row" style="margin-top:14px;">
        <button class="btn btn-primary" id="ipBuild" disabled>Build PDF</button>
        <button class="btn" id="ipClear">Clear</button>
      </div>
      <div id="ipStatus" style="margin-top:12px;"></div>
    `;
    const drop = container.querySelector('#ipDrop');
    const fileInput = container.querySelector('#ipFile');
    const list = container.querySelector('#ipList');
    const buildBtn = container.querySelector('#ipBuild');
    const clearBtn = container.querySelector('#ipClear');
    const status = container.querySelector('#ipStatus');
    let files = [];

    drop.addEventListener('click', () => fileInput.click());
    drop.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' ') fileInput.click(); });
    ['dragover','dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('drag'); }));
    ['dragleave','drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('drag'); }));
    drop.addEventListener('drop', e => { addFiles([...e.dataTransfer.files].filter(f => f.type.startsWith('image/'))); });
    fileInput.addEventListener('change', () => addFiles([...fileInput.files]));

    function addFiles(newFiles){ files = files.concat(newFiles); renderList(); }
    function renderList(){
      list.innerHTML = files.map((f,i) => `
        <li class="result-row" draggable="true" data-i="${i}">
          <span class="k">☰ ${i+1}. ${f.name}</span>
          <span class="row"><span class="v">${nxFormatBytes(f.size)}</span><button class="btn btn-icon btn-ghost" data-remove="${i}" aria-label="Remove">✕</button></span>
        </li>`).join('');
      buildBtn.disabled = files.length < 1;
      wireDrag();
    }
    function wireDrag(){
      let dragIndex = null;
      list.querySelectorAll('li').forEach(li => {
        li.addEventListener('dragstart', () => { dragIndex = +li.getAttribute('data-i'); });
        li.addEventListener('dragover', e => e.preventDefault());
        li.addEventListener('drop', () => {
          const targetIndex = +li.getAttribute('data-i');
          if(dragIndex === null || dragIndex === targetIndex) return;
          const [moved] = files.splice(dragIndex, 1);
          files.splice(targetIndex, 0, moved);
          renderList();
        });
      });
    }
    list.addEventListener('click', e => {
      const btn = e.target.closest('[data-remove]');
      if(!btn) return;
      files.splice(+btn.getAttribute('data-remove'), 1);
      renderList();
    });
    clearBtn.addEventListener('click', () => { files = []; fileInput.value=''; status.innerHTML=''; renderList(); });

    buildBtn.addEventListener('click', async () => {
      if(typeof PDFLib === 'undefined'){
        status.innerHTML = '<div class="state-msg state-error">The PDF library could not load — check your connection and reload.</div>';
        return;
      }
      status.innerHTML = '<div class="state-msg state-info">Building PDF…</div>';
      buildBtn.disabled = true;
      try{
        const doc = await PDFLib.PDFDocument.create();
        for(const file of files){
          const bytes = await file.arrayBuffer();
          const isPng = file.type === 'image/png';
          const img = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(await toJpegBytes(file));
          const page = doc.addPage([img.width, img.height]);
          page.drawImage(img, { x:0, y:0, width:img.width, height:img.height });
        }
        const outBytes = await doc.save();
        nxDownloadBlob(new Blob([outBytes], {type:'application/pdf'}), 'images.pdf');
        status.innerHTML = '<div class="state-msg state-success">✓ PDF built successfully.</div>';
      }catch(err){
        console.error(err);
        status.innerHTML = '<div class="state-msg state-error">Something went wrong building the PDF. WebP images are converted first — try JPG/PNG if this persists.</div>';
      }
      buildBtn.disabled = files.length < 1;
    });

    // pdf-lib only embeds JPG/PNG directly; convert anything else (e.g. WebP) via canvas.
    function toJpegBytes(file){
      return new Promise((resolve, reject) => {
        if(file.type === 'image/jpeg') return file.arrayBuffer().then(resolve, reject);
        const img = new Image();
        const reader = new FileReader();
        reader.onload = e => {
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
            canvas.getContext('2d').drawImage(img,0,0);
            canvas.toBlob(blob => blob.arrayBuffer().then(resolve, reject), 'image/jpeg', 0.92);
          };
          img.onerror = reject;
          img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }
  }
  NXTools.register('image-to-pdf', render);
})();
