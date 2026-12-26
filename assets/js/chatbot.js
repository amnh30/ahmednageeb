/* CV chat widget for Ahmed Nageeb's portfolio.
   Talks only to the Cloudflare Worker; no key lives in this file. */
(function () {
  "use strict";

  // Filled in after the Worker is deployed.
  var ENDPOINT = "https://ahmed-cv-chat.amn951753.workers.dev";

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
    // The starter row comes back every time the chat is opened and hides again
    // after the first message of that session.
    if (chips) {
      chips.removeAttribute("hidden");
      chips.querySelectorAll("button[hidden]").forEach(function (b) { b.removeAttribute("hidden"); });
    }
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

  function ask(question) {
    var text = (question || "").trim();
    if (!text || busy) return;

    if (chips) chips.setAttribute("hidden", "");
    addBubble("user", text);
    history.push({ role: "user", content: text });

    input.value = "";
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
    if (chips) chips.setAttribute("hidden", "");
    addBubble("user", "Send me the CV");
    var row = addBubble("bot", "Here is Ahmed's CV as a PDF - the download starts on its own, and this link stays here if you want it again.");
    var bubble = row ? row.querySelector(".cvchat-bubble") : null;
    if (bubble) {
      var link = document.createElement("a");
      link.className = "cvchat-cvlink";
      link.href = CV_URL;
      link.setAttribute("download", "Ahmed-Nageeb-CV.pdf");
      link.setAttribute("target", "_blank");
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
      var cv = event.target.closest("#cvChatCv");
      if (cv) { sendCv(); return; }
      var btn = event.target.closest("button[data-q]");
      if (btn) ask(btn.getAttribute("data-q"));
    });
  }

  // Click-to-ask: every certificate, case study and role card is a press
  // target that opens the chat with a question about that specific item.
  function flatText(el) {
    return (el ? el.textContent : "").replace(/\s+/g, " ").trim();
  }

  function questionForCard(card) {
    if (card.classList.contains("cert-card")) {
      var acronym = flatText(card.querySelector(".cert-acronym"));
      var title = flatText(card.querySelector(".cert-title"));
      var name = acronym || title;
      if (acronym && title && title.toLowerCase().indexOf(acronym.toLowerCase()) === -1) {
        name = acronym + " (" + title + ")";
      }
      return name ? "What is " + name + " and why does it matter for Ahmed's work?" : "";
    }
    if (card.classList.contains("case-card")) {
      var heading = flatText(card.querySelector("h3"));
      return heading ? "Tell me about the " + heading + " project." : "";
    }
    if (card.classList.contains("role-card")) {
      var role = flatText(card.querySelector(".role-title"));
      var org = flatText(card.querySelector(".role-org a")) || flatText(card.querySelector(".role-org"));
      if (!role) return "";
      return org
        ? "What does Ahmed do as " + role + " at " + org + "?"
        : "Tell me about Ahmed's " + role + " role.";
    }
    return "";
  }

  (function wireClickToAsk() {
    var cards = document.querySelectorAll("#certGrid .cert-card, #projects .case-card, #experience .role-card");
    var wired = 0;
    Array.prototype.forEach.call(cards, function (card) {
      var question = questionForCard(card);
      if (!question) return;
      card.setAttribute("data-cvask", question);
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", "Ask the assistant about this entry");
      wired += 1;
    });
    if (!wired) return;
    var heads = document.querySelectorAll("#certifications .section-head, #projects .section-head, #experience .section-head");
    Array.prototype.forEach.call(heads, function (head) {
      if (head.querySelector(".cvask-hint")) return;
      var hint = document.createElement("p");
      hint.className = "cvask-hint";
      hint.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
        '<span>Press any entry to ask the assistant about it</span>';
      head.appendChild(hint);
    });
  })();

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
    ask(question);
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
    ask(question);
  });
})();
