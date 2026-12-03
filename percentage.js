/* Percentage Calculator — pure logic + DOM wiring.
   Logic functions are exported for Node-based tests when available. */
(function () {
  'use strict';

  // What is p% of n?
  function percentOf(p, n) {
    return (p / 100) * n;
  }

  // part is what percent of whole?
  function whatPercent(part, whole) {
    if (whole === 0) return NaN;
    return (part / whole) * 100;
  }

  // Percentage change from `from` to `to` (signed; negative = decrease).
  function percentChange(from, to) {
    if (from === 0) return NaN;
    return ((to - from) / Math.abs(from)) * 100;
  }

  function fmt(x, digits) {
    if (!isFinite(x)) return '—';
    var d = (digits === undefined) ? 4 : digits;
    var v = Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
    return v.toLocaleString('en-US', { maximumFractionDigits: d });
  }

  var api = { percentOf: percentOf, whatPercent: whatPercent, percentChange: percentChange, fmt: fmt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document === 'undefined') return;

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

  document.getElementById('calc-of').addEventListener('click', function () {
    var p = val('of-p'), n = val('of-n');
    if (p === null || n === null) { show('res-of', '<span class="error">Please enter both numbers.</span>'); return; }
    show('res-of', fmt(p) + '% of ' + fmt(n) + ' is <strong>' + fmt(percentOf(p, n)) + '</strong>');
  });

  document.getElementById('calc-what').addEventListener('click', function () {
    var part = val('what-part'), whole = val('what-whole');
    if (part === null || whole === null) { show('res-what', '<span class="error">Please enter both numbers.</span>'); return; }
    if (whole === 0) { show('res-what', '<span class="error">The total cannot be zero.</span>'); return; }
    show('res-what', fmt(part) + ' is <strong>' + fmt(whatPercent(part, whole)) + '%</strong> of ' + fmt(whole));
  });

  document.getElementById('calc-change').addEventListener('click', function () {
    var from = val('chg-from'), to = val('chg-to');
    if (from === null || to === null) { show('res-change', '<span class="error">Please enter both numbers.</span>'); return; }
    if (from === 0) { show('res-change', '<span class="error">The starting value cannot be zero.</span>'); return; }
    var c = percentChange(from, to);
    var word = c > 0 ? 'increase' : (c < 0 ? 'decrease' : 'change');
    show('res-change', 'From ' + fmt(from) + ' to ' + fmt(to) + ' is a <strong>' +
      fmt(Math.abs(c)) + '% ' + word + '</strong> (difference: ' + fmt(to - from) + ')');
  });
})();
