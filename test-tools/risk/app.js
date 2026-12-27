/* Risk calculator. Everything lives in memory for the life of the tab. */
(function () {
  'use strict';

  var risks = [];
  var nextId = 1;

  var form = document.getElementById('riskForm');
  var heat = document.getElementById('heat');
  var body = document.getElementById('regBody');
  var empty = document.getElementById('regEmpty');
  var countEl = document.getElementById('regCount');
  var scoreNum = document.getElementById('scoreNum');
  var scoreBand = document.getElementById('scoreBand');
  var scoreCalc = document.getElementById('scoreCalc');

  function band(score) {
    if (score <= 4) return { key: 'low', label: 'Low' };
    if (score <= 9) return { key: 'medium', label: 'Medium' };
    if (score <= 14) return { key: 'high', label: 'High' };
    return { key: 'critical', label: 'Extreme' };
  }

  function picked(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? Number(el.value) : 1;
  }

  function pick(name, value) {
    var el = form.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (el) el.checked = true;
  }

  function paintScore() {
    var l = picked('likelihood');
    var i = picked('impact');
    var s = l * i;
    var b = band(s);
    scoreNum.textContent = String(s);
    scoreBand.textContent = b.label;
    scoreBand.className = 'score-band band-' + b.key + '-text';
    scoreCalc.textContent = 'likelihood ' + l + ' \u00d7 impact ' + i;
    var cells = heat.querySelectorAll('.heat-cell');
    for (var n = 0; n < cells.length; n++) {
      var c = cells[n];
      c.classList.toggle('is-picked', Number(c.dataset.l) === l && Number(c.dataset.i) === i);
    }
  }

  function buildHeat() {
    var html = '<span class="heat-axis"></span>';
    for (var l = 1; l <= 5; l++) html += '<span class="heat-axis">' + l + '</span>';
    for (var i = 5; i >= 1; i--) {
      html += '<span class="heat-axis">' + i + '</span>';
      for (var l2 = 1; l2 <= 5; l2++) {
        var s = i * l2;
        html += '<button type="button" class="heat-cell band-' + band(s).key + '" data-l="' + l2 + '" data-i="' + i +
          '" aria-label="Likelihood ' + l2 + ', impact ' + i + ', score ' + s + '">' + s +
          '<span class="count" hidden></span></button>';
      }
    }
    heat.innerHTML = html;
    heat.addEventListener('click', function (e) {
      var cell = e.target.closest('.heat-cell');
      if (!cell) return;
      pick('likelihood', cell.dataset.l);
      pick('impact', cell.dataset.i);
      paintScore();
    });
  }

  function paintCounts() {
    var tally = {};
    risks.forEach(function (r) {
      var k = r.l + '-' + r.i;
      tally[k] = (tally[k] || 0) + 1;
    });
    var cells = heat.querySelectorAll('.heat-cell');
    for (var n = 0; n < cells.length; n++) {
      var c = cells[n];
      var badge = c.querySelector('.count');
      var v = tally[c.dataset.l + '-' + c.dataset.i] || 0;
      badge.hidden = v === 0;
      badge.textContent = String(v);
    }
  }

  function paintTable() {
    body.innerHTML = '';
    risks.forEach(function (r) {
      var b = band(r.score);
      var tr = document.createElement('tr');
      tr.innerHTML = '<td class="title-cell"></td><td class="num" data-k="L">' + r.l + '</td><td class="num" data-k="I">' + r.i +
        '</td><td class="num" data-k="Score">' + r.score + '</td><td><span class="pill band-' + b.key + '">' + b.label +
        '</span></td><td></td><td></td><td><button class="del" type="button" aria-label="Remove risk">\u00d7</button></td>';
      tr.children[0].textContent = r.title;
      if (r.asset) {
        var sub = document.createElement('span');
        sub.className = 'sub';
        sub.style.cssText = 'display:block;font-size:11.5px;color:var(--text-muted);margin-top:2px';
        sub.textContent = r.asset;
        tr.children[0].appendChild(sub);
      }
      tr.children[5].textContent = r.treatment;
      tr.children[6].textContent = r.owner || '\u2014';
      tr.lastElementChild.firstChild.addEventListener('click', function () {
        risks = risks.filter(function (x) { return x.id !== r.id; });
        paintTable();
        paintCounts();
      });
      body.appendChild(tr);
    });
    var n = risks.length;
    countEl.textContent = '(' + n + ')';
    empty.hidden = n > 0;
    document.getElementById('csvBtn').disabled = n === 0;
  }

  function addRisk(data) {
    risks.push({
      id: nextId++,
      title: data.title,
      asset: data.asset,
      owner: data.owner,
      treatment: data.treatment,
      l: data.l,
      i: data.i,
      score: data.l * data.i
    });
    paintTable();
    paintCounts();
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function exportCsv() {
    var rows = [['Risk', 'Asset or process', 'Likelihood', 'Impact', 'Score', 'Rating', 'Treatment', 'Risk owner']];
    risks.slice().sort(function (a, b) { return b.score - a.score; }).forEach(function (r) {
      rows.push([r.title, r.asset, r.l, r.i, r.score, band(r.score).label, r.treatment, r.owner]);
    });
    var csv = rows.map(function (row) { return row.map(csvCell).join(','); }).join('\r\n');
    var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    var stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = 'risk-register-' + stamp + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  var EXAMPLE = [
    { title: 'Supplier holds standing production access with no review', asset: 'Payments platform', owner: 'Head of Infrastructure', treatment: 'Treat', l: 4, i: 5 },
    { title: 'Backups restore untested for the last twelve months', asset: 'Core database', owner: 'IT Operations', treatment: 'Treat', l: 3, i: 5 },
    { title: 'Phishing simulation finds 22% click-through in finance', asset: 'Staff awareness', owner: 'GRC', treatment: 'Treat', l: 5, i: 3 },
    { title: 'Laptop fleet encryption not verified on 14 endpoints', asset: 'Endpoints', owner: 'IT Support', treatment: 'Treat', l: 3, i: 4 },
    { title: 'Single administrator on the cloud console', asset: 'Cloud tenant', owner: 'Head of Infrastructure', treatment: 'Accept', l: 2, i: 4 }
  ];

  function loadExample() {
    risks = [];
    nextId = 1;
    EXAMPLE.forEach(addRisk);
    pick('likelihood', '4');
    pick('impact', '5');
    paintScore();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var title = document.getElementById('riskTitle').value.trim();
    if (!title) {
      document.getElementById('riskTitle').focus();
      return;
    }
    addRisk({
      title: title,
      asset: document.getElementById('riskAsset').value.trim(),
      owner: document.getElementById('riskOwner').value.trim(),
      treatment: document.getElementById('riskTreatment').value,
      l: picked('likelihood'),
      i: picked('impact')
    });
    document.getElementById('riskTitle').value = '';
    document.getElementById('riskTitle').focus();
  });

  document.getElementById('csvBtn').addEventListener('click', exportCsv);
  document.getElementById('exampleBtn').addEventListener('click', loadExample);
  document.getElementById('resetBtn').addEventListener('click', function () {
    risks = [];
    nextId = 1;
    form.reset();
    paintTable();
    paintCounts();
    paintScore();
  });

  form.addEventListener('change', function (e) {
    if (e.target.name === 'likelihood' || e.target.name === 'impact') paintScore();
  });

  buildHeat();
  paintScore();
  paintTable();
  paintCounts();

  if (new URLSearchParams(location.search).get('demo') === '1') loadExample();
})();
