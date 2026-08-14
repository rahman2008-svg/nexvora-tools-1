(function(){
  function render(container){
    container.innerHTML = `
      <div class="field"><label for="qrText">Link or text</label><input type="text" id="qrText" value="https://nexvoratools.com"></div>
      <div id="qrCanvasWrap" style="background:#fff;padding:16px;border-radius:12px;display:inline-block;"></div>
      <div class="row" style="margin-top:14px;"><button class="btn btn-primary" id="qrDownload">Download PNG</button></div>
      <div id="qrStatus"></div>
    `;
    const textInput = container.querySelector('#qrText');
    const wrap = container.querySelector('#qrCanvasWrap');
    const status = container.querySelector('#qrStatus');
    let qr = null;

    function run(){
      status.innerHTML = '';
      wrap.innerHTML = '';
      if(typeof QRCode === 'undefined'){
        status.innerHTML = '<div class="state-msg state-error">The QR library could not load — check your connection and reload.</div>';
        return;
      }
      const value = textInput.value.trim() || ' ';
      qr = new QRCode(wrap, { text: value, width: 220, height: 220, correctLevel: QRCode.CorrectLevel.M });
    }
    textInput.addEventListener('input', run);
    container.querySelector('#qrDownload').addEventListener('click', () => {
      const img = wrap.querySelector('img');
      const canvas = wrap.querySelector('canvas');
      if(canvas){
        canvas.toBlob(blob => nxDownloadBlob(blob, 'qr-code.png'));
      } else if(img){
        fetch(img.src).then(r => r.blob()).then(blob => nxDownloadBlob(blob, 'qr-code.png'));
      }
    });
    run();
  }
  NXTools.register('qr-generator', render);
})();
