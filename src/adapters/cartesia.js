import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class CartesiaAdapter extends BaseAdapter {
  get id() {
    return "cartesia";
  }
  get name() {
    return "Cartesia";
  }
  get category() {
    return "global";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://play.cartesia.ai/keys";
  }

  async fetchVoices(auth) {
    const res = await fetch("https://api.cartesia.ai/voices", {
      headers: {
        "X-API-Key": auth.apiKey,
        "Cartesia-Version": "2024-06-10",
        Accept: "application/json",
      },
    });
    if (!res.ok)
      throw new Error(`Cartesia: ${res.status} — check your API key`);
    const voices = await res.json();
    return (Array.isArray(voices) ? voices : voices.data || [])
      .slice(0, 60)
      .map((v) => ({
        id: v.id,
        name: v.name || v.id,
        gender: v.gender || null,
        language: v.language || null,
      }));
  }

  // Cartesia HTTP bytes endpoint — returns raw audio stream
  buildStreamRequest(text, voiceId, auth) {
    return {
      url: "https://api.cartesia.ai/tts/bytes",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": auth.apiKey,
        "Cartesia-Version": "2024-06-10",
      },
      body: JSON.stringify({
        model_id: "sonic-2",
        transcript: text,
        voice: { mode: "id", id: voiceId },
        output_format: {
          container: "mp3",
          bit_rate: 128000,
        },
      }),
    };
  }
}

registerAdapter(new CartesiaAdapter());
export { CartesiaAdapter };
