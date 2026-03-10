import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class YourVoiceAdapter extends BaseAdapter {
  get id() {
    return "yourvoice";
  }
  get name() {
    return "YourVoice";
  }
  get category() {
    return "global";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://yourvoic.com/dashboard";
  }

  async fetchVoices(auth) {
    const res = await fetch("https://api.yourvoic.com/v1/voices", {
      headers: {
        Authorization: `Bearer ${auth.apiKey}`,
        Accept: "application/json",
      },
    });
    if (!res.ok)
      throw new Error(`YourVoice: ${res.status} — check your API key`);
    const data = await res.json();
    const voices = Array.isArray(data) ? data : data.voices || data.data || [];
    return voices.map((v) => ({
      id: v.id || v.voice_id || v.name,
      name: v.name || v.display_name || v.id,
      gender: v.gender || null,
      language: v.language || null,
    }));
  }

  buildStreamRequest(text, voiceId, auth) {
    return {
      url: "https://api.yourvoic.com/v1/tts/stream",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${auth.apiKey}`,
      },
      body: JSON.stringify({
        text,
        voice: voiceId,
        model: "aura-lite",
        output_format: "mp3",
      }),
    };
  }
}

registerAdapter(new YourVoiceAdapter());
export { YourVoiceAdapter };
