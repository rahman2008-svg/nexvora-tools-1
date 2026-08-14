(function(){
  function hexToRgb(hex){
    hex = hex.replace('#','');
    if(hex.length === 3) hex = hex.split('').map(c=>c+c).join('');
    const num = parseInt(hex,16);
    return { r:(num>>16)&255, g:(num>>8)&255, b:num&255 };
  }
  function rgbToHex(r,g,b){ return '#' + [r,g,b].map(v => Math.round(v).toString(16).padStart(2,'0')).join(''); }
  function rgbToHsl(r,g,b){
    r/=255; g/=255; b/=255;
    const max=Math.max(r,g,b), min=Math.min(r,g,b);
    let h,s,l=(max+min)/2;
    if(max===min){ h=s=0; }
    else{
      const d=max-min;
      s = l>0.5 ? d/(2-max-min) : d/(max+min);
      switch(max){
        case r: h=(g-b)/d+(g<b?6:0); break;
        case g: h=(b-r)/d+2; break;
        default: h=(r-g)/d+4;
      }
      h/=6;
    }
    return { h:Math.round(h*360), s:Math.round(s*100), l:Math.round(l*100) };
  }
  function hslToRgb(h,s,l){
    h/=360; s/=100; l/=100;
    if(s===0){ const v=l*255; return {r:v,g:v,b:v}; }
    const q = l<0.5 ? l*(1+s) : l+s-l*s;
    const p = 2*l-q;
    function hue2rgb(t){
      if(t<0) t+=1; if(t>1) t-=1;
      if(t<1/6) return p+(q-p)*6*t;
      if(t<1/2) return q;
      if(t<2/3) return p+(q-p)*(2/3-t)*6;
      return p;
    }
    return { r:hue2rgb(h+1/3)*255, g:hue2rgb(h)*255, b:hue2rgb(h-1/3)*255 };
  }

  function render(container){
    container.innerHTML = `
      <div class="row" style="align-items:center;">
        <input type="color" id="cpPicker" value="#0e9f8e" style="width:64px;height:44px;border:none;background:none;cursor:pointer;">
        <div id="cpSwatch" style="width:44px;height:44px;border-radius:10px;border:1px solid var(--border);background:#0e9f8e;"></div>
      </div>
      <div class="grid-2" style="margin-top:16px;">
        <div class="field"><label for="cpHex">HEX</label><input type="text" id="cpHex" value="#0e9f8e"></div>
        <div class="field"><label for="cpRgb">RGB</label><input type="text" id="cpRgb" value="rgb(14, 159, 142)"></div>
      </div>
      <div class="field"><label for="cpHsl">HSL</label><input type="text" id="cpHsl" value="hsl(174, 84%, 34%)"></div>
    `;
    const picker = container.querySelector('#cpPicker');
    const swatch = container.querySelector('#cpSwatch');
    const hexEl = container.querySelector('#cpHex');
    const rgbEl = container.querySelector('#cpRgb');
    const hslEl = container.querySelector('#cpHsl');

    function updateFromRgb(r,g,b){
      const hex = rgbToHex(r,g,b);
      const hsl = rgbToHsl(r,g,b);
      hexEl.value = hex;
      rgbEl.value = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
      hslEl.value = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
      swatch.style.background = hex;
      picker.value = hex;
    }

    picker.addEventListener('input', () => { const {r,g,b} = hexToRgb(picker.value); updateFromRgb(r,g,b); });
    hexEl.addEventListener('input', () => {
      if(/^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(hexEl.value.trim())){
        const {r,g,b} = hexToRgb(hexEl.value.trim());
        updateFromRgb(r,g,b);
      }
    });
    rgbEl.addEventListener('input', () => {
      const m = /rgba?\(?\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(rgbEl.value);
      if(m) updateFromRgb(+m[1], +m[2], +m[3]);
    });
    hslEl.addEventListener('input', () => {
      const m = /hsla?\(?\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%/i.exec(hslEl.value);
      if(m){ const {r,g,b} = hslToRgb(+m[1], +m[2], +m[3]); updateFromRgb(r,g,b); }
    });

    const {r,g,b} = hexToRgb('#0e9f8e');
    updateFromRgb(r,g,b);
  }
  NXTools.register('color-picker-converter', render);
})();
