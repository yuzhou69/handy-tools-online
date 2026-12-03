/* Password Generator — pure logic + DOM wiring.
   Logic functions are exported for Node-based tests when available. */
(function () {
  'use strict';

  var SETS = {
    lower: 'abcdefghijklmnopqrstuvwxyz',
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    digits: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{}<>?'
  };

  // Build the character pool from the enabled sets.
  function buildPool(opts) {
    var pool = '';
    if (opts.lower) pool += SETS.lower;
    if (opts.upper) pool += SETS.upper;
    if (opts.digits) pool += SETS.digits;
    if (opts.symbols) pool += SETS.symbols;
    return pool;
  }

  // Generate a password of the given length from the pool.
  // randomFn defaults to Math.random; tests inject a deterministic one.
  function generatePassword(length, opts, randomFn) {
    var pool = buildPool(opts || {});
    if (!pool || length <= 0) return '';
    var rnd = randomFn || Math.random;
    var out = '';
    for (var i = 0; i < length; i++) {
      out += pool[Math.floor(rnd() * pool.length)];
    }
    return out;
  }

  // Estimated entropy in bits: length * log2(pool size).
  function entropyBits(length, opts) {
    var pool = buildPool(opts || {});
    if (!pool || length <= 0) return 0;
    return length * Math.log2(pool.length);
  }

  // Plain-language strength label from entropy.
  function strengthLabel(bits) {
    if (bits < 40) return 'Weak';
    if (bits < 60) return 'Fair';
    if (bits < 80) return 'Strong';
    return 'Very strong';
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      var btn = document.getElementById('gen-password');
      if (!btn) return;
      var cryptoObj = (typeof window !== 'undefined' && window.crypto) || null;
      function secureRandom() {
        if (cryptoObj && cryptoObj.getRandomValues) {
          var arr = new Uint32Array(1);
          cryptoObj.getRandomValues(arr);
          return arr[0] / 4294967296;
        }
        return Math.random();
      }
      btn.addEventListener('click', function () {
        var len = parseInt(document.getElementById('pw-length').value, 10) || 16;
        if (len < 4) len = 4;
        if (len > 64) len = 64;
        var opts = {
          lower: document.getElementById('pw-lower').checked,
          upper: document.getElementById('pw-upper').checked,
          digits: document.getElementById('pw-digits').checked,
          symbols: document.getElementById('pw-symbols').checked
        };
        var res = document.getElementById('res-password');
        var pw = generatePassword(len, opts, secureRandom);
        if (!pw) {
          res.textContent = 'Tick at least one character set.';
           res.classList.add('show');
          return;
        }
        var bits = entropyBits(len, opts);
        res.innerHTML = '<strong class="pw-output">' + pw.replace(/</g, '&lt;') + '</strong><br>' +
          'Length ' + len + ' · about ' + Math.round(bits) + ' bits of entropy · ' + strengthLabel(bits) + '.';
         res.classList.add('show');
      });
      var copyBtn = document.getElementById('copy-password');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          var el = document.querySelector('.pw-output');
          if (!el) return;
          var text = el.textContent;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text);
            copyBtn.textContent = 'Copied!';
            setTimeout(function () { copyBtn.textContent = 'Copy password'; }, 1500);
          }
        });
      }
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { buildPool: buildPool, generatePassword: generatePassword, entropyBits: entropyBits, strengthLabel: strengthLabel, SETS: SETS };
  }
})();
