(function(){
  function render(container){
    container.innerHTML = `
      <div class="dropzone" id="psDrop" tabindex="0" role="button" aria-label="Choose a PDF file">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4M12 4l-4 4M12 4l4 4"/><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>
        <div>Drop a PDF here or <strong>choose a file</strong></div>
        <div class="sub">Extract a page range, processed locally</div>
        <input type="file" id="psFile" accept="application/pdf" style="display:none;">
      </div>
      <div id="psBody" style="display:none;">
        <div class="result-row"><span class="k">Total pages</span><span class="v" id="psTotal">—</span></div>
        <div class="field" style="margin-top:12px;">
          <label for="psRange">Page range (e.g. 2-5)</label>
          <input type="text" id="psRange" placeholder="1-3">
        </div>
        <div class="row">
          <button class="btn btn-primary" id="psExtract">Extract & download</button>
          <button class="btn" id="psAnother">Choose another</button>
        </div>
      </div>
      <div id="psStatus" style="margin-top:12px;"></div>
    `;
    const drop = container.querySelector('#psDrop');
    const fileInput = container.querySelector('#psFile');
    const body = container.querySelector('#psBody');
    const totalEl = container.querySelector('#psTotal');
    const rangeEl = container.querySelector('#psRange');
    const status = container.querySelector('#psStatus');
    let srcBytes = null, pageCount = 0, originalName = 'document';

    drop.addEventListener('click', () => fileInput.click());
    drop.addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' ') fileInput.click(); });
    ['dragover','dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('drag'); }));
    ['dragleave','drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('drag'); }));
    drop.addEventListener('drop', e => { if(e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); });
    fileInput.addEventListener('change', () => { if(fileInput.files[0]) handleFile(fileInput.files[0]); });

    async function handleFile(file){
      status.innerHTML = '';
      if(file.type !== 'application/pdf'){ status.innerHTML = '<div class="state-msg state-error">Please choose a PDF file.</div>'; return; }
      if(typeof PDFLib === 'undefined'){ status.innerHTML = '<div class="state-msg state-error">The PDF library could not load — check your connection and reload.</div>'; return; }
      originalName = file.name.replace(/\.pdf$/i,'');
      srcBytes = await file.arrayBuffer();
      try{
        const doc = await PDFLib.PDFDocument.load(srcBytes);
        pageCount = doc.getPageCount();
        totalEl.textContent = pageCount;
        rangeEl.value = `1-${pageCount}`;
        body.style.display = '';
      }catch(err){
        status.innerHTML = '<div class="state-msg state-error">Could not read this PDF — it may be corrupted or encrypted.</div>';
      }
    }

    function parseRange(str){
      const m = /^\s*(\d+)\s*-\s*(\d+)\s*$/.exec(str) || /^\s*(\d+)\s*$/.exec(str);
      if(!m) return null;
      const start = parseInt(m[1]), end = m[2] ? parseInt(m[2]) : start;
      if(start < 1 || end > pageCount || start > end) return null;
      return { start, end };
    }

    container.querySelector('#psExtract').addEventListener('click', async () => {
      const range = parseRange(rangeEl.value);
      if(!range){ status.innerHTML = `<div class="state-msg state-error">Enter a valid range between 1 and ${pageCount}.</div>`; return; }
      status.innerHTML = '<div class="state-msg state-info">Extracting…</div>';
      try{
        const src = await PDFLib.PDFDocument.load(srcBytes);
        const outDoc = await PDFLib.PDFDocument.create();
        const indices = [];
        for(let i = range.start; i <= range.end; i++) indices.push(i-1);
        const pages = await outDoc.copyPages(src, indices);
        pages.forEach(p => outDoc.addPage(p));
        const outBytes = await outDoc.save();
        nxDownloadBlob(new Blob([outBytes], {type:'application/pdf'}), `${originalName}-p${range.start}-${range.end}.pdf`);
        status.innerHTML = '<div class="state-msg state-success">✓ Pages extracted successfully.</div>';
      }catch(err){
        console.error(err);
        status.innerHTML = '<div class="state-msg state-error">Something went wrong extracting those pages.</div>';
      }
    });
    container.querySelector('#psAnother').addEventListener('click', () => {
      srcBytes = null; fileInput.value=''; body.style.display='none'; status.innerHTML='';
    });
  }
  NXTools.register('pdf-split', render);
})();
