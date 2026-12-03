/* Age Calculator — pure logic + DOM wiring. All math in UTC to avoid DST drift.
   Logic functions are exported for Node-based tests when available. */
(function () {
  'use strict';

  var DAY = 86400000;

  function daysInMonthUTC(year, monthIndex) {
    return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  }

  // Exact age of `dob` on date `at`: {years, months, days}. Both are Date objects.
  function calculateAge(dob, at) {
    var y = at.getUTCFullYear() - dob.getUTCFullYear();
    var m = at.getUTCMonth() - dob.getUTCMonth();
    var d = at.getUTCDate() - dob.getUTCDate();
    if (d < 0) {
      m -= 1;
      var prevMonth = at.getUTCMonth() - 1;
      var prevYear = at.getUTCFullYear();
      if (prevMonth < 0) { prevMonth = 11; prevYear -= 1; }
      d += daysInMonthUTC(prevYear, prevMonth);
    }
    if (m < 0) { y -= 1; m += 12; }
    return { years: y, months: m, days: d };
  }

  function totalDays(dob, at) {
    var a = Date.UTC(dob.getUTCFullYear(), dob.getUTCMonth(), dob.getUTCDate());
    var b = Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), at.getUTCDate());
    return Math.round((b - a) / DAY);
  }

  // Next birthday strictly after `at` (if today is the birthday, returns today).
  function nextBirthday(dob, at) {
    var year = at.getUTCFullYear();
    var candidate = Date.UTC(year, dob.getUTCMonth(), Math.min(dob.getUTCDate(), daysInMonthUTC(year, dob.getUTCMonth())));
    var atDay = Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), at.getUTCDate());
    if (candidate < atDay) {
      year += 1;
      candidate = Date.UTC(year, dob.getUTCMonth(), Math.min(dob.getUTCDate(), daysInMonthUTC(year, dob.getUTCMonth())));
    }
    return { date: new Date(candidate), daysAway: Math.round((candidate - atDay) / DAY), turningAge: year - dob.getUTCFullYear() };
  }

  var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function weekdayOf(date) { return WEEKDAYS[date.getUTCDay()]; }

  var api = { calculateAge: calculateAge, totalDays: totalDays, nextBirthday: nextBirthday, weekdayOf: weekdayOf, daysInMonthUTC: daysInMonthUTC };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document === 'undefined') return;

  function parseDateInput(id) {
    var v = document.getElementById(id).value;
    if (!v) return null;
    var parts = v.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  }
  function fmtDate(d) {
    return d.toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
  }

  var today = new Date();
  document.getElementById('age-at').value = today.toISOString().slice(0, 10);

  document.getElementById('calc-age').addEventListener('click', function () {
    var box = document.getElementById('res-age');
    var dob = parseDateInput('dob');
    var at = parseDateInput('age-at');
    function show(html) { box.innerHTML = html; box.classList.add('show'); }
    if (!dob || !at) { show('<span class="error">Please pick both dates.</span>'); return; }
    if (totalDays(dob, at) < 0) { show('<span class="error">The birth date must be before the “age at” date.</span>'); return; }
    var age = calculateAge(dob, at);
    var days = totalDays(dob, at);
    var nb = nextBirthday(dob, at);
    show(
      'Age on ' + fmtDate(at) + ': <strong>' + age.years + ' years, ' + age.months + ' months, ' + age.days + ' days</strong><br>' +
      'Total days lived: <strong>' + days.toLocaleString('en-US') + '</strong> ' +
      '(' + Math.floor(days / 7).toLocaleString('en-US') + ' weeks, about ' + (days / 365.25).toFixed(1) + ' years)<br>' +
      'Born on a <strong>' + weekdayOf(dob) + '</strong>. ' +
      (nb.daysAway === 0
        ? '<strong>Next birthday is today</strong> — turning ' + nb.turningAge + '!'
        : 'Next birthday: <strong>' + fmtDate(nb.date) + '</strong> (in ' + nb.daysAway + ' days, turning ' + nb.turningAge + ')')
    );
  });
})();
