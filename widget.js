/**
 * BotForge Chat Widget v1.0
 * Embed on any website: <script src="https://cdn.botforge.io/widget.js"></script>
 *
 * Config (window.BotForgeConfig):
 *   botId        - required, your bot's unique ID
 *   apiBase      - optional, API endpoint (default: https://api.botforge.io)
 *   primaryColor - hex color, default #7c5cfc
 *   position     - "bottom-right" | "bottom-left"
 *   greeting     - initial message shown by bot
 *   title        - bot display name in widget header
 *   avatar       - emoji or image URL
 *   showBranding - boolean, show "Powered by BotForge"
 */
(function () {
  "use strict";

  const cfg = window.BotForgeConfig || {};
  const BOT_ID = cfg.botId || "demo";
  const API_BASE = cfg.apiBase || "https://api.botforge.io";
  const COLOR = cfg.primaryColor || "#7c5cfc";
  const POSITION = cfg.position || "bottom-right";
  const GREETING = cfg.greeting || "Hallo! Wie kann ich dir helfen? 👋";
  const TITLE = cfg.title || "Support";
  const AVATAR = cfg.avatar || "🤖";
  const BRANDING = cfg.showBranding !== false;
  const SESSION_ID = "bf_" + Math.random().toString(36).slice(2);

  // ── Inject Styles ──────────────────────────────────────────────
  const style = document.createElement("style");
  style.textContent = `
    #bf-widget-btn {
      position: fixed;
      ${POSITION === "bottom-left" ? "left: 24px" : "right: 24px"};
      bottom: 24px;
      width: 56px; height: 56px;
      border-radius: 50%;
      background: ${COLOR};
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 20px rgba(0,0,0,.3), 0 0 0 0 ${COLOR}66;
      z-index: 99999;
      font-size: 24px;
      display: flex; align-items: center; justify-content: center;
      transition: transform .2s, box-shadow .2s;
      animation: bf-pulse 2.5s ease-in-out infinite;
    }
    #bf-widget-btn:hover {
      transform: scale(1.1);
      box-shadow: 0 6px 28px rgba(0,0,0,.4), 0 0 0 8px ${COLOR}22;
    }
    @keyframes bf-pulse {
      0%,100% { box-shadow: 0 4px 20px rgba(0,0,0,.3), 0 0 0 0 ${COLOR}55; }
      50%      { box-shadow: 0 4px 20px rgba(0,0,0,.3), 0 0 0 10px ${COLOR}00; }
    }
    #bf-chat-window {
      position: fixed;
      ${POSITION === "bottom-left" ? "left: 24px" : "right: 24px"};
      bottom: 92px;
      width: 360px;
      max-height: 520px;
      background: #ffffff;
      border-radius: 16px;
      box-shadow: 0 20px 60px rgba(0,0,0,.2), 0 0 0 1px rgba(0,0,0,.06);
      z-index: 99998;
      display: flex; flex-direction: column;
      overflow: hidden;
      opacity: 0; pointer-events: none;
      transform: translateY(16px) scale(0.97);
      transition: opacity .25s, transform .25s;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    #bf-chat-window.open {
      opacity: 1; pointer-events: all;
      transform: translateY(0) scale(1);
    }
    #bf-header {
      padding: 14px 16px;
      background: ${COLOR};
      color: white;
      display: flex; align-items: center; gap: 10px;
    }
    #bf-header-avatar {
      width: 36px; height: 36px;
      border-radius: 50%;
      background: rgba(255,255,255,.2);
      display: flex; align-items: center; justify-content: center;
      font-size: 18px;
    }
    #bf-header-info { flex: 1; }
    #bf-header-name { font-weight: 700; font-size: 14px; }
    #bf-header-status {
      font-size: 11px; opacity: .85;
      display: flex; align-items: center; gap: 4px;
    }
    #bf-header-status::before {
      content: '';
      display: inline-block;
      width: 6px; height: 6px;
      border-radius: 50%; background: #4ade80;
    }
    #bf-close-btn {
      background: rgba(255,255,255,.2); border: none;
      color: white; width: 28px; height: 28px;
      border-radius: 50%; cursor: pointer; font-size: 14px;
      display: flex; align-items: center; justify-content: center;
      transition: background .15s;
    }
    #bf-close-btn:hover { background: rgba(255,255,255,.35); }
    #bf-messages {
      flex: 1; overflow-y: auto; padding: 16px;
      display: flex; flex-direction: column; gap: 10px;
      max-height: 360px;
      background: #f8f9fb;
    }
    #bf-messages::-webkit-scrollbar { width: 4px; }
    #bf-messages::-webkit-scrollbar-thumb { background: #ddd; border-radius: 2px; }
    .bf-msg-wrap { display: flex; gap: 6px; }
    .bf-msg-wrap.user { flex-direction: row-reverse; }
    .bf-msg-avatar {
      width: 28px; height: 28px; border-radius: 50%;
      background: ${COLOR}22; color: ${COLOR};
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; flex-shrink: 0; align-self: flex-end;
    }
    .bf-bubble {
      max-width: 75%; padding: 9px 12px;
      border-radius: 14px; font-size: 13.5px; line-height: 1.5;
      color: #222;
    }
    .bf-bubble.bot {
      background: white;
      box-shadow: 0 1px 4px rgba(0,0,0,.08);
      border-bottom-left-radius: 4px;
    }
    .bf-bubble.user {
      background: ${COLOR}; color: white;
      border-bottom-right-radius: 4px;
    }
    .bf-typing {
      display: flex; gap: 4px; padding: 10px 14px;
      background: white; border-radius: 14px; border-bottom-left-radius: 4px;
      box-shadow: 0 1px 4px rgba(0,0,0,.08);
      align-self: flex-start;
    }
    .bf-dot {
      width: 7px; height: 7px; border-radius: 50%;
      background: #bbb; animation: bf-bounce .8s infinite;
    }
    .bf-dot:nth-child(2) { animation-delay: .15s; }
    .bf-dot:nth-child(3) { animation-delay: .3s; }
    @keyframes bf-bounce {
      0%,80%,100% { transform: translateY(0); }
      40% { transform: translateY(-6px); }
    }
    #bf-input-row {
      padding: 12px;
      border-top: 1px solid #eee;
      display: flex; gap: 8px;
      background: white;
    }
    #bf-input {
      flex: 1; border: 1.5px solid #e5e7eb;
      border-radius: 20px; padding: 8px 14px;
      font-size: 13px; outline: none;
      font-family: inherit;
      transition: border-color .15s;
    }
    #bf-input:focus { border-color: ${COLOR}; }
    #bf-send {
      width: 36px; height: 36px; border-radius: 50%;
      background: ${COLOR}; border: none; color: white;
      cursor: pointer; font-size: 15px;
      display: flex; align-items: center; justify-content: center;
      transition: all .15s; flex-shrink: 0;
    }
    #bf-send:hover { filter: brightness(1.1); transform: scale(1.05); }
    #bf-branding {
      text-align: center; padding: 6px;
      font-size: 10px; color: #bbb; background: white;
      border-top: 1px solid #f0f0f0;
    }
    #bf-branding a { color: #bbb; text-decoration: none; }
    #bf-branding a:hover { color: ${COLOR}; }
    .bf-time {
      font-size: 10px; color: #aaa;
      text-align: center; margin: 4px 0;
    }
    #bf-suggestions {
      display: flex; flex-wrap: wrap; gap: 6px;
      padding: 0 16px 10px;
      background: #f8f9fb;
    }
    .bf-suggestion {
      padding: 5px 12px; border-radius: 20px;
      border: 1.5px solid ${COLOR}; color: ${COLOR};
      font-size: 12px; cursor: pointer;
      background: white; transition: all .15s;
      font-family: inherit;
    }
    .bf-suggestion:hover { background: ${COLOR}; color: white; }
    @media (max-width: 420px) {
      #bf-chat-window {
        width: calc(100vw - 16px);
        ${POSITION === "bottom-left" ? "left: 8px" : "right: 8px"};
        bottom: 80px;
      }
    }
  `;
  document.head.appendChild(style);

  // ── Build HTML ─────────────────────────────────────────────────
  const now = () => new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

  const btn = document.createElement("button");
  btn.id = "bf-widget-btn";
  btn.innerHTML = `<span id="bf-btn-icon">${AVATAR}</span>`;
  btn.setAttribute("aria-label", "Chat öffnen");

  const win = document.createElement("div");
  win.id = "bf-chat-window";
  win.setAttribute("role", "dialog");
  win.setAttribute("aria-label", "Chat-Fenster");
  win.innerHTML = `
    <div id="bf-header">
      <div id="bf-header-avatar">${AVATAR}</div>
      <div id="bf-header-info">
        <div id="bf-header-name">${TITLE}</div>
        <div id="bf-header-status">Online · Antwortet sofort</div>
      </div>
      <button id="bf-close-btn" aria-label="Chat schließen">✕</button>
    </div>
    <div id="bf-messages" role="log" aria-live="polite"></div>
    <div id="bf-suggestions"></div>
    <div id="bf-input-row">
      <input id="bf-input" type="text" placeholder="Nachricht eingeben..." autocomplete="off" aria-label="Nachricht">
      <button id="bf-send" aria-label="Senden">↑</button>
    </div>
    ${BRANDING ? '<div id="bf-branding">Powered by <a href="https://botforge.io" target="_blank">BotForge</a></div>' : ''}
  `;

  document.body.appendChild(btn);
  document.body.appendChild(win);

  const messagesEl = win.querySelector("#bf-messages");
  const inputEl = win.querySelector("#bf-input");
  const suggestionsEl = win.querySelector("#bf-suggestions");

  // ── State ──────────────────────────────────────────────────────
  let isOpen = false;
  let isTyping = false;
  const history = [];

  // ── Helpers ───────────────────────────────────────────────────
  function addMsg(text, role) {
    const wrap = document.createElement("div");
    wrap.className = `bf-msg-wrap ${role}`;

    const bubble = document.createElement("div");
    bubble.className = `bf-bubble ${role}`;
    bubble.textContent = text;

    if (role === "bot") {
      const av = document.createElement("div");
      av.className = "bf-msg-avatar";
      av.textContent = AVATAR;
      wrap.appendChild(av);
    }
    wrap.appendChild(bubble);
    messagesEl.appendChild(wrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    history.push({ role: role === "user" ? "user" : "assistant", content: text });
  }

  function showTyping() {
    const t = document.createElement("div");
    t.id = "bf-typing-indicator";
    t.className = "bf-msg-wrap bot";
    t.innerHTML = `
      <div class="bf-msg-avatar">${AVATAR}</div>
      <div class="bf-typing">
        <div class="bf-dot"></div>
        <div class="bf-dot"></div>
        <div class="bf-dot"></div>
      </div>`;
    messagesEl.appendChild(t);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function hideTyping() {
    const t = document.getElementById("bf-typing-indicator");
    if (t) t.remove();
  }

  function setSuggestions(items) {
    suggestionsEl.innerHTML = "";
    if (!items || !items.length) return;
    items.forEach(s => {
      const b = document.createElement("button");
      b.className = "bf-suggestion";
      b.textContent = s;
      b.onclick = () => { sendMsg(s); suggestionsEl.innerHTML = ""; };
      suggestionsEl.appendChild(b);
    });
  }

  // ── API Call ──────────────────────────────────────────────────
  async function callAPI(userMsg) {
    const payload = {
      bot_id: BOT_ID,
      session_id: SESSION_ID,
      message: userMsg,
      history: history.slice(-10), // last 10 messages for context
    };

    try {
      const res = await fetch(`${API_BASE}/v1/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Widget-Origin": window.location.hostname,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("API error " + res.status);
      const data = await res.json();
      return data;
    } catch (e) {
      console.warn("[BotForge] API unreachable, using demo mode:", e.message);
      // Demo fallback when API not connected
      return demoResponse(userMsg);
    }
  }

  function demoResponse(msg) {
    const m = msg.toLowerCase();
    const responses = [
      [/preis|kosten|plan|abo/, "Unsere Pläne starten ab €29/Monat für den Starter-Plan. Den vollen Überblick findest du auf unserer Preisseite!", ["Preisseite öffnen", "Demo buchen"]],
      [/rückgabe|return|zurück/, "Du kannst Produkte innerhalb von 30 Tagen zurückgeben. Sende uns einfach eine E-Mail mit deiner Bestellnummer.", ["E-Mail senden", "FAQ öffnen"]],
      [/hallo|hi|hey|guten/, `Hallo! Schön, dass du da bist! Wie kann ich dir helfen? 😊`, ["Preise anzeigen", "Demo buchen", "Support"]],
      [/demo|termin/, "Ich buche dir gerne eine Demo! Klicke einfach auf den Link: calendly.com/demo 📅", ["Demo jetzt buchen"]],
      [/danke/, "Gern geschehen! Gibt es noch etwas, wobei ich helfen kann? 😊", []],
    ];

    const match = responses.find(([re]) => re.test(m));
    if (match) return { reply: match[1], suggestions: match[2] };
    return {
      reply: "Das ist eine gute Frage! Ich schaue das gerne für dich nach. Unser Team ist auch täglich von 9-18 Uhr erreichbar.",
      suggestions: ["FAQ öffnen", "Team kontaktieren"]
    };
  }

  // ── Send Message ──────────────────────────────────────────────
  async function sendMsg(text) {
    const msg = (text || inputEl.value).trim();
    if (!msg || isTyping) return;
    inputEl.value = "";
    suggestionsEl.innerHTML = "";
    isTyping = true;
    inputEl.disabled = true;

    addMsg(msg, "user");
    showTyping();

    await new Promise(r => setTimeout(r, 600 + Math.random() * 600));
    const data = await callAPI(msg);
    hideTyping();
    addMsg(data.reply, "bot");

    if (data.suggestions && data.suggestions.length) {
      setSuggestions(data.suggestions);
    }

    isTyping = false;
    inputEl.disabled = false;
    inputEl.focus();
  }

  // ── Toggle ────────────────────────────────────────────────────
  function toggle() {
    isOpen = !isOpen;
    win.classList.toggle("open", isOpen);
    btn.querySelector("#bf-btn-icon").textContent = isOpen ? "✕" : AVATAR;
    if (isOpen && messagesEl.children.length === 0) {
      setTimeout(() => {
        addMsg(GREETING, "bot");
        setSuggestions(["Preise anzeigen", "Demo buchen", "Hilfe"]);
      }, 300);
      inputEl.focus();
    }
  }

  btn.addEventListener("click", toggle);
  win.querySelector("#bf-close-btn").addEventListener("click", () => { isOpen = true; toggle(); });
  win.querySelector("#bf-send").addEventListener("click", () => sendMsg());
  inputEl.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMsg(); } });

  // ── Expose public API ─────────────────────────────────────────
  window.BotForge = {
    open: () => { if (!isOpen) toggle(); },
    close: () => { if (isOpen) toggle(); },
    sendMessage: sendMsg,
    version: "1.0.0",
  };

  console.log(`[BotForge] Widget v1.0 loaded (bot: ${BOT_ID})`);
})();
