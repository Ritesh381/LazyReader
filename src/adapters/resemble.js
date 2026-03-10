import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class ResembleAdapter extends BaseAdapter {
  get id() {
    return "resemble";
  }
  get name() {
    return "Resemble AI";
  }
  get category() {
    return "global";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://app.resemble.ai/account/api";
  }
  get audioMimeType() {
    return "audio/wav";
  }

  async fetchVoices(auth) {
    const res = await fetch(
      "https://app.resemble.ai/api/v2/voices?page=1&page_size=50",
      {
        headers: {
          Authorization: `Token token=${auth.apiKey}`,
          Accept: "application/json",
        },
      },
    );
    if (!res.ok)
      throw new Error(`Resemble AI: ${res.status} — check your API key`);
    const data = await res.json();
    const items = data.items || data.voices || data || [];
    return items.map((v) => ({
      id: v.uuid || v.id,
      name: v.name || v.uuid,
      gender: null,
      language: v.language || null,
    }));
  }

  buildStreamRequest(text, voiceId, auth) {
    return {
      url: "https://f.cluster.resemble.ai/stream",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token token=${auth.apiKey}`,
      },
      body: JSON.stringify({
        voice_uuid: voiceId,
        data: text,
        sample_rate: 22050,
      }),
    };
  }
}

registerAdapter(new ResembleAdapter());
export { ResembleAdapter };
