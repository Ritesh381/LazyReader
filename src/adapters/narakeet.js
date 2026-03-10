import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class NarakeetAdapter extends BaseAdapter {
  get id() {
    return "narakeet";
  }
  get name() {
    return "Narakeet";
  }
  get category() {
    return "global";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://www.narakeet.com/app/account/";
  }

  async fetchVoices(auth) {
    const res = await fetch("https://api.narakeet.com/voices", {
      headers: { "x-api-key": auth.apiKey, Accept: "application/json" },
    });
    if (!res.ok)
      throw new Error(`Narakeet: ${res.status} — check your API key`);
    const voices = await res.json();
    return (Array.isArray(voices) ? voices : []).slice(0, 80).map((v) => ({
      id: v.name || v.id,
      name: v.name || v.id,
      gender: v.gender || null,
      language: v.language || v.languageCode || null,
    }));
  }

  // Narakeet streaming: POST with Accept: application/octet-stream
  // Text goes in the request body as plain text, voice via query param
  buildStreamRequest(text, voiceId, auth) {
    return {
      url: `https://api.narakeet.com/text-to-speech/mp3?voice=${encodeURIComponent(voiceId)}`,
      method: "POST",
      headers: {
        "Content-Type": "text/plain",
        "x-api-key": auth.apiKey,
        Accept: "application/octet-stream",
      },
      body: text,
    };
  }
}

registerAdapter(new NarakeetAdapter());
export { NarakeetAdapter };
