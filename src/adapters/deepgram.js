import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

const VOICES = [
  { id: "aura-asteria-en", name: "Asteria", gender: "Female", language: "en" },
  { id: "aura-luna-en", name: "Luna", gender: "Female", language: "en" },
  { id: "aura-stella-en", name: "Stella", gender: "Female", language: "en" },
  { id: "aura-athena-en", name: "Athena", gender: "Female", language: "en" },
  { id: "aura-hera-en", name: "Hera", gender: "Female", language: "en" },
  { id: "aura-orion-en", name: "Orion", gender: "Male", language: "en" },
  { id: "aura-arcas-en", name: "Arcas", gender: "Male", language: "en" },
  { id: "aura-perseus-en", name: "Perseus", gender: "Male", language: "en" },
  { id: "aura-angus-en", name: "Angus", gender: "Male", language: "en" },
  { id: "aura-orpheus-en", name: "Orpheus", gender: "Male", language: "en" },
  { id: "aura-helios-en", name: "Helios", gender: "Male", language: "en" },
  { id: "aura-zeus-en", name: "Zeus", gender: "Male", language: "en" },
];

class DeepgramAdapter extends BaseAdapter {
  get id() {
    return "deepgram";
  }
  get name() {
    return "Deepgram TTS";
  }
  get category() {
    return "regional";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://console.deepgram.com/api-keys";
  }

  async fetchVoices() {
    return VOICES;
  }

  buildStreamRequest(text, voiceId, auth) {
    return {
      url: `https://api.deepgram.com/v1/speak?model=${voiceId}&encoding=mp3`,
      method: "POST",
      headers: {
        Authorization: `Token ${auth.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    };
  }
}

registerAdapter(new DeepgramAdapter());
export { DeepgramAdapter };
