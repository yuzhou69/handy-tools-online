/* Tip Calculator — pure logic + DOM wiring.
   Logic functions are exported for Node-based tests when available. */
(function () {
  'use strict';

  // Tip amount for a bill at a given percentage.
  function tipAmount(bill, tipPercent) {
    if (bill <= 0 || tipPercent < 0) return NaN;
    return bill * tipPercent / 100;
  }

  // Bill + tip.
  function totalWithTip(bill, tipPercent) {
    var tip = tipAmount(bill, tipPercent);
    return isNaN(tip) ? NaN : bill + tip;
  }

  // Each person's share of the total, split evenly.
  function perPerson(bill, tipPercent, people) {
    if (!people || people <= 0) return NaN;
    var total = totalWithTip(bill, tipPercent);
    return isNaN(total) ? NaN : total / people;
  }

  // Tip each person pays.
  function tipPerPerson(bill, tipPercent, people) {
    if (!people || people <= 0) return NaN;
    var tip = tipAmount(bill, tipPercent);
    return isNaN(tip) ? NaN : tip / people;
  }

  function fmtMoney(x) {
    return '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      var btn = document.getElementById('calc-tip');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var bill = parseFloat(document.getElementById('tip-bill').value);
        var pct = parseFloat(document.getElementById('tip-percent').value);
        var people = parseInt(document.getElementById('tip-people').value, 10) || 1;
        var res = document.getElementById('res-tip');
        if (!(bill > 0) || isNaN(pct) || pct < 0 || people < 1) {
          res.textContent = 'Enter a bill above $0, a tip of 0% or more, and at least 1 person.';
           res.classList.add('show');
          return;
        }
        var tip = tipAmount(bill, pct);
        var total = bill + tip;
        res.innerHTML = '<strong>Tip: ' + fmtMoney(tip) + ' &nbsp;·&nbsp; Total: ' + fmtMoney(total) + '</strong><br>' +
          (people > 1
            ? 'Per person: ' + fmtMoney(total / people) + ' (tip ' + fmtMoney(tip / people) + ' each).'
            : 'One person pays the whole ' + fmtMoney(total) + '.');
         res.classList.add('show');
      });
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { tipAmount: tipAmount, totalWithTip: totalWithTip, perPerson: perPerson, tipPerPerson: tipPerPerson };
  }
})();
