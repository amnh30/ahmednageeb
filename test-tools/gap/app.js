/* ISO 27001 gap checker. Self-assessment only, scored in the tab. */
(function () {
  'use strict';

  var QS = [
    { id: 'q01', name: 'Risk assessment', ref: '6.1.2' },
    { id: 'q02', name: 'Risk treatment and SoA', ref: '6.1.3' },
    { id: 'q03', name: 'Asset inventory and ownership', ref: 'A.5.9' },
    { id: 'q04', name: 'Access control and joiners/leavers', ref: 'A.5.15, A.5.18, A.8.2' },
    { id: 'q05', name: 'Supplier security', ref: 'A.5.19-22' },
    { id: 'q06', name: 'Incident management and testing', ref: 'A.5.24-28' },
    { id: 'q07', name: 'Awareness and training', ref: '7.3, A.7.3' },
    { id: 'q08', name: 'Logging and monitoring', ref: 'A.8.15-16' },
    { id: 'q09', name: 'Vulnerability and patch management', ref: 'A.8.8' },
    { id: 'q10', name: 'Backup and restore testing', ref: 'A.8.13' },
    { id: 'q11', name: 'Business continuity', ref: 'A.5.29-30' },
    { id: 'q12', name: 'Internal audit and management review', ref: '9.2, 9.3' }
  ];
  var LABELS = ['Not in place', 'Planned', 'Partly', 'In place'];
  var CIRC = 314.16;

  var form = document.getElementById('gapForm');
  var showBtn = document.getElementById('showBtn');
  var countEl = document.getElementById('answeredCount');
  var resultPanel = document.getElementById('resultPanel');
  var weakPanel = document.getElementById('weakPanel');
  var breakPanel = document.getElementById('breakPanel');
  var introPanel = document.getElementById('introPanel');

  function answers() {
    return QS.map(function (q) {
      var el = form.querySelector('input[name="' + q.id + '"]:checked');
      return el ? Number(el.value) : null;
    });
  }

  function countAnswered() {
    var n = answers().filter(function (v) { return v !== null; }).length;
    countEl.textContent = n + ' of 12 answered';
    showBtn.disabled = n < 12;
    return n;
  }

  function band(pct) {
    if (pct < 25) return { name: 'Early', line: 'Most of the ISMS is not yet in place. Start with the risk assessment and the Statement of Applicability: the other clauses lean on them.' };
    if (pct < 50) return { name: 'Fragments in place', line: 'Individual controls exist, but not yet as a system. What is usually missing is the management layer: risk treatment, internal audit, management review.' };
    if (pct < 75) return { name: 'Documented, not yet evidenced', line: 'The system is written down. What an auditor asks for next is records: reviews, tests, logs, training completions, minutes.' };
    if (pct < 90) return { name: 'Running, gaps remain', line: 'Most of the ISMS is operating. The gaps below are the ones most likely to turn into nonconformities.' };
    return { name: 'Evidenced across the board', line: 'Little is missing from this list. The remaining work is keeping the records current between audits.' };
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function show() {
    var a = answers();
    if (a.some(function (v) { return v === null; })) return;
    var total = a.reduce(function (s, v) { return s + v; }, 0);
    var pct = Math.round((total / 36) * 100);
    var b = band(pct);

    document.getElementById('gaugeNum').textContent = pct + '%';
    document.getElementById('gaugeArc').setAttribute('stroke-dashoffset', String(CIRC * (1 - pct / 100)));
    document.getElementById('resultBand').textContent = b.name;
    document.getElementById('resultLine').textContent = b.line + ' ' + total + ' of 36 points.';
    document.getElementById('resultHint').textContent = pct + '%';

    var weak = QS.map(function (q, n) { return { q: q, v: a[n] }; })
      .filter(function (x) { return x.v < 3; })
      .sort(function (x, y) { return x.v - y.v; })
      .slice(0, 4);

    var list = document.getElementById('weakList');
    list.innerHTML = '';
    if (!weak.length) {
      list.appendChild(el('p', 'note', 'Every area scored "in place". Nothing on this list is weak, which is worth checking against the evidence before you believe it.'));
    } else {
      weak.forEach(function (x) {
        var f = el('div', 'flag tone-watch');
        f.appendChild(el('span', 'flag-mark'));
        var t = el('div', 'flag-text');
        t.appendChild(el('strong', null, x.q.name + ' (' + x.q.ref + '): '));
        t.appendChild(document.createTextNode(LABELS[x.v].toLowerCase() + '.'));
        f.appendChild(t);
        list.appendChild(f);
      });
    }

    var bars = document.getElementById('bars');
    bars.innerHTML = '';
    QS.forEach(function (q, n) {
      var v = a[n];
      var row = el('div', 'bar-row');
      row.appendChild(el('span', 'bar-label', q.name));
      row.appendChild(el('span', 'bar-pct', LABELS[v]));
      var track = el('div', 'bar-track');
      var fill = el('div', 'bar-fill' + (v === 0 ? ' is-empty' : v < 3 ? ' is-weak' : ''));
      fill.style.width = (v / 3 * 100) + '%';
      track.appendChild(fill);
      row.appendChild(track);
      bars.appendChild(row);
    });

    introPanel.hidden = true;
    resultPanel.hidden = false;
    weakPanel.hidden = false;
    breakPanel.hidden = false;
    resultPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  var EXAMPLE = [2, 1, 3, 2, 1, 2, 3, 1, 2, 3, 1, 0];

  function loadExample() {
    EXAMPLE.forEach(function (v, n) {
      var el = form.querySelector('input[name="' + QS[n].id + '"][value="' + v + '"]');
      if (el) el.checked = true;
    });
    countAnswered();
    show();
  }

  form.addEventListener('change', countAnswered);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    show();
  });
  document.getElementById('exampleBtn').addEventListener('click', loadExample);
  document.getElementById('resetBtn').addEventListener('click', function () {
    form.reset();
    resultPanel.hidden = true;
    weakPanel.hidden = true;
    breakPanel.hidden = true;
    introPanel.hidden = false;
    countAnswered();
  });

  countAnswered();
  if (new URLSearchParams(location.search).get('demo') === '1') loadExample();
})();
