/* CV chat widget for Ahmed Nageeb's portfolio.
   Talks only to the Cloudflare Worker; no key lives in this file. */
(function () {
  "use strict";

  // Filled in after the Worker is deployed.
  var ENDPOINT = "https://ahmed-cv-chat.amn951753.workers.dev";

  // ---------------------------------------------------------------------
  // Booking
  //
  // Calendly fills its own form from the link: ?name= and ?email= fill the
  // two required fields, and ?a1= fills the event's first custom question
  // ("Please share anything that will help prepare for our meeting."). So
  // the chat collects the three details and hands over a link that is
  // already complete - the visitor only picks a time.
  // ---------------------------------------------------------------------
  var BOOKING_URL = "https://calendly.com/ahmedmnageeb/book-a-session-with-me";
  var BOOKING_INTENT = /(\bbook\b|\bbooking\b|\bschedul(e|ed|ing)\b|calendly|\bappointment\b|\bavailab|\bset up a (call|meeting|session)\b|\b(call|meeting|session) with (him|ahmed)\b|\btalk to (him|ahmed)\b)/i;
  var booking = null; // { step: "topic" | "name" | "email", topic, name, retried }
  var visitor = { name: "", email: "", topic: "" };

  var panel = document.getElementById("cvChatPanel");
  var log = document.getElementById("cvChatLog");
  var form = document.getElementById("cvChatForm");
  var input = document.getElementById("cvChatInput");
  var sendBtn = document.getElementById("cvChatSend");
  var chips = document.getElementById("cvChatChips");
  var cvBtn = document.getElementById("cvChatCv");
  var launcher = document.getElementById("cvChatLauncher");
  var closeBtn = document.getElementById("cvChatClose");
  if (!panel || !form || !log) return;

  var history = [];
  var busy = false;
  var lastFocus = null;
  var mobile = window.matchMedia("(max-width: 767px)");
  // The panel covers the screen on narrow or short viewports, so the page
  // behind it must not scroll.
  function fullscreenLayout() {
    return mobile.matches || window.innerHeight <= 520;
  }

  function isOpen() {
    return !panel.hasAttribute("hidden");
  }

  function open() {
    if (isOpen()) return;
    lastFocus = document.activeElement;
    panel.removeAttribute("hidden");
    if (launcher) launcher.setAttribute("aria-expanded", "true");
    document.body.classList.add("cvchat-open");
    if (fullscreenLayout()) document.documentElement.classList.add("cvchat-locked");
    scrollDown();
    syncViewport();
    window.setTimeout(function () { if (input) input.focus({ preventScroll: true }); }, 60);
  }

  function close() {
    if (!isOpen()) return;
    panel.setAttribute("hidden", "");
    if (launcher) launcher.setAttribute("aria-expanded", "false");
    document.body.classList.remove("cvchat-open");
    document.documentElement.classList.remove("cvchat-locked");
    clearViewport();
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
  }

  // Keep the full-screen panel inside the visible area when a phone keyboard
  // opens, so the input and send button stay above it.
  var vv = window.visualViewport || null;

  function clearViewport() {
    if (!panel) return;
    panel.style.height = "";
    panel.style.top = "";
    panel.style.bottom = "";
  }

  function syncViewport() {
    if (!panel) return;
    if (!isOpen() || !fullscreenLayout()) { clearViewport(); return; }
    if (vv) {
      panel.style.height = vv.height + "px";
      panel.style.top = vv.offsetTop + "px";
      panel.style.bottom = "auto";
    }
    scrollDown();
  }
  // Keep chat panel sizing in sync with the viewport and mobile keyboard.
  window.addEventListener("resize", syncViewport);
  window.addEventListener("orientationchange", function () {
    window.setTimeout(syncViewport, 250);
  });
  if (vv) {
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);
  }

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  // Answers come back as light markdown. Render bold, inline code and dash
  // lists, and escape everything else so model text can never inject HTML.
  function formatAnswer(el, text) {
    var safe = String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    function inline(s) {
      return s
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/^\*([^*]+)\*$/, "<em>$1</em>");
    }
    var html = "";
    var items = [];
    function flush() {
      if (!items.length) return;
      html += "<ul>" + items.map(function (li) { return "<li>" + inline(li) + "</li>"; }).join("") + "</ul>";
      items = [];
    }
    safe.split(/\n/).forEach(function (line) {
      var t = line.trim();
      if (!t) { flush(); return; }
      if (/^[-*\u2022]\s+/.test(t)) { items.push(t.replace(/^[-*\u2022]\s+/, "")); return; }
      flush();
      html += "<p>" + inline(t) + "</p>";
    });
    flush();
    el.innerHTML = html || safe;
  }

  function addBubble(role, text) {
    var row = document.createElement("div");
    row.className = "cvchat-row " + (role === "user" ? "is-user" : "is-bot");
    var bubble = document.createElement("div");
    bubble.className = "cvchat-bubble";
    if (role === "user") bubble.textContent = text;
    else formatAnswer(bubble, text);
    row.appendChild(bubble);
    log.appendChild(row);
    scrollDown();
    return row;
  }

  function addTyping() {
    var row = document.createElement("div");
    row.className = "cvchat-row is-bot cvchat-typing";
    row.innerHTML = '<div class="cvchat-bubble"><span class="cvchat-dots"><i></i><i></i><i></i></span></div>';
    log.appendChild(row);
    scrollDown();
    return row;
  }

  function setBusy(state) {
    busy = state;
    if (sendBtn) sendBtn.disabled = state;
    if (input) input.disabled = state;
    panel.classList.toggle("is-busy", state);
  }

  function focusInput() {
    if (input) input.focus({ preventScroll: true });
  }

  // The link Calendly is handed: name, email and topic already filled in.
  function bookingLink() {
    var parts = [];
    if (visitor.name) parts.push("name=" + encodeURIComponent(visitor.name));
    if (visitor.email) parts.push("email=" + encodeURIComponent(visitor.email));
    if (visitor.topic) parts.push("a1=" + encodeURIComponent(visitor.topic));
    return parts.length ? BOOKING_URL + "?" + parts.join("&") : BOOKING_URL;
  }

  // One bubble holding the sentence and the booking link as a button.
  function addBookingLink(lead) {
    var row = addBubble("bot", lead);
    var bubble = row ? row.querySelector(".cvchat-bubble") : null;
    if (!bubble) return;
    var link = document.createElement("a");
    link.className = "cvchat-booklink";
    link.href = bookingLink();
    link.rel = "noopener noreferrer";
    link.textContent = "Pick a time";
    bubble.appendChild(link);
    scrollDown();
  }

  function startBooking() {
    if (visitor.name && visitor.email) {
      addBookingLink("Your details are still filled in on the booking page - just pick the time that suits you.");
      focusInput();
      return;
    }
    booking = { step: "topic", topic: "", name: "", retried: false };
    addBubble("bot", "Happy to set that up. What would you like to talk about? One line is enough.");
    focusInput();
  }

  // Three short questions, answered in the chat. Nothing here goes to the
  // model: the details have to reach Calendly exactly as typed.
  function handleBookingAnswer(text) {
    var value = text.replace(/\s+/g, " ").trim();

    if (/^(cancel|stop|never ?mind|nope|no|skip|just (the )?link|just send)\b/i.test(value)) {
      booking = null;
      addBookingLink("No problem - here's the booking page as it is; you can fill your details there.");
      return;
    }

    if (booking.step === "topic") {
      booking.topic = value.slice(0, 300);
      booking.step = "name";
      addBubble("bot", "Thanks. And your name?");
      return;
    }

    if (booking.step === "name") {
      if (value.length < 2 || !/[\p{L}]/u.test(value)) {
        if (!booking.retried) {
          booking.retried = true;
          addBubble("bot", "Sorry - I didn't catch a name there. What name should go on the booking?");
          return;
        }
      }
      booking.name = value.slice(0, 80);
      booking.step = "email";
      booking.retried = false;
      addBubble("bot", "Got it. Which email should the confirmation go to?");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      if (!booking.retried) {
        booking.retried = true;
        addBubble("bot", "That doesn't look like an email address - mind checking it? Something like name@company.com.");
        return;
      }
      booking = null;
      addBookingLink("No problem - here's the booking page; you can put the email in there.");
      return;
    }

    visitor.name = booking.name;
    visitor.email = value.slice(0, 120);
    visitor.topic = booking.topic;
    booking = null;
    addBookingLink("All set. Your name, email and topic are already on the booking page - just pick the time.");
  }

  function ask(question, fromUi) {
    var text = (question || "").trim();
    if (!text || busy) return;

    // A chip, a card or the CV pill is a fresh request, so it ends a
    // half-finished booking conversation instead of answering it.
    if (fromUi && booking) booking = null;

    if (booking) {
      addBubble("user", text);
      history.push({ role: "user", content: text });
      if (history.length > 12) history = history.slice(-8);
      input.value = "";
      handleBookingAnswer(text);
      focusInput();
      return;
    }

    addBubble("user", text);
    history.push({ role: "user", content: text });

    input.value = "";

    // Booking questions are answered here rather than by the model, so the
    // details end up in the link exactly as the visitor typed them.
    if (BOOKING_INTENT.test(text)) {
      startBooking();
      return;
    }

    setBusy(true);
    var typing = addTyping();

    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = window.setTimeout(function () { if (controller) controller.abort(); }, 30000);

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-8) }),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { ok: res.ok, status: res.status, data: data };
      });
    }).then(function (out) {
      typing.remove();
      if (out.ok && out.data && out.data.reply) {
        addBubble("bot", out.data.reply);
        history.push({ role: "assistant", content: out.data.reply });
        return;
      }
      if (out.status === 429) {
        addBubble("bot", out.data.message || "I'm busy right now. Please try again in a little while, or email Ahmed at ahmednageeb1307@gmail.com.");
        return;
      }
      if (out.status === 400) {
        addBubble("bot", "That question did not come through. Try rephrasing it.");
        return;
      }
      addBubble("bot", (out.data && out.data.message) || "The assistant is unavailable right now. Please try again shortly, or email Ahmed at ahmednageeb1307@gmail.com.");
    }).catch(function () {
      typing.remove();
      addBubble("bot", "I couldn't reach the assistant. Check your connection and try again, or email Ahmed at ahmednageeb1307@gmail.com.");
    }).then(function () {
      window.clearTimeout(timer);
      history = history.slice(-8);
      setBusy(false);
      if (input) input.focus({ preventScroll: true });
    });
  }

  if (launcher) launcher.addEventListener("click", open);
  if (closeBtn) closeBtn.addEventListener("click", close);

  document.querySelectorAll("[data-cvchat-open]").forEach(function (btn) {
    btn.addEventListener("click", function (event) {
      event.preventDefault();
      open();
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    ask(input.value);
  });

  var CV_URL = "https://amnh30.github.io/ahmednageeb/assets/Ahmed-Nageeb-CV.pdf";
  var cvSent = false;

  function sendCv() {
    booking = null;
    addBubble("user", "Send me the CV");
    var row = addBubble("bot", "Here is Ahmed's CV as a PDF - the download starts on its own, and this link stays here if you want it again.");
    var bubble = row ? row.querySelector(".cvchat-bubble") : null;
    if (bubble) {
      var link = document.createElement("a");
      link.className = "cvchat-cvlink";
      link.href = CV_URL;
      link.setAttribute("download", "Ahmed-Nageeb-CV.pdf");
      link.setAttribute("rel", "noopener");
      link.textContent = "Download Ahmed's CV (PDF)";
      bubble.appendChild(link);
      if (!cvSent) {
        cvSent = true;
        try { link.click(); } catch (err) { /* the visible link still works */ }
      }
    }
    if (input) input.focus({ preventScroll: true });
  }

  if (chips) {
    chips.addEventListener("click", function (event) {
      if (event.target.closest("#cvChatBook")) { startBooking(); return; }
      var cv = event.target.closest("#cvChatCv");
      if (cv) { sendCv(); return; }
      var btn = event.target.closest("button[data-q]");
      if (btn) ask(btn.getAttribute("data-q"), true);
    });
  }

  // ---------------------------------------------------------------------
  // Click-to-ask: every readable thing on a page explains itself.
  //
  // Two passes. The specific rules below know the portfolio's own cards and
  // ask a sharper question about each. A generic pass then covers every
  // remaining line of text - headings, eyebrow labels, paragraphs, list
  // items, table cells, small print - on every page of the site.
  //
  // Anything that already has a job keeps it: links navigate, buttons act,
  // the nav scrolls to its section, form controls take input. None of those
  // is turned into a chat trigger.
  // ---------------------------------------------------------------------
  function flatText(el) {
    return (el ? el.textContent : "").replace(/\s+/g, " ").trim();
  }

  var CVASK_RULES = [
    {
      sel: "#certGrid .cert-card",
      build: function (card) {
        var acronym = flatText(card.querySelector(".cert-acronym"));
        var title = flatText(card.querySelector(".cert-title"));
        var name = acronym || title;
        if (acronym && title && title.toLowerCase().indexOf(acronym.toLowerCase()) === -1) {
          name = acronym + " (" + title + ")";
        }
        return name ? "What is " + name + " and why does it matter for Ahmed's work?" : "";
      }
    },
    {
      sel: ".cred-strip .cred-chip",
      build: function (chip) {
        var label = flatText(chip);
        return label ? "What is " + label + " and where does it fit in Ahmed's work?" : "";
      }
    },
    {
      sel: ".metric-card",
      build: function (card) {
        // The visible number is mid-animation on load, so the real value comes
        // from data-target and the label says what the figure counts.
        var label = flatText(card.querySelector(".metric-label"));
        var num = card.querySelector(".count-up[data-target]");
        var suffix = num && num.nextElementSibling ? flatText(num.nextElementSibling) : "";
        var value = num ? num.getAttribute("data-target") + suffix : "";
        var phrase = (value ? value + " " : "") + label;
        return phrase.trim()
          ? 'On Ahmed\'s site, a headline figure reads "' + phrase.trim() + '". What does it represent in his work?'
          : "";
      }
    },
    {
      sel: ".expertise-card",
      build: function (card) {
        var title = flatText(card.querySelector("h3"));
        if (!title) return "";
        var body = bodyUnder(card, card.querySelector("h3"));
        return body
          ? 'On Ahmed\'s site, under "' + title + '": "' + body + '". What does that cover in his work?'
          : "What does " + title + " cover in Ahmed's work?";
      }
    },
    {
      sel: ".pillar-card",
      build: function (card) {
        var title = flatText(card.querySelector("h3"));
        if (!title) return "";
        var body = bodyUnder(card, card.querySelector("h3"));
        return body
          ? 'On Ahmed\'s site, under "' + title + '": "' + body + '". What does that cover in his work?'
          : "Tell me about " + title + ".";
      }
    },
    {
      sel: "#projects .case-card",
      build: function (card) {
        var heading = flatText(card.querySelector("h3"));
        return heading ? "Tell me about the " + heading + " project." : "";
      }
    },
    {
      sel: "#experience .role-card",
      build: function (card) {
        var role = flatText(card.querySelector(".role-title"));
        var org = flatText(card.querySelector(".role-org a")) || flatText(card.querySelector(".role-org"));
        if (!role) return "";
        return org
          ? "What does Ahmed do as " + role + " at " + org + "?"
          : "Tell me about Ahmed's " + role + " role.";
      }
    },
    {
      sel: ".pub-card",
      build: function (card) {
        var head = card.querySelector("h3");
        var title = flatText(head);
        if (!title) return "";
        var body = bodyUnder(card, head);
        return body
          ? 'On Ahmed\'s site, the guide "' + title + '" is described as: "' + body + '". What is it about?'
          : "Tell me about the guide " + title + ".";
      }
    },
    {
      sel: ".edu-card",
      build: function (card) {
        var title = flatText(card.querySelector(".edu-school")) || flatText(card.querySelector("h3"));
        return title ? "Tell me about " + title + " in Ahmed's background." : "";
      }
    },
    {
      sel: ".service-card",
      build: function (card) {
        var head = card.querySelector("h2") || card.querySelector("h3");
        var title = flatText(head);
        if (!title) return "";
        var body = bodyUnder(card, head);
        return body
          ? 'On Ahmed\'s site, the service "' + title + '" is described as: "' + body + '". What does it involve?'
          : "Tell me about the " + title + " service.";
      }
    },
  ];

  // Every block of plain text is covered by the generic pass.
  var CVASK_TEXT = "h1, h2, h3, h4, h5, h6, p, li, dt, dd, blockquote, figcaption, small, td, th";
  // ...except anything with a job of its own, the site chrome, and the chat.
  var CVASK_SKIP = "a, button, input, textarea, select, label, summary, nav, header, " +
    ".cvchat, #cvChatPanel, #cvChatLauncher, .cvask-hint, script, style, noscript, " +
    "[hidden], [aria-hidden='true']";

  function clip(text, max) {
    if (text.length <= max) return text;
    return text.slice(0, max).replace(/[\s,;:.!?-]+\S*$/, "") + "\u2026";
  }

  // The heading a line sits under, so the assistant can explain the line in
  // the context of the card or section it belongs to instead of on its own.
  function contextLabel(el) {
    var node = el;
    for (var i = 0; i < 6 && node; i += 1) {
      node = node.parentElement;
      if (!node || !node.querySelector) continue;
      var head = node.querySelector("h1, h2, h3");
      // The element's own heading is not context for itself.
      if (head && head !== el && !el.contains(head) && flatText(head)) {
        return clip(flatText(head), 70);
      }
    }
    return "";
  }

  // The words a heading introduces inside its own block, so a heading can be
  // explained from what sits under it instead of from its label alone.
  function bodyUnder(el, head) {
    var block = el.closest ? el.closest(".pillar-card, .expertise-card, li, section, article, div") : null;
    if (!block) return "";
    var text = flatText(block);
    var heading = flatText(head || el);
    if (heading) text = text.split(heading).join(" ").replace(/\s+/g, " ").trim();
    return clip(text, 220);
  }

  function genericQuestion(el) {
    var text = flatText(el);
    var tag = el.tagName.toLowerCase();
    var isHeading = /^h[1-6]$/.test(tag) || el.classList.contains("eyebrow");
    // A two-word label such as "Week 1" has nothing to explain, so body text
    // has to carry a real sentence before it becomes a press target.
    if (text.length < (isHeading ? 4 : 25)) return "";
    var context = contextLabel(el);
    if (isHeading) {
      var under = bodyUnder(el, el);
      if (under && under.length > 40) {
        return 'On Ahmed\'s site, the heading "' + clip(text, 80) + '" introduces: "' + under +
          '". What does that mean?';
      }
      if (context && context.toLowerCase() !== text.toLowerCase()) {
        return 'On Ahmed\'s site, in "' + context + '": what does "' + clip(text, 90) + '" mean?';
      }
      return 'What does "' + clip(text, 90) + '" cover in Ahmed\'s work?';
    }
    if (context) {
      return 'On Ahmed\'s site, under "' + context + '": "' + clip(text, 170) + '". What does that mean?';
    }
    return 'Explain this line from Ahmed\'s portfolio: "' + clip(text, 180) + '"';
  }

  function wire(el, question, focusable) {
    if (!el || !question || el.hasAttribute("data-cvask")) return false;
    if (el.closest && el.closest(CVASK_SKIP)) return false;
    if (!el.getClientRects().length) return false;
    el.setAttribute("data-cvask", question);
    el.setAttribute("aria-label", "Ask the assistant about this");
    // Only the cards join the tab order. Adding a stop per paragraph would
    // make the keyboard path through a long page unusable.
    if (focusable) {
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
    }
    return true;
  }

  function wirePage(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var wired = 0;
    CVASK_RULES.forEach(function (rule) {
      Array.prototype.forEach.call(scope.querySelectorAll(rule.sel), function (el) {
        if (wire(el, rule.build(el), true)) wired += 1;
      });
    });
    Array.prototype.forEach.call(scope.querySelectorAll(CVASK_TEXT), function (el) {
      if (wire(el, genericQuestion(el), false)) wired += 1;
    });
    return wired;
  }

  (function wireClickToAsk() {
    wirePage(document);
    var heads = document.querySelectorAll("#expertise .section-head, #experience .section-head, #projects .section-head, #certifications .section-head, #education .section-head, #publications .section-head, #leadership .section-head");
    Array.prototype.forEach.call(heads, function (head) {
      if (head.querySelector(".cvask-hint")) return;
      var hint = document.createElement("p");
      hint.className = "cvask-hint";
      hint.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
        '<span>Press any entry to ask the assistant about it</span>';
      head.appendChild(hint);
    });
  })();

  // The scenario pages redraw the stage on every decision, so new text has to
  // be wired as it appears.
  if (window.MutationObserver) {
    var rewiring = false;
    new MutationObserver(function () {
      if (rewiring) return;
      rewiring = true;
      window.setTimeout(function () {
        rewiring = false;
        wirePage(document);
      }, 80);
    }).observe(document.body, { childList: true, subtree: true });
  }

  document.addEventListener("click", function (event) {
    var card = event.target.closest ? event.target.closest("[data-cvask]") : null;
    if (!card) return;
    if (event.target.closest("a, button, input, textarea, select, summary, label")) return;
    var selection = window.getSelection ? String(window.getSelection()) : "";
    if (selection.trim()) return;
    var question = card.getAttribute("data-cvask");
    if (!question) return;
    event.preventDefault();
    open();
    ask(question, true);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen()) close();
    if (event.key !== "Enter" && event.key !== " ") return;
    var active = document.activeElement;
    var card = active && active.closest ? active.closest("[data-cvask]") : null;
    if (!card) return;
    event.preventDefault();
    var question = card.getAttribute("data-cvask");
    if (!question) return;
    open();
    ask(question, true);
  });
})();
