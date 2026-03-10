import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

// Known Smallest.ai voices (API doesn't have a list endpoint currently)
const VOICES = [
  { id: "emily", name: "Emily", gender: "Female", language: "en" },
  { id: "jasmine", name: "Jasmine", gender: "Female", language: "en" },
  { id: "arman", name: "Arman", gender: "Male", language: "en" },
  { id: "james", name: "James", gender: "Male", language: "en" },
  { id: "mithali", name: "Mithali", gender: "Female", language: "hi" },
  { id: "raj", name: "Raj", gender: "Male", language: "hi" },
];

class SmallestAdapter extends BaseAdapter {
  get id() {
    return "smallest";
  }
  get name() {
    return "Smallest.ai";
  }
  get category() {
    return "regional";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://waves.smallest.ai/app/api-keys";
  }

  async fetchVoices() {
    return VOICES;
  }

  buildStreamRequest(text, voiceId, auth) {
    return {
      url: "https://waves-api.smallest.ai/api/v1/lightning-large/get-speech",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${auth.apiKey}`,
      },
      body: JSON.stringify({
        text,
        voice_id: voiceId,
        sample_rate: 24000,
        add_wav_header: false,
      }),
    };
  }
}

registerAdapter(new SmallestAdapter());
export { SmallestAdapter };
