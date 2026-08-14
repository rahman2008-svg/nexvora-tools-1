(function(){
  function render(container){
    container.innerHTML = `
      <div class="field"><label for="wcInput">Text</label><textarea id="wcInput" rows="10" placeholder="Paste or type your text here..."></textarea></div>
      <div class="grid-2">
        <div class="result-row"><span class="k">Words</span><span class="v" id="wcWords">0</span></div>
        <div class="result-row"><span class="k">Characters</span><span class="v" id="wcChars">0</span></div>
        <div class="result-row"><span class="k">Characters (no spaces)</span><span class="v" id="wcCharsNs">0</span></div>
        <div class="result-row"><span class="k">Sentences</span><span class="v" id="wcSentences">0</span></div>
        <div class="result-row"><span class="k">Paragraphs</span><span class="v" id="wcParas">0</span></div>
        <div class="result-row"><span class="k">Reading time</span><span class="v" id="wcReadTime">0 min</span></div>
      </div>
    `;
    const input = container.querySelector('#wcInput');
    const words = container.querySelector('#wcWords');
    const chars = container.querySelector('#wcChars');
    const charsNs = container.querySelector('#wcCharsNs');
    const sentences = container.querySelector('#wcSentences');
    const paras = container.querySelector('#wcParas');
    const readTime = container.querySelector('#wcReadTime');

    function run(){
      const text = input.value;
      const wordList = text.trim() ? text.trim().split(/\s+/) : [];
      const sentenceCount = (text.match(/[^.!?]+[.!?]+/g) || (text.trim() ? [1] : [])).length;
      const paraCount = text.split(/\n+/).filter(p => p.trim()).length;
      words.textContent = wordList.length.toLocaleString();
      chars.textContent = text.length.toLocaleString();
      charsNs.textContent = text.replace(/\s/g,'').length.toLocaleString();
      sentences.textContent = sentenceCount.toLocaleString();
      paras.textContent = paraCount.toLocaleString();
      const minutes = wordList.length / 200;
      readTime.textContent = minutes < 1 ? Math.max(1, Math.round(minutes*60)) + ' sec' : minutes.toFixed(1) + ' min';
    }
    input.addEventListener('input', run);
    run();
  }
  NXTools.register('word-counter', render);
})();
