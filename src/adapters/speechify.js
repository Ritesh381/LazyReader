import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class SpeechifyAdapter extends BaseAdapter {
  get id() {
    return "speechify";
  }
  get name() {
    return "Speechify";
  }
  get category() {
    return "global";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://studio.speechify.com/settings/api";
  }

  async fetchVoices(auth) {
    const res = await fetch("https://api.sws.speechify.com/v1/voices", {
      headers: {
        Authorization: `Bearer ${auth.apiKey}`,
        Accept: "application/json",
      },
    });
    if (!res.ok)
      throw new Error(`Speechify: ${res.status} — check your API key`);
    const data = await res.json();
    const voices = Array.isArray(data) ? data : data.voices || data.data || [];
    return voices.map((v) => ({
      id: v.id || v.name,
      name: v.display_name || v.name || v.id,
      gender: v.gender || null,
      language: v.models?.[0]?.languages?.[0] || v.language || null,
    }));
  }

  buildStreamRequest(text, voiceId, auth) {
    return {
      url: "https://api.sws.speechify.com/v1/audio/stream",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${auth.apiKey}`,
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        input: text,
        voice_id: voiceId,
        audio_format: "mp3",
      }),
    };
  }
}

registerAdapter(new SpeechifyAdapter());
export { SpeechifyAdapter };
