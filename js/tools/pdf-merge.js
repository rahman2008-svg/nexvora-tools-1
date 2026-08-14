(function(){
  function render(container){
    container.innerHTML = `
      <div class="dropzone" id="pmDrop" tabindex="0" role="button" aria-label="Choose PDF files">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4M12 4l-4 4M12 4l4 4"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>
        <div>Drop PDFs here or <strong>choose files</strong></div>
        <div class="sub">Two or more PDFs, merged locally</div>
        <input type="file" id="pmFile" accept="application/pdf" multiple style="display:none;">
      </div>
      <ul id="pmList" class="stack" style="margin-top:16px;"></ul>
      <div class="row" style="margin-top:14px;">
        <button class="btn btn-primary" id="pmMerge" disabled>Merge PDFs</button>
        <button class="btn" id="pmClear">Clear</button>
      </div>
      <div id="pmStatus" style="margin-top:12px;"></div>
    `;
    const drop = container.querySelector('#pmDrop');
    const fileInput = container.querySelector('#pmFile');
    const list = container.querySelector('#pmList');
    const mergeBtn = container.querySelector('#pmMerge');
    const clearBtn = container.querySelector('#pmClear');
    const status = container.querySelector('#pmStatus');
    let files = [];

    drop.addEventListener('click', () => fileInput.click());
    drop.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' ') fileInput.click(); });
    ['dragover','dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('drag'); }));
    ['dragleave','drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('drag'); }));
    drop.addEventListener('drop', e => { addFiles([...e.dataTransfer.files].filter(f => f.type === 'application/pdf')); });
    fileInput.addEventListener('change', () => addFiles([...fileInput.files]));

    function addFiles(newFiles){
      files = files.concat(newFiles);
      renderList();
    }
    function renderList(){
      list.innerHTML = files.map((f,i) => `
        <li class="result-row" draggable="true" data-i="${i}">
          <span class="k">☰ ${i+1}. ${f.name}</span>
          <span class="row">
            <span class="v">${nxFormatBytes(f.size)}</span>
            <button class="btn btn-icon btn-ghost" data-remove="${i}" aria-label="Remove">✕</button>
          </span>
        </li>`).join('');
      mergeBtn.disabled = files.length < 2;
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

    mergeBtn.addEventListener('click', async () => {
      if(typeof PDFLib === 'undefined'){
        status.innerHTML = '<div class="state-msg state-error">The PDF library could not load — check your connection and reload.</div>';
        return;
      }
      status.innerHTML = '<div class="state-msg state-info">Merging…</div>';
      mergeBtn.disabled = true;
      try{
        const outDoc = await PDFLib.PDFDocument.create();
        for(const file of files){
          const bytes = await file.arrayBuffer();
          const src = await PDFLib.PDFDocument.load(bytes);
          const pages = await outDoc.copyPages(src, src.getPageIndices());
          pages.forEach(p => outDoc.addPage(p));
        }
        const outBytes = await outDoc.save();
        nxDownloadBlob(new Blob([outBytes], {type:'application/pdf'}), 'merged.pdf');
        status.innerHTML = '<div class="state-msg state-success">✓ PDFs merged successfully.</div>';
      }catch(err){
        console.error(err);
        status.innerHTML = '<div class="state-msg state-error">Could not merge these files — make sure every file is a valid PDF.</div>';
      }
      mergeBtn.disabled = files.length < 2;
    });
  }
  NXTools.register('pdf-merge', render);
})();
