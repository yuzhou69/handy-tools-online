/* Unit Converter — pure logic + DOM wiring.
   Logic functions are exported for Node-based tests when available. */
(function () {
  'use strict';

  // Conversion factors to the base unit of each category.
  var FACTORS = {
    length: { m: 1, km: 1000, mi: 1609.344, ft: 0.3048, in: 0.0254, cm: 0.01 },
    weight: { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.028349523125 }
  };

  var LABELS = {
    length: { m: 'Meters (m)', km: 'Kilometers (km)', mi: 'Miles (mi)', ft: 'Feet (ft)', in: 'Inches (in)', cm: 'Centimeters (cm)' },
    weight: { kg: 'Kilograms (kg)', g: 'Grams (g)', lb: 'Pounds (lb)', oz: 'Ounces (oz)' },
    temperature: { c: 'Celsius (°C)', f: 'Fahrenheit (°F)', k: 'Kelvin (K)' }
  };

  var UNITS = {
    length: ['m', 'km', 'mi', 'ft', 'in', 'cm'],
    weight: ['kg', 'g', 'lb', 'oz'],
    temperature: ['c', 'f', 'k']
  };

  // Temperature via Celsius as the pivot.
  function toCelsius(value, from) {
    if (from === 'c') return value;
    if (from === 'f') return (value - 32) * 5 / 9;
    if (from === 'k') return value - 273.15;
    return NaN;
  }
  function fromCelsius(value, to) {
    if (to === 'c') return value;
    if (to === 'f') return value * 9 / 5 + 32;
    if (to === 'k') return value + 273.15;
    return NaN;
  }

  // Generic conversion within one category. Returns NaN for unknown units.
  function convert(value, from, to, category) {
    if (typeof value !== 'number' || !isFinite(value)) return NaN;
    if (category === 'temperature') return fromCelsius(toCelsius(value, from), to);
    var factors = FACTORS[category];
    if (!factors || factors[from] === undefined || factors[to] === undefined) return NaN;
    return value * factors[from] / factors[to];
  }

  function fmt(x, digits) {
    if (!isFinite(x)) return '—';
    var d = (digits === undefined) ? 6 : digits;
    var v = Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
    return v.toLocaleString('en-US', { maximumFractionDigits: d });
  }

  var api = { convert: convert, toCelsius: toCelsius, fromCelsius: fromCelsius, UNITS: UNITS, LABELS: LABELS, fmt: fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document === 'undefined') return;

  var catSel = document.getElementById('conv-category');
  var fromSel = document.getElementById('conv-from');
  var toSel = document.getElementById('conv-to');
  var valInput = document.getElementById('conv-value');
  var resBox = document.getElementById('res-conv');

  function fillUnits() {
    var cat = catSel.value;
    var units = UNITS[cat];
    fromSel.innerHTML = '';
    toSel.innerHTML = '';
    units.forEach(function (u) {
      var o1 = document.createElement('option');
      o1.value = u; o1.textContent = LABELS[cat][u];
      fromSel.appendChild(o1);
      var o2 = document.createElement('option');
      o2.value = u; o2.textContent = LABELS[cat][u];
      toSel.appendChild(o2);
    });
    // Sensible defaults per category.
    if (cat === 'length') { fromSel.value = 'km'; toSel.value = 'mi'; }
    if (cat === 'weight') { fromSel.value = 'kg'; toSel.value = 'lb'; }
    if (cat === 'temperature') { fromSel.value = 'c'; toSel.value = 'f'; }
    update();
  }

  function update() {
    var v = parseFloat(valInput.value);
    if (isNaN(v)) {
      resBox.classList.remove('show');
      return;
    }
    var cat = catSel.value;
    var out = convert(v, fromSel.value, toSel.value, cat);
    resBox.innerHTML = fmt(v) + ' ' + LABELS[cat][fromSel.value] + ' = <strong>' +
      fmt(out) + ' ' + LABELS[cat][toSel.value] + '</strong>';
    resBox.classList.add('show');
  }

  catSel.addEventListener('change', fillUnits);
  fromSel.addEventListener('change', update);
  toSel.addEventListener('change', update);
  valInput.addEventListener('input', update);
  fillUnits();
})();
