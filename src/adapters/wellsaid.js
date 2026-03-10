import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class WellSaidAdapter extends BaseAdapter {
  get id() {
    return "wellsaid";
  }
  get name() {
    return "WellSaid Labs";
  }
  get category() {
    return "global";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://wellsaidlabs.com/";
  }

  async fetchVoices(auth) {
    const res = await fetch("https://api.wellsaidlabs.com/v1/tts/avatars", {
      headers: { "X-Api-Key": auth.apiKey, Accept: "application/json" },
    });
    if (!res.ok)
      throw new Error(`WellSaid: ${res.status} — check your API key`);
    const data = await res.json();
    const avatars = Array.isArray(data)
      ? data
      : data.avatars || data.data || [];
    return avatars.map((v) => ({
      id: String(v.speaker_id || v.id),
      name: v.name || v.display_name || `Speaker ${v.speaker_id}`,
      gender: v.gender || null,
      language: v.language || v.accent || null,
    }));
  }

  buildStreamRequest(text, voiceId, auth) {
    return {
      url: "https://api.wellsaidlabs.com/v1/tts/stream",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": auth.apiKey,
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        speaker_id: voiceId,
      }),
    };
  }
}

registerAdapter(new WellSaidAdapter());
export { WellSaidAdapter };
