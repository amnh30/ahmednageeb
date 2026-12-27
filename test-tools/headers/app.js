/* Email header analyzer. Parses only what is pasted; never invents a verdict. */
(function () {
  'use strict';

  var results = document.getElementById('results');
  var raw = document.getElementById('raw');

  function parseHeaders(text) {
    var lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    var out = [];
    var started = false;
    for (var n = 0; n < lines.length; n++) {
      var line = lines[n];
      if (/^[ \t]/.test(line) && out.length) {
        out[out.length - 1].value += ' ' + line.trim();
        continue;
      }
      if (!line.trim()) { if (started) break; continue; }
      var idx = line.indexOf(':');
      if (idx < 1) continue;
      out.push({ name: line.slice(0, idx).trim().toLowerCase(), value: line.slice(idx + 1).trim() });
      started = true;
    }
    return out;
  }

  function values(headers, name) {
    return headers.filter(function (h) { return h.name === name; }).map(function (h) { return h.value; });
  }

  function parseAddress(v) {
    if (!v) return null;
    var m = v.match(/^(.*?)<([^>]+)>/);
    var name = m ? m[1].trim().replace(/^"|"$/g, '') : '';
    var addr = (m ? m[2] : v).trim();
    var at = addr.lastIndexOf('@');
    return { name: name, addr: addr, domain: at > -1 ? addr.slice(at + 1).toLowerCase().replace(/[>,;].*$/, '') : '' };
  }

  function parseAuth(valuesIn) {
    var found = {};
    var authserv = '';
    valuesIn.forEach(function (v) {
      var parts = v.split(';');
      if (!authserv && parts.length > 1) authserv = parts[0].trim();
      for (var n = 1; n < parts.length; n++) {
        var seg = parts[n].trim();
        var m = seg.match(/^([a-zA-Z][\w-]*)\s*=\s*([a-zA-Z]+)\b([\s\S]*)$/);
        if (!m) continue;
        var method = m[1].toLowerCase();
        if (found[method]) continue;
        var detail = m[3] || '';
        found[method] = {
          result: m[2].toLowerCase(),
          detail: seg,
          domain: (detail.match(/header\.d=([^;\s)]+)/i) || detail.match(/header\.i=@?([^;\s)]+)/i) || [])[1] || '',
          from: (detail.match(/header\.from=([^;\s)]+)/i) || [])[1] || '',
          mailfrom: (detail.match(/smtp\.mailfrom=([^;\s)]+)/i) || [])[1] || '',
          policy: (detail.match(/\(([^)]*p=[^)]*)\)/i) || [])[1] || ''
        };
      }
    });
    return { found: found, authserv: authserv };
  }

  function parseReceived(v) {
    var ip = (v.match(/\b(\d{1,3}(?:\.\d{1,3}){3})\b/) || [])[1] || '';
    var semi = v.lastIndexOf(';');
    return {
      from: (v.match(/\bfrom\s+([^\s;()]+)/i) || [])[1] || '',
      by: (v.match(/\bby\s+([^\s;()]+)/i) || [])[1] || '',
      withWhat: (v.match(/\bwith\s+([^\s;()]+)/i) || [])[1] || '',
      ip: ip,
      date: semi > -1 ? v.slice(semi + 1).trim() : ''
    };
  }

  function setVal(el, result) {
    el.textContent = result || 'not stated';
    var cls = 'auth-val ';
    if (!result) cls += 'val-none';
    else if (result === 'pass') cls += 'val-pass';
    else if (result === 'fail' || result === 'hardfail' || result === 'permerror') cls += 'val-fail';
    else if (result === 'softfail' || result === 'temperror') cls += 'val-soft';
    else if (result === 'none') cls += 'val-none';
    else cls += 'val-other';
    el.className = cls;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function row(kv, key, value, sub) {
    var r = el('div', 'kv-row');
    r.appendChild(el('span', 'kv-key', key));
    var v = el('span', 'kv-val', value || '\u2014');
    if (sub) v.appendChild(el('span', 'sub-line', sub));
    r.appendChild(v);
    kv.appendChild(r);
  }

  function flag(container, tone, lead, rest) {
    var f = el('div', 'flag tone-' + tone);
    f.appendChild(el('span', 'flag-mark'));
    var t = el('div', 'flag-text');
    t.appendChild(el('strong', null, lead + ' '));
    t.appendChild(document.createTextNode(rest));
    f.appendChild(t);
    container.appendChild(f);
  }

  function render(text) {
    var headers = parseHeaders(text);
    var auth = parseAuth(values(headers, 'authentication-results'));
    var receivedSpf = values(headers, 'received-spf')[0] || '';
    var spf = auth.found.spf;
    if (!spf && receivedSpf) {
      var m = receivedSpf.match(/^([a-z]+)/i);
      spf = { result: (m ? m[1] : '').toLowerCase(), detail: receivedSpf, domain: '', from: '', mailfrom: '', policy: '' };
    }
    var dkim = auth.found.dkim;
    var dmarc = auth.found.dmarc;
    var dkimSig = values(headers, 'dkim-signature');

    setVal(document.getElementById('spfVal'), spf ? spf.result : '');
    setVal(document.getElementById('dkimVal'), dkim ? dkim.result : '');
    setVal(document.getElementById('dmarcVal'), dmarc ? dmarc.result : '');
    document.getElementById('spfDetail').textContent = spf ? (spf.mailfrom || spf.domain || '') : 'no SPF result in this text';
    document.getElementById('dkimDetail').textContent = dkim ? (dkim.domain ? 'signing domain ' + dkim.domain : '') : (dkimSig.length ? 'a signature is present, no result recorded' : 'no DKIM result in this text');
    document.getElementById('dmarcDetail').textContent = dmarc ? [dmarc.from ? 'header.from ' + dmarc.from : '', dmarc.policy].filter(Boolean).join(' \u00b7 ') : 'no DMARC result in this text';
    document.getElementById('authBy').textContent = auth.authserv ? 'recorded by ' + auth.authserv : '';

    var from = parseAddress(values(headers, 'from')[0]);
    var replyTo = parseAddress(values(headers, 'reply-to')[0]);
    var returnPath = parseAddress(values(headers, 'return-path')[0]);
    var kv = document.getElementById('kv');
    kv.innerHTML = '';
    if (from) row(kv, 'From', from.addr, from.name ? 'displayed as ' + from.name : '');
    row(kv, 'Reply-To', replyTo ? replyTo.addr : 'not set (replies go to From)', '');
    row(kv, 'Return-Path', returnPath ? returnPath.addr : 'not present', returnPath ? 'envelope sender, used for bounces and SPF' : '');
    row(kv, 'Subject', values(headers, 'subject')[0] || '');
    row(kv, 'Date', values(headers, 'date')[0] || '');
    row(kv, 'Message-ID', values(headers, 'message-id')[0] || '');
    row(kv, 'To', values(headers, 'to')[0] || '');

    var rec = values(headers, 'received').map(parseReceived);
    var hops = document.getElementById('hops');
    hops.innerHTML = '';
    rec.forEach(function (h) {
      var li = el('li');
      var main = el('div', 'hop-main');
      main.textContent = (h.from ? 'from ' + h.from : 'from (not named)') + (h.by ? ' \u2192 by ' + h.by : '') + (h.withWhat ? ' \u00b7 ' + h.withWhat : '');
      li.appendChild(main);
      var meta = [h.ip ? 'IP ' + h.ip : '', h.date].filter(Boolean).join(' \u00b7 ');
      li.appendChild(el('span', 'hop-meta', meta));
      hops.appendChild(li);
    });
    document.getElementById('hopCount').textContent = rec.length ? rec.length + (rec.length === 1 ? ' hop' : ' hops') : 'none in this text';

    var flags = document.getElementById('flags');
    flags.innerHTML = '';
    var hasAuth = values(headers, 'authentication-results').length > 0;

    if (!hasAuth) {
      flag(flags, 'watch', 'No Authentication-Results header.',
        'This text records no SPF, DKIM or DMARC outcome at all. Whatever a mail client showed you was checked somewhere this header does not describe, so nothing here confirms or contradicts it.');
    } else {
      flag(flags, 'info', 'The results come from ' + (auth.authserv || 'the receiving server') + '.',
        'That server wrote them after its own checks. They are as reliable as that server, and they say nothing about the sender\u2019s intent.');
    }
    if (dkimSig.length && !dkim) {
      flag(flags, 'watch', 'A DKIM-Signature is present but no DKIM result is recorded.',
        'A signature only states which domain claims the message. It is not evidence that the signature verified.');
    }
    if (spf && !dkim) {
      flag(flags, 'info', 'SPF is recorded without DKIM.',
        'SPF authenticates the envelope sender (Return-Path), not the visible From address.');
    }
    if (!dmarc && (spf || dkim)) {
      flag(flags, 'watch', 'DMARC is not recorded.',
        'DMARC is the check that ties SPF and DKIM to the From domain. Without it, passing SPF or DKIM does not show the From domain authorised the message.');
    }
    if (dmarc && dmarc.result === 'none') {
      flag(flags, 'info', 'DMARC returned none.',
        'The From domain publishes no DMARC policy, so no alignment check could be made.');
    }
    if (from && replyTo && replyTo.domain && replyTo.domain !== from.domain) {
      flag(flags, 'watch', 'Reply-To leaves the From domain.',
        'From ' + from.domain + ', replies to ' + replyTo.domain + '. Mailing lists and ticketing systems do this legitimately; it is also how replies get steered to a different mailbox.');
    }
    if (from && returnPath && returnPath.domain && returnPath.domain !== from.domain) {
      flag(flags, 'info', 'Return-Path differs from the From domain.',
        'Envelope ' + returnPath.domain + ' against header From ' + from.domain + '. Common on bulk and marketing mail sent through a provider.');
    }
    if (from && from.domain && rec.length) {
      var seen = rec.some(function (h) { return (h.from + ' ' + h.by).toLowerCase().indexOf(from.domain) > -1; });
      if (!seen) {
        flag(flags, 'info', 'The From domain does not appear in the Received chain.',
          'That is normal when a provider sends on behalf of the domain, and it is also what a relay looks like. The chain alone does not settle which.');
      }
    }
    if (!rec.length) {
      flag(flags, 'watch', 'No Received headers.',
        'The path the message took is not in this text, so nothing here shows which server handed it to whom.');
    }
    if (from && from.domain) {
      flag(flags, 'info', 'From domain: ' + from.domain + '.',
        'Compare it character by character with the real domain: lookalikes swap one letter or add a hyphen.');
    }

    results.hidden = false;
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  var SAMPLE = [
    'Return-Path: <bounce-77@out.smtp-provider.net>',
    'Received: by mail.example.org with SMTP id x19so1428;',
    ' Sun, 27 Dec 2026 14:02:11 -0800 (PST)',
    'Received: from out.smtp-provider.net (out.smtp-provider.net [198.51.100.24])',
    ' by mx.example.org with ESMTPS id 4Yy9;',
    ' Sun, 27 Dec 2026 14:02:10 -0800 (PST)',
    'Received: from mail.micros0ft-support.com ([203.0.113.77])',
    ' by out.smtp-provider.net with ESMTPSA id 9Kq3;',
    ' Sun, 27 Dec 2026 22:02:05 +0000 (UTC)',
    'Authentication-Results: mx.example.org;',
    ' spf=pass smtp.mailfrom=out.smtp-provider.net;',
    ' dkim=pass header.d=out.smtp-provider.net header.s=sel2024;',
    ' dmarc=fail (p=REJECT sp=REJECT dis=NONE) header.from=micros0ft-support.com',
    'DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=out.smtp-provider.net;',
    ' s=sel2024; t=1798341725; bh=2j3k4l5m6n7o8p9q0r1s2t3u4v5w6x7y;',
    ' h=from:to:subject:date:message-id;',
    ' b=Zx9Kq3LmNpQrStUvWxYz0123456789abcdefghijklmnopqrstuv',
    'From: "Microsoft 365" <no-reply@micros0ft-support.com>',
    'Reply-To: m365.support.team@gmail.com',
    'To: ahmed@example.org',
    'Subject: Action required: your mailbox is full',
    'Date: Sun, 27 Dec 2026 22:02:04 +0000',
    'Message-ID: <20261227220204.9Kq3@out.smtp-provider.net>',
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset="utf-8"'
  ].join('\n');

  document.getElementById('hdrForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!raw.value.trim()) { raw.focus(); return; }
    render(raw.value);
  });
  document.getElementById('exampleBtn').addEventListener('click', function () {
    raw.value = SAMPLE;
    render(SAMPLE);
  });
  document.getElementById('clearBtn').addEventListener('click', function () {
    raw.value = '';
    results.hidden = true;
    raw.focus();
  });

  if (new URLSearchParams(location.search).get('demo') === '1') {
    raw.value = SAMPLE;
    render(SAMPLE);
  }
})();
