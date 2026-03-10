import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class ElevenLabsAdapter extends BaseAdapter {
  get id() {
    return "elevenlabs";
  }
  get name() {
    return "ElevenLabs";
  }
  get category() {
    return "global";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://elevenlabs.io/app/settings/api-keys";
  }

  async fetchVoices(auth) {
    const res = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: { "xi-api-key": auth.apiKey },
    });
    if (!res.ok)
      throw new Error(`ElevenLabs: ${res.status} — check your API key`);
    const data = await res.json();
    return data.voices.map((v) => ({
      id: v.voice_id,
      name: v.name,
      gender: v.labels?.gender || null,
      language: v.labels?.accent || null,
    }));
  }

  buildStreamRequest(text, voiceId, auth, options = {}) {
    return {
      url: `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": auth.apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
    };
  }
}

registerAdapter(new ElevenLabsAdapter());
export { ElevenLabsAdapter };
