/* BMI Calculator — pure logic + DOM wiring.
   Logic functions are exported for Node-based tests when available. */
(function () {
  'use strict';

  // BMI from metric inputs: weight in kg, height in cm.
  function bmiMetric(weightKg, heightCm) {
    if (weightKg <= 0 || heightCm <= 0) return NaN;
    var h = heightCm / 100;
    return weightKg / (h * h);
  }

  // BMI from imperial inputs: weight in lb, height in inches.
  // The 703 factor converts lb/in^2 to kg/m^2.
  function bmiImperial(weightLb, heightIn) {
    if (weightLb <= 0 || heightIn <= 0) return NaN;
    return (703 * weightLb) / (heightIn * heightIn);
  }

  // WHO category boundaries: 18.5 / 25 / 30.
  function classify(bmi) {
    if (!isFinite(bmi) || bmi <= 0) return 'Invalid';
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Healthy weight';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  }

  // Healthy weight range (kg) for a given height in cm (BMI 18.5–24.9).
  function healthyRangeKg(heightCm) {
    if (heightCm <= 0) return [NaN, NaN];
    var h = heightCm / 100;
    return [18.5 * h * h, 24.9 * h * h];
  }

  // Same range in lb, for imperial users.
  function healthyRangeLb(heightIn) {
    if (heightIn <= 0) return [NaN, NaN];
    var low = (18.5 * heightIn * heightIn) / 703;
    var high = (24.9 * heightIn * heightIn) / 703;
    return [low, high];
  }

  function fmt(x, digits) {
    if (!isFinite(x)) return '—';
    var d = (digits === undefined) ? 1 : digits;
    var v = Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
    return v.toLocaleString('en-US', { maximumFractionDigits: d });
  }

  var api = {
    bmiMetric: bmiMetric, bmiImperial: bmiImperial, classify: classify,
    healthyRangeKg: healthyRangeKg, healthyRangeLb: healthyRangeLb, fmt: fmt
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document === 'undefined') return;

  var unitSel = document.getElementById('unit-system');
  var metricBox = document.getElementById('metric-inputs');
  var imperialBox = document.getElementById('imperial-inputs');

  function currentSystem() { return unitSel.value; }

  unitSel.addEventListener('change', function () {
    if (currentSystem() === 'metric') {
      metricBox.style.display = '';
      imperialBox.style.display = 'none';
    } else {
      metricBox.style.display = 'none';
      imperialBox.style.display = '';
    }
    document.getElementById('res-bmi').classList.remove('show');
  });

  function val(id) {
    var el = document.getElementById(id);
    var n = parseFloat(el.value);
    return isNaN(n) ? null : n;
  }
  function show(id, html) {
    var box = document.getElementById(id);
    box.innerHTML = html;
    box.classList.add('show');
  }

  document.getElementById('calc-bmi').addEventListener('click', function () {
    var bmi, range, rangeUnit;
    if (currentSystem() === 'metric') {
      var kg = val('weight-kg'), cm = val('height-cm');
      if (kg === null || cm === null) { show('res-bmi', '<span class="error">Please enter your weight and height.</span>'); return; }
      if (kg <= 0 || cm <= 0) { show('res-bmi', '<span class="error">Weight and height must be above zero.</span>'); return; }
      bmi = bmiMetric(kg, cm);
      range = healthyRangeKg(cm);
      rangeUnit = 'kg';
    } else {
      var lb = val('weight-lb'), ft = val('height-ft'), inch = val('height-in');
      if (lb === null || ft === null || inch === null) { show('res-bmi', '<span class="error">Please enter your weight and height.</span>'); return; }
      var totalIn = ft * 12 + inch;
      if (lb <= 0 || totalIn <= 0) { show('res-bmi', '<span class="error">Weight and height must be above zero.</span>'); return; }
      bmi = bmiImperial(lb, totalIn);
      range = healthyRangeLb(totalIn);
      rangeUnit = 'lb';
    }
    var cat = classify(bmi);
    show('res-bmi', 'Your BMI is <strong>' + fmt(bmi) + '</strong> — ' + cat +
      '.<br>For your height, a healthy weight is roughly <strong>' +
      fmt(range[0]) + '–' + fmt(range[1]) + ' ' + rangeUnit + '</strong> (BMI 18.5–24.9).');
  });
})();
