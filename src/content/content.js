// content.js — Floating "Read Aloud" button + status updates
// Plain script (content scripts cannot be ES modules in MV3)

let floatingButton = null;
let selectedText = "";
let currentStatus = "idle";

const style = document.createElement("style");
style.textContent = `
  @keyframes lazyreader-spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  .lazyreader-floating-btn {
    position: absolute; z-index: 2147483647;
    background: linear-gradient(135deg, #1e1e2e, #2a2a3d);
    color: #f9fafb; border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px; padding: 8px 16px; font-size: 13px; font-weight: 600;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    cursor: pointer; display: none; align-items: center; gap: 8px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.25), 0 0 0 1px rgba(255,255,255,0.05);
    transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    user-select: none; line-height: 1; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  }
  .lazyreader-floating-btn:hover {
    background: linear-gradient(135deg, #2a2a3d, #363650);
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.08);
  }
  .lazyreader-floating-btn:active { transform: translateY(0); }
  .lazyreader-floating-btn.loading { opacity: 0.85; cursor: wait; }
  .lazyreader-floating-btn .lr-spinner {
    animation: lazyreader-spin 1s linear infinite; display: inline-block; line-height: 0;
  }
`;
document.head.appendChild(style);

const ICON_SPEAKER = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
  <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`;

const ICON_STOP = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
  <rect x="4" y="4" width="16" height="16" rx="2"></rect></svg>`;

const ICON_LOADING = `<span class="lr-spinner"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
  <path d="M12 2a10 10 0 0 1 10 10" /></svg></span>`;

function createButton() {
  if (floatingButton) return;
  floatingButton = document.createElement("button");
  floatingButton.className = "lazyreader-floating-btn";
  updateButtonUI("idle");
  document.body.appendChild(floatingButton);

  floatingButton.addEventListener("mousedown", (e) => {
    e.preventDefault();
    e.stopPropagation();
  });
  floatingButton.addEventListener("click", () => {
    if (currentStatus === "playing") {
      chrome.runtime.sendMessage({ action: "stop_audio" });
    } else if (currentStatus === "idle" && selectedText) {
      chrome.runtime.sendMessage({ action: "read_text", text: selectedText });
      updateButtonUI("loading");
    }
  });
}

function updateButtonUI(status) {
  currentStatus = status;
  if (!floatingButton) return;
  floatingButton.classList.remove("loading");
  switch (status) {
    case "loading":
      floatingButton.classList.add("loading");
      floatingButton.innerHTML = ICON_LOADING + " Loading…";
      break;
    case "playing":
      floatingButton.innerHTML = ICON_STOP + " Stop";
      break;
    default:
      currentStatus = "idle";
      floatingButton.innerHTML = ICON_SPEAKER + " Read Aloud";
      break;
  }
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "tts_status") {
    updateButtonUI(msg.status);
    if (msg.status === "error" && msg.error)
      console.error("[LazyReader] TTS error:", msg.error);
  }
});

document.addEventListener("mouseup", (e) => {
  if (floatingButton && floatingButton.contains(e.target)) return;
  setTimeout(() => {
    const sel = window.getSelection();
    const text = sel.toString().trim();
    if (text.length > 0) {
      selectedText = text;
      showButton(sel);
    } else hideButton();
  }, 10);
});

document.addEventListener("mousedown", (e) => {
  if (
    floatingButton &&
    !floatingButton.contains(e.target) &&
    currentStatus === "idle"
  )
    hideButton();
});

function showButton(selection) {
  createButton();
  if (selection.rangeCount === 0) return;
  const rect = selection.getRangeAt(0).getBoundingClientRect();
  floatingButton.style.top = `${Math.max(4, rect.top + window.scrollY - 44)}px`;
  floatingButton.style.left = `${Math.max(4, rect.left + window.scrollX + rect.width / 2 - 60)}px`;
  floatingButton.style.display = "flex";
  updateButtonUI(currentStatus === "playing" ? "playing" : "idle");
}

function hideButton() {
  if (floatingButton) floatingButton.style.display = "none";
}
