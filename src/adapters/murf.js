import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class MurfAdapter extends BaseAdapter {
  get id() {
    return "murf";
  }
  get name() {
    return "Murf AI";
  }
  get category() {
    return "global";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://murf.ai/dashboard";
  }

  async fetchVoices(auth) {
    const res = await fetch("https://global.api.murf.ai/v1/speech/voices", {
      headers: { "api-key": auth.apiKey, Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`Murf AI: ${res.status} — check your API key`);
    const data = await res.json();
    const voices = Array.isArray(data) ? data : data.voices || data.data || [];
    return voices.map((v) => ({
      id: v.voiceId || v.voice_id || v.id,
      name: v.displayName || v.name || v.voiceId,
      gender: v.gender || null,
      language: v.locale || null,
    }));
  }

  buildStreamRequest(text, voiceId, auth, options = {}) {
    return {
      url: "https://global.api.murf.ai/v1/speech/stream",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": auth.apiKey,
      },
      body: JSON.stringify({
        text,
        voiceId,
        model: "FALCON",
        format: "MP3",
        sampleRate: 24000,
        channelType: "MONO",
      }),
    };
  }
}

registerAdapter(new MurfAdapter());
export { MurfAdapter };
