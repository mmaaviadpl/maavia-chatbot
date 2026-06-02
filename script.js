// script.js — Maavia Portfolio Chatbot Frontend
// ─────────────────────────────────────────────────────────────────
// Handles: message sending, chat UI, typing indicator,
//          conversation history, suggestion chips, auto-resize
// ─────────────────────────────────────────────────────────────────

// ── State ─────────────────────────────────────────────────────
const conversationHistory = []; // Agent Skills: multi-turn memory
let isWaiting = false;

// ── DOM References ─────────────────────────────────────────────
const chatWindow = document.getElementById("chatWindow");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const suggestionsEl = document.getElementById("suggestions");
const modeBadge = document.getElementById("modeBadge");

// ── Init ───────────────────────────────────────────────────────
function init() {
  renderWelcome();
  bindEvents();
}

function renderWelcome() {
  const welcome = document.createElement("div");
  welcome.className = "welcome-message";
  welcome.innerHTML = `
    <span class="welcome-emoji">👋</span>
    <h2 class="welcome-title">Ask me anything about Maavia</h2>
    <p class="welcome-sub">
      I'm an AI assistant for Muhammad Maavia's portfolio. Ask about his work,
      projects, skills, or how to work with him.
    </p>
  `;
  chatWindow.appendChild(welcome);
}

// ── Event Binding ──────────────────────────────────────────────
function bindEvents() {
  sendBtn.addEventListener("click", handleSend);

  messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });

  messageInput.addEventListener("input", () => {
    autoResizeTextarea();
    toggleSendButton();
  });

  // Suggestion chips
  suggestionsEl.addEventListener("click", (e) => {
    const chip = e.target.closest(".suggestion-chip");
    if (!chip || isWaiting) return;
    const msg = chip.dataset.message;
    if (msg) {
      messageInput.value = msg;
      autoResizeTextarea();
      toggleSendButton();
      handleSend();
    }
  });
}

// ── Send Flow ──────────────────────────────────────────────────
async function handleSend() {
  const text = messageInput.value.trim();
  if (!text || isWaiting) return;

  // Clear input
  messageInput.value = "";
  autoResizeTextarea();
  toggleSendButton();

  // Hide suggestions after first message
  if (suggestionsEl.style.display !== "none") {
    suggestionsEl.style.opacity = "0";
    setTimeout(() => (suggestionsEl.style.display = "none"), 200);
  }

  // Remove welcome message on first real send
  const welcome = chatWindow.querySelector(".welcome-message");
  if (welcome) welcome.remove();

  // Append user message
  appendMessage("user", text);

  // Add to history (Agent Skills)
  conversationHistory.push({ role: "user", content: text });

  // Show typing indicator
  const typingEl = showTyping();
  isWaiting = true;
  sendBtn.disabled = true;

  try {
    const data = await fetchResponse(text);

    // Remove typing indicator
    typingEl.remove();

    // Append bot response
    appendMessage("bot", data.response);

    // Add assistant response to history
    conversationHistory.push({ role: "assistant", content: data.response });

    // Update mode badge
    if (data.mode === "live") {
      modeBadge.textContent = "Live · Claude AI";
      modeBadge.classList.add("live");
    }
  } catch (err) {
    typingEl.remove();
    appendError(err.message || "Something went wrong. Please try again.");
  }

  isWaiting = false;
  sendBtn.disabled = messageInput.value.trim() === "";
  messageInput.focus();
}

// ── API Call ───────────────────────────────────────────────────
async function fetchResponse(message) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      // Send conversation history for multi-turn context (Agent Skills)
      // Limit to last 10 turns to keep payload reasonable
      history: conversationHistory.slice(-10),
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `Server error: ${response.status}`);
  }

  return response.json();
}

// ── Message Rendering ──────────────────────────────────────────
function appendMessage(role, text) {
  const msgEl = document.createElement("div");
  msgEl.className = `message ${role}`;

  const iconEl = document.createElement("div");
  iconEl.className = "message-icon";
  iconEl.textContent = role === "user" ? "You" : "MM";

  const bubbleEl = document.createElement("div");
  bubbleEl.className = "message-bubble";
  bubbleEl.innerHTML = formatMessage(text);

  msgEl.appendChild(iconEl);
  msgEl.appendChild(bubbleEl);
  chatWindow.appendChild(msgEl);

  scrollToBottom();
}

function appendError(text) {
  const msgEl = document.createElement("div");
  msgEl.className = "message bot";

  const iconEl = document.createElement("div");
  iconEl.className = "message-icon";
  iconEl.textContent = "MM";

  const bubbleEl = document.createElement("div");
  bubbleEl.className = "error-bubble";
  bubbleEl.textContent = text;

  msgEl.appendChild(iconEl);
  msgEl.appendChild(bubbleEl);
  chatWindow.appendChild(msgEl);

  scrollToBottom();
}

// ── Text Formatting ────────────────────────────────────────────
// Converts markdown-lite syntax into HTML for bot messages
function formatMessage(text) {
  // Escape HTML
  let html = escapeHtml(text);

  // Bold: **text**
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

  // Links: [text](url)
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  // Bare URLs (not already in an anchor)
  html = html.replace(
    /(?<!['"=])(https?:\/\/[^\s<>"]+)/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  // Emoji bullet lines (lines starting with emoji)
  // Split into paragraphs on double newlines, and line breaks on single
  const paragraphs = html.split(/\n\n+/);
  html = paragraphs
    .map((para) => {
      const lines = para.split(/\n/);
      return `<p>${lines.join("<br />")}</p>`;
    })
    .join("");

  return html;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Typing Indicator ───────────────────────────────────────────
function showTyping() {
  const typingEl = document.createElement("div");
  typingEl.className = "typing-indicator";
  typingEl.innerHTML = `
    <div class="message-icon" style="background: linear-gradient(135deg, #7c5cfc, #a78bfa); color: #fff; width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:700; flex-shrink:0; margin-top:2px;">MM</div>
    <div class="typing-bubble">
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    </div>
  `;
  chatWindow.appendChild(typingEl);
  scrollToBottom();
  return typingEl;
}

// ── Utilities ──────────────────────────────────────────────────
function scrollToBottom() {
  requestAnimationFrame(() => {
    chatWindow.scrollTop = chatWindow.scrollHeight;
  });
}

function autoResizeTextarea() {
  messageInput.style.height = "auto";
  messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + "px";
}

function toggleSendButton() {
  const hasText = messageInput.value.trim().length > 0;
  sendBtn.disabled = !hasText || isWaiting;
}

// ── Start ──────────────────────────────────────────────────────
init();
