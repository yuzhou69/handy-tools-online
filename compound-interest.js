/* Compound Interest Calculator — pure logic + DOM wiring.
   Logic functions are exported for Node-based tests when available. */
(function () {
  'use strict';

  // Future value with compound interest: A = P * (1 + r/n)^(n*t)
  // principal in currency units, annualRate in percent, years, compoundsPerYear.
  function futureValue(principal, annualRate, years, compoundsPerYear) {
    if (principal <= 0 || years <= 0 || compoundsPerYear <= 0) return NaN;
    var r = annualRate / 100;
    return principal * Math.pow(1 + r / compoundsPerYear, compoundsPerYear * years);
  }

  // Total interest earned = future value minus principal.
  function totalInterest(principal, annualRate, years, compoundsPerYear) {
    var fv = futureValue(principal, annualRate, years, compoundsPerYear);
    return isNaN(fv) ? NaN : fv - principal;
  }

  // Year-by-year balances, for the growth table (first 10 years max).
  function yearlyBalances(principal, annualRate, years, compoundsPerYear) {
    var out = [];
    var n = Math.min(Math.floor(years), 10);
    for (var y = 1; y <= n; y++) {
      out.push({ year: y, balance: futureValue(principal, annualRate, y, compoundsPerYear) });
    }
    return out;
  }

  function fmtMoney(x) {
    return '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      var btn = document.getElementById('calc-compound');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var p = parseFloat(document.getElementById('ci-principal').value);
        var rate = parseFloat(document.getElementById('ci-rate').value);
        var years = parseFloat(document.getElementById('ci-years').value);
        var freq = parseInt(document.getElementById('ci-frequency').value, 10);
        var res = document.getElementById('res-compound');
        if (!(p > 0) || isNaN(rate) || rate < 0 || !(years > 0) || !freq) {
          res.textContent = 'Enter a principal above 0, a rate of 0 or more, and a term above 0.';
           res.classList.add('show');
          return;
        }
        var fv = futureValue(p, rate, years, freq);
        var interest = fv - p;
        var html = '<strong>Future value: ' + fmtMoney(fv) + '</strong><br>' +
          'Total interest earned: ' + fmtMoney(interest) + '<br>' +
          'You put in: ' + fmtMoney(p) + '.';
        var rows = yearlyBalances(p, rate, years, freq);
        if (rows.length > 1) {
          html += '<br><br><table><tr><th>Year</th><th>Balance</th></tr>';
          rows.forEach(function (r) {
            html += '<tr><td>' + r.year + '</td><td>' + fmtMoney(r.balance) + '</td></tr>';
          });
          html += '</table>';
        }
        res.innerHTML = html;
         res.classList.add('show');
      });
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { futureValue: futureValue, totalInterest: totalInterest, yearlyBalances: yearlyBalances };
  }
})();
