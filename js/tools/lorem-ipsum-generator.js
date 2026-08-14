(function(){
  const WORDS = ("lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum").split(' ');

  function randWord(){ return WORDS[Math.floor(Math.random()*WORDS.length)]; }
  function sentence(){
    const len = 6 + Math.floor(Math.random()*10);
    const words = Array.from({length:len}, randWord);
    words[0] = words[0][0].toUpperCase() + words[0].slice(1);
    return words.join(' ') + '.';
  }
  function paragraph(){
    const len = 3 + Math.floor(Math.random()*4);
    return Array.from({length:len}, sentence).join(' ');
  }

  function render(container){
    container.innerHTML = `
      <div class="grid-2">
        <div class="field"><label for="liType">Generate</label>
          <select id="liType"><option value="paragraphs">Paragraphs</option><option value="sentences">Sentences</option><option value="words">Words</option></select>
        </div>
        <div class="field"><label for="liCount">How many</label><input type="number" id="liCount" value="3" min="1" max="50"></div>
      </div>
      <div class="row"><button class="btn btn-primary" id="liGenerate">Generate</button><button class="btn" id="liCopy">Copy</button></div>
      <textarea id="liOut" rows="10" readonly style="margin-top:14px;"></textarea>
    `;
    const type = container.querySelector('#liType');
    const count = container.querySelector('#liCount');
    const out = container.querySelector('#liOut');

    function run(){
      const n = Math.min(50, Math.max(1, parseInt(count.value)||1));
      if(type.value === 'words') out.value = Array.from({length:n}, randWord).join(' ');
      else if(type.value === 'sentences') out.value = Array.from({length:n}, sentence).join(' ');
      else out.value = Array.from({length:n}, paragraph).join('\n\n');
    }
    container.querySelector('#liGenerate').addEventListener('click', run);
    container.querySelector('#liCopy').addEventListener('click', e => nxCopyToClipboard(out.value, e.target));
    run();
  }
  NXTools.register('lorem-ipsum-generator', render);
})();
