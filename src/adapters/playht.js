import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class PlayHTAdapter extends BaseAdapter {
  get id() {
    return "playht";
  }
  get name() {
    return "PlayHT";
  }
  get category() {
    return "global";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://play.ht/studio/api-access";
  }

  get authFields() {
    return [
      {
        id: "apiKey",
        label: "API Key",
        type: "password",
        placeholder: "Enter API key…",
      },
      {
        id: "userId",
        label: "User ID",
        type: "text",
        placeholder: "Enter User ID…",
      },
    ];
  }

  async fetchVoices(auth) {
    const res = await fetch("https://api.play.ht/api/v2/voices", {
      headers: {
        Authorization: `Bearer ${auth.apiKey}`,
        "X-USER-ID": auth.userId,
        Accept: "application/json",
      },
    });
    if (!res.ok) throw new Error(`PlayHT: ${res.status} — check credentials`);
    const voices = await res.json();
    return voices.slice(0, 60).map((v) => ({
      id: v.id,
      name: v.name,
      gender: v.gender || null,
      language: v.language || null,
    }));
  }

  buildStreamRequest(text, voiceId, auth) {
    return {
      url: "https://api.play.ht/api/v2/tts/stream",
      method: "POST",
      headers: {
        Authorization: `Bearer ${auth.apiKey}`,
        "X-USER-ID": auth.userId,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        voice: voiceId,
        output_format: "mp3",
        voice_engine: "PlayHT2.0",
      }),
    };
  }
}

registerAdapter(new PlayHTAdapter());
export { PlayHTAdapter };
