// Offscreen TTS playback — uses adapters to stream audio
// Supports both Web Speech API and HTTP streaming via adapter pattern

import { getAdapter } from "../adapters/all.js";

let audio = null;
let mediaSource = null;
let abortController = null;
let currentUtterance = null;

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.target !== "offscreen") return;
  if (msg.action === "play_tts") playTTS(msg.text, msg.settings);
  else if (msg.action === "stop_tts") {
    stopAll();
    sendStatus("stopped");
  }
});

function sendStatus(status, error) {
  chrome.runtime.sendMessage({ action: "tts_status", status, error });
}

function stopAll() {
  if (abortController) {
    abortController.abort();
    abortController = null;
  }
  if (audio) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio = null;
  }
  if (mediaSource && mediaSource.readyState === "open") {
    try {
      mediaSource.endOfStream();
    } catch (_) {}
  }
  mediaSource = null;
  if (currentUtterance) {
    speechSynthesis.cancel();
    currentUtterance = null;
  }
}

async function playTTS(text, settings) {
  stopAll();
  sendStatus("loading");

  const adapter = getAdapter(settings.serviceId);
  if (!adapter) {
    sendStatus("error", `Unknown service: ${settings.serviceId}`);
    return;
  }

  if (adapter.type === "webspeech") {
    playWebSpeech(text, settings);
  } else {
    await playHTTPStream(text, adapter, settings);
  }
}

// ── Web Speech API ───────────────────────────────────────────────────────────
function playWebSpeech(text, settings) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = settings.pace || 1;
  const voices = speechSynthesis.getVoices();
  if (settings.voiceId) {
    const match = voices.find((v) => v.name === settings.voiceId);
    if (match) utterance.voice = match;
  }
  utterance.onstart = () => sendStatus("playing");
  utterance.onend = () => {
    currentUtterance = null;
    sendStatus("ended");
  };
  utterance.onerror = (e) => {
    currentUtterance = null;
    if (e.error === "canceled" || e.error === "interrupted") return;
    sendStatus("error", e.error || "Speech synthesis error");
  };
  currentUtterance = utterance;
  speechSynthesis.speak(utterance);
}

// ── HTTP streaming via adapter ───────────────────────────────────────────────
async function playHTTPStream(text, adapter, settings) {
  abortController = new AbortController();
  try {
    const req = adapter.buildStreamRequest(
      text,
      settings.voiceId,
      settings.auth || {},
      {
        language: settings.language,
        pace: settings.pace,
        temperature: settings.temperature,
      },
    );

    const response = await fetch(req.url, {
      method: req.method,
      headers: req.headers,
      body: req.body,
      signal: abortController.signal,
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errText}`);
    }

    if (
      typeof MediaSource !== "undefined" &&
      MediaSource.isTypeSupported(adapter.audioMimeType)
    ) {
      await streamWithMediaSource(response, adapter.audioMimeType);
    } else {
      await playWithBlob(response);
    }
  } catch (err) {
    if (err.name === "AbortError") return;
    console.error("TTS Error:", err);
    sendStatus("error", err.message);
  }
}

async function streamWithMediaSource(response, mimeType) {
  const reader = response.body.getReader();
  mediaSource = new MediaSource();
  audio = new Audio();
  const url = URL.createObjectURL(mediaSource);
  audio.src = url;
  audio.onended = () => {
    URL.revokeObjectURL(url);
    sendStatus("ended");
  };
  audio.onerror = () => {
    URL.revokeObjectURL(url);
    sendStatus("error", "Audio playback error");
  };

  await new Promise((resolve, reject) => {
    mediaSource.addEventListener("sourceopen", async () => {
      const sb = mediaSource.addSourceBuffer(mimeType);
      const queue = [];
      let done = false,
        started = false;

      function drain() {
        if (!sb.updating && queue.length) sb.appendBuffer(queue.shift());
      }

      sb.addEventListener("updateend", () => {
        if (!started) {
          started = true;
          audio
            .play()
            .then(() => sendStatus("playing"))
            .catch(reject);
        }
        if (queue.length) drain();
        else if (done && mediaSource.readyState === "open") {
          mediaSource.endOfStream();
          resolve();
        }
      });

      try {
        while (true) {
          const { done: d, value } = await reader.read();
          if (d) {
            done = true;
            if (
              !sb.updating &&
              !queue.length &&
              mediaSource.readyState === "open"
            ) {
              mediaSource.endOfStream();
              resolve();
            }
            break;
          }
          queue.push(value);
          drain();
        }
      } catch (e) {
        reject(e);
      }
    });
  });
}

async function playWithBlob(response) {
  const blob = await response.blob();
  audio = new Audio();
  const url = URL.createObjectURL(blob);
  audio.src = url;
  audio.onended = () => {
    URL.revokeObjectURL(url);
    sendStatus("ended");
  };
  audio.onerror = () => {
    URL.revokeObjectURL(url);
    sendStatus("error", "Audio playback error");
  };
  await audio.play();
  sendStatus("playing");
}
