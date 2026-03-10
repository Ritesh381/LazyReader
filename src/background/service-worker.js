// Service Worker — routes messages between content script ↔ offscreen document
// Does NOT need adapter knowledge — just reads settings and forwards messages.

const SETTING_DEFAULTS = {
  serviceId: "webspeech",
  auth: {},
  voiceId: "",
  language: "en-IN",
  pace: 1,
  temperature: 0.6,
};

async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(SETTING_DEFAULTS, (s) => resolve(s));
  });
}

let activeTabId = null;
let creatingOffscreen = null;

async function ensureOffscreenDocument() {
  const contexts = await chrome.runtime.getContexts({
    contextTypes: ["OFFSCREEN_DOCUMENT"],
  });
  if (contexts.length > 0) return;
  if (creatingOffscreen) {
    await creatingOffscreen;
    return;
  }
  creatingOffscreen = chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["AUDIO_PLAYBACK"],
    justification: "Playing TTS audio",
  });
  await creatingOffscreen;
  creatingOffscreen = null;
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.target === "offscreen") return;

  if (msg.action === "read_text" && msg.text) {
    activeTabId = sender.tab?.id ?? null;
    getSettings().then((settings) => {
      ensureOffscreenDocument().then(() => {
        chrome.runtime.sendMessage({
          target: "offscreen",
          action: "play_tts",
          text: msg.text,
          settings,
        });
      });
    });
    return false;
  }

  if (msg.action === "stop_audio") {
    chrome.runtime.sendMessage({ target: "offscreen", action: "stop_tts" });
    return false;
  }

  if (msg.action === "tts_status") {
    if (activeTabId != null) {
      chrome.tabs.sendMessage(activeTabId, {
        action: "tts_status",
        status: msg.status,
        error: msg.error,
      });
    }
    return false;
  }
});
