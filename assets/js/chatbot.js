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
    applyLauncherVisibility();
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
    applyLauncherVisibility();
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

  // The floating button steps aside whenever it would sit on top of the footer,
  // the contact links, the hero buttons, the contact section or the nav.
  var GUARD_SELECTOR = "footer, .hero-channels, .hero-cta-row a, .hero-cta-row button, #contact a, #contact button, .navbar a, .navbar button";

  function pointBlocked() {
    if (!launcher) return false;
    var r = launcher.getBoundingClientRect();
    if (!r.width) return false;
    var points = [
      [r.left + 6, r.top + 6],
      [r.right - 6, r.top + 6],
      [r.left + 6, r.bottom - 6],
      [r.right - 6, r.bottom - 6],
      [(r.left + r.right) / 2, (r.top + r.bottom) / 2]
    ];
    var previous = launcher.style.pointerEvents;
    launcher.style.pointerEvents = "none";
    var hit = false;
    for (var i = 0; i < points.length && !hit; i++) {
      var stack = document.elementsFromPoint(points[i][0], points[i][1]) || [];
      for (var j = 0; j < stack.length; j++) {
        var el = stack[j];
        if (!el || el === launcher || (launcher.contains && launcher.contains(el))) continue;
        if (el.closest && el.closest("footer")) { hit = true; break; }
        var target = el.closest ? el.closest("a, button, input, select, textarea") : null;
        if (target && target.closest(GUARD_SELECTOR)) { hit = true; break; }
      }
    }
    launcher.style.pointerEvents = previous;
    return hit;
  }

  function applyLauncherVisibility() {
    if (!launcher) return;
    launcher.classList.toggle("is-hidden", !isOpen() && pointBlocked());
  }

  var ticking = false;
  function onViewportChange() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      applyLauncherVisibility();
    });
  }

  window.addEventListener("scroll", onViewportChange, { passive: true });
  window.addEventListener("resize", function () {
    applyLauncherVisibility();
    syncViewport();
  });
  window.addEventListener("orientationchange", function () {
    window.setTimeout(function () { applyLauncherVisibility(); syncViewport(); }, 250);
  });
  if (vv) {
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);
  }
  applyLauncherVisibility();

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

  if (chips) {
    chips.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-q]");
      if (btn) ask(btn.getAttribute("data-q"));
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen()) close();
  });
})();
