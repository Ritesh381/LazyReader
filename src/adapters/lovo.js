import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class LovoAdapter extends BaseAdapter {
  get id() {
    return "lovo";
  }
  get name() {
    return "Lovo AI";
  }
  get category() {
    return "global";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://app.genny.lovo.ai/settings/api";
  }

  async fetchVoices(auth) {
    const res = await fetch("https://api.genny.lovo.ai/api/v1/speakers", {
      headers: { "X-API-KEY": auth.apiKey, Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`Lovo AI: ${res.status} — check your API key`);
    const data = await res.json();
    const speakers = data.data || data || [];
    return speakers.slice(0, 60).map((v) => ({
      id: v.id || v.speakerId,
      name: v.displayName || v.name || v.id,
      gender: v.gender || null,
      language: v.locale || v.language || null,
    }));
  }

  // Lovo uses sync TTS — returns complete audio (no true stream).
  // We use it as a "fetch all then play" fallback in offscreen.js.
  buildStreamRequest(text, voiceId, auth, options = {}) {
    return {
      url: "https://api.genny.lovo.ai/api/v1/tts/sync",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": auth.apiKey,
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        speaker: voiceId,
        text,
        speed: options.pace || 1,
      }),
    };
  }
}

registerAdapter(new LovoAdapter());
export { LovoAdapter };
