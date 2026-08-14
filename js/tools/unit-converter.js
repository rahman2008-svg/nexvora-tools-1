(function(){
  const CATS = {
    length: { label:'Length', base:'m', units:{
      m:1, km:1000, cm:0.01, mm:0.001, mi:1609.344, yd:0.9144, ft:0.3048, in:0.0254, nmi:1852
    }},
    weight: { label:'Weight', base:'kg', units:{
      kg:1, g:0.001, mg:0.000001, lb:0.45359237, oz:0.028349523125, t:1000, st:6.35029318
    }},
    temperature: { label:'Temperature', special:true },
    area: { label:'Area', base:'m2', units:{
      m2:1, km2:1e6, cm2:0.0001, ha:10000, mi2:2589988.110336, acre:4046.8564224, ft2:0.09290304
    }},
    volume: { label:'Volume', base:'l', units:{
      l:1, ml:0.001, m3:1000, gal:3.785411784, qt:0.946352946, pt:0.473176473, cup:0.2365882365, floz:0.0295735296
    }},
    speed: { label:'Speed', base:'mps', units:{
      mps:1, kmh:0.277778, mph:0.44704, knot:0.514444, fps:0.3048
    }},
    data: { label:'Data', base:'B', units:{
      B:1, KB:1024, MB:1024**2, GB:1024**3, TB:1024**4, bit:0.125
    }},
  };
  const UNIT_LABEL = {
    m:'Meters', km:'Kilometers', cm:'Centimeters', mm:'Millimeters', mi:'Miles', yd:'Yards', ft:'Feet', in:'Inches', nmi:'Nautical miles',
    kg:'Kilograms', g:'Grams', mg:'Milligrams', lb:'Pounds', oz:'Ounces', t:'Tonnes', st:'Stone',
    m2:'Sq. meters', km2:'Sq. kilometers', cm2:'Sq. centimeters', ha:'Hectares', mi2:'Sq. miles', acre:'Acres', ft2:'Sq. feet',
    l:'Liters', ml:'Milliliters', m3:'Cubic meters', gal:'Gallons (US)', qt:'Quarts', pt:'Pints', cup:'Cups', floz:'Fl. ounces',
    mps:'Meters/sec', kmh:'Km/h', mph:'Miles/h', knot:'Knots', fps:'Feet/sec',
    B:'Bytes', KB:'Kilobytes', MB:'Megabytes', GB:'Gigabytes', TB:'Terabytes', bit:'Bits',
    c:'Celsius', f:'Fahrenheit', k:'Kelvin',
  };

  function tempToC(v,u){ return u==='c'?v : u==='f'?(v-32)*5/9 : v-273.15; }
  function cToTemp(c,u){ return u==='c'?c : u==='f'?c*9/5+32 : c+273.15; }

  function render(container){
    container.innerHTML = `
      <div class="field">
        <label for="ucCat">Category</label>
        <select id="ucCat">${Object.keys(CATS).map(k => `<option value="${k}">${CATS[k].label}</option>`).join('')}</select>
      </div>
      <div class="grid-2">
        <div class="field">
          <label for="ucFromVal">From</label>
          <div class="row">
            <input type="number" id="ucFromVal" value="1" style="flex:1;">
            <select id="ucFromUnit" style="flex:1;"></select>
          </div>
        </div>
        <div class="field">
          <label for="ucToVal">To</label>
          <div class="row">
            <input type="number" id="ucToVal" readonly style="flex:1;">
            <select id="ucToUnit" style="flex:1;"></select>
          </div>
        </div>
      </div>
      <button class="btn btn-sm" id="ucSwap">⇄ Swap</button>
    `;
    const catSel = container.querySelector('#ucCat');
    const fromVal = container.querySelector('#ucFromVal');
    const toVal = container.querySelector('#ucToVal');
    const fromUnit = container.querySelector('#ucFromUnit');
    const toUnit = container.querySelector('#ucToUnit');

    function populateUnits(){
      const cat = CATS[catSel.value];
      const keys = cat.special ? ['c','f','k'] : Object.keys(cat.units);
      fromUnit.innerHTML = keys.map(k => `<option value="${k}">${UNIT_LABEL[k]||k}</option>`).join('');
      toUnit.innerHTML = fromUnit.innerHTML;
      toUnit.selectedIndex = keys.length > 1 ? 1 : 0;
    }
    function convert(){
      const cat = CATS[catSel.value];
      const v = parseFloat(fromVal.value);
      if(!isFinite(v)){ toVal.value = ''; return; }
      let result;
      if(cat.special){
        result = cToTemp(tempToC(v, fromUnit.value), toUnit.value);
      } else {
        const meters = v * cat.units[fromUnit.value];
        result = meters / cat.units[toUnit.value];
      }
      toVal.value = parseFloat(result.toFixed(8)).toString();
    }
    catSel.addEventListener('change', () => { populateUnits(); convert(); });
    [fromVal, fromUnit, toUnit].forEach(el => el.addEventListener('input', convert));
    container.querySelector('#ucSwap').addEventListener('click', () => {
      const fi = fromUnit.selectedIndex, ti = toUnit.selectedIndex;
      fromUnit.selectedIndex = ti; toUnit.selectedIndex = fi;
      convert();
    });

    populateUnits();
    convert();
  }
  NXTools.register('unit-converter', render);
})();
