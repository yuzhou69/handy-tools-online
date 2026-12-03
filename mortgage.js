/* Mortgage / Loan Calculator — pure logic + DOM wiring.
   Logic functions are exported for Node-based tests when available. */
(function () {
  'use strict';

  // Fixed monthly payment. principal in currency units, annualRatePct in
  // percent per year (e.g. 6 for 6%), years in whole or fractional years.
  // A 0% rate is handled exactly (no division by zero).
  function monthlyPayment(principal, annualRatePct, years) {
    if (principal <= 0 || years <= 0) return NaN;
    var n = Math.round(years * 12);
    if (n <= 0) return NaN;
    var r = annualRatePct / 100 / 12;
    if (r === 0) return principal / n;
    var factor = Math.pow(1 + r, n);
    return principal * r * factor / (factor - 1);
  }

  function totalPaid(principal, annualRatePct, years) {
    var m = monthlyPayment(principal, annualRatePct, years);
    if (!isFinite(m)) return NaN;
    return m * Math.round(years * 12);
  }

  function totalInterest(principal, annualRatePct, years) {
    var t = totalPaid(principal, annualRatePct, years);
    if (!isFinite(t)) return NaN;
    return t - principal;
  }

  // Amortization schedule for the first `months` payments (default 12).
  // Each row: { month, payment, interest, principal, balance }.
  function amortization(principal, annualRatePct, years, months) {
    var m = monthlyPayment(principal, annualRatePct, years);
    var n = Math.round(years * 12);
    if (!isFinite(m) || n <= 0) return [];
    var r = annualRatePct / 100 / 12;
    var count = Math.min(months || 12, n);
    var balance = principal;
    var rows = [];
    for (var i = 1; i <= count; i++) {
      var interest = balance * r;
      var principalPart = m - interest;
      balance = Math.max(0, balance - principalPart);
      rows.push({
        month: i,
        payment: m,
        interest: interest,
        principal: principalPart,
        balance: balance
      });
    }
    return rows;
  }

  function fmtMoney(x) {
    if (!isFinite(x)) return '—';
    var v = Math.round(x * 100) / 100;
    return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  var api = {
    monthlyPayment: monthlyPayment, totalPaid: totalPaid,
    totalInterest: totalInterest, amortization: amortization, fmtMoney: fmtMoney
  };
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

  document.getElementById('calc-mortgage').addEventListener('click', function () {
    var p = val('loan-amount'), rate = val('loan-rate'), yrs = val('loan-years');
    if (p === null || rate === null || yrs === null) {
      show('res-mortgage', '<span class="error">Please enter the loan amount, interest rate and term.</span>');
      return;
    }
    if (p <= 0 || yrs <= 0 || rate < 0) {
      show('res-mortgage', '<span class="error">Loan amount and term must be above zero, and the rate cannot be negative.</span>');
      return;
    }
    var m = monthlyPayment(p, rate, yrs);
    var total = totalPaid(p, rate, yrs);
    var interest = totalInterest(p, rate, yrs);
    var html = 'Monthly payment: <strong>' + fmtMoney(m) + '</strong>' +
      '<br>Total paid over ' + yrs + ' years: <strong>' + fmtMoney(total) + '</strong>' +
      '<br>Total interest: <strong>' + fmtMoney(interest) + '</strong>';
    var rows = amortization(p, rate, yrs, 12);
    html += '<h3>First 12 payments</h3><table><tr><th>Month</th><th>Interest</th><th>Principal</th><th>Balance</th></tr>';
    rows.forEach(function (row) {
      html += '<tr><td>' + row.month + '</td><td>' + fmtMoney(row.interest) + '</td><td>' +
        fmtMoney(row.principal) + '</td><td>' + fmtMoney(row.balance) + '</td></tr>';
    });
    html += '</table><p class="note">Early payments are mostly interest; the principal share grows over time. ' +
      'This schedule assumes a fixed rate and no extra payments, taxes or insurance.</p>';
    show('res-mortgage', html);
  });
})();
