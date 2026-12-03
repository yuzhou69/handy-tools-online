/* Word Counter — pure logic + DOM wiring.
   Logic functions are exported for Node-based tests when available. */
(function () {
  'use strict';

  function analyzeText(text) {
    var t = (text || '');
    var words = t.match(/\S+/g) || [];
    var charsNoSpaces = t.replace(/\s/g, '').length;
    // Sentences: chunks ending in . ! or ? that contain at least one word character.
    var sentenceParts = t.split(/[.!?]+/).filter(function (s) { return /\w/.test(s); });
    var paragraphs = t.split(/\n\s*\n/).filter(function (s) { return /\S/.test(s); });
    if (paragraphs.length === 0 && /\S/.test(t)) paragraphs = [t];
    // Longest word
    var longest = '';
    words.forEach(function (w) {
      var clean = w.replace(/[^\p{L}\p{N}'-]/gu, '');
      if (clean.length > longest.length) longest = clean;
    });
    // Word frequency (words of 3+ letters, lowercased, punctuation stripped)
    var freq = {};
    words.forEach(function (w) {
      var clean = w.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, '');
      if (clean.replace(/[^a-z0-9]/g, '').length >= 3) freq[clean] = (freq[clean] || 0) + 1;
    });
    var topWords = Object.keys(freq).map(function (k) { return { word: k, count: freq[k] }; })
      .sort(function (a, b) { return b.count - a.count || (a.word < b.word ? -1 : 1); })
      .slice(0, 5);

    return {
      words: words.length,
      characters: t.length,
      charactersNoSpaces: charsNoSpaces,
      sentences: sentenceParts.length,
      paragraphs: paragraphs.length,
      longestWord: longest,
      readingMinutes: words.length / 200,   // average reading speed ~200 wpm
      speakingMinutes: words.length / 130,  // average speaking speed ~130 wpm
      topWords: topWords
    };
  }

  function fmtTime(min) {
    if (min <= 0) return '0 sec';
    var totalSec = Math.round(min * 60);
    if (totalSec < 60) return totalSec + ' sec';
    var m = Math.floor(totalSec / 60), s = totalSec % 60;
    return s ? (m + ' min ' + s + ' sec') : (m + ' min');
  }

  var api = { analyzeText: analyzeText, fmtTime: fmtTime };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document === 'undefined') return;

  var input = document.getElementById('wc-input');
  function render() {
    var r = analyzeText(input.value);
    document.getElementById('st-words').textContent = r.words.toLocaleString('en-US');
    document.getElementById('st-chars').textContent = r.characters.toLocaleString('en-US');
    document.getElementById('st-chars-ns').textContent = r.charactersNoSpaces.toLocaleString('en-US');
    document.getElementById('st-sentences').textContent = r.sentences.toLocaleString('en-US');
    document.getElementById('st-paragraphs').textContent = r.paragraphs.toLocaleString('en-US');
    document.getElementById('st-reading').textContent = fmtTime(r.readingMinutes);
    document.getElementById('st-speaking').textContent = fmtTime(r.speakingMinutes);
    document.getElementById('st-longest').textContent = r.longestWord || '—';
    var list = document.getElementById('top-words');
    if (r.topWords.length) {
      list.innerHTML = r.topWords.map(function (w) {
        var density = r.words ? ((w.count / r.words) * 100).toFixed(1) : '0.0';
        return '<tr><td>' + w.word + '</td><td>' + w.count + '</td><td>' + density + '%</td></tr>';
      }).join('');
      document.getElementById('top-words-wrap').style.display = '';
    } else {
      list.innerHTML = '';
      document.getElementById('top-words-wrap').style.display = 'none';
    }
  }
  input.addEventListener('input', render);
  render();
})();
