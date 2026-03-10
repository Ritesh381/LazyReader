import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class WebSpeechAdapter extends BaseAdapter {
  get id() {
    return "webspeech";
  }
  get name() {
    return "Web Speech (Built-in)";
  }
  get category() {
    return "builtin";
  }
  get isImplemented() {
    return true;
  }
  get requiresAuth() {
    return false;
  }
  get authFields() {
    return [];
  }
  get type() {
    return "webspeech";
  }

  async fetchVoices() {
    if (typeof speechSynthesis === "undefined") return [];
    let voices = speechSynthesis.getVoices();
    if (voices.length === 0) {
      voices = await new Promise((resolve) => {
        speechSynthesis.addEventListener(
          "voiceschanged",
          () => resolve(speechSynthesis.getVoices()),
          { once: true },
        );
        setTimeout(() => resolve([]), 3000);
      });
    }
    return voices.map((v) => ({
      id: v.name,
      name: v.name,
      language: v.lang,
      gender: null,
    }));
  }

  buildStreamRequest() {
    return null;
  }
}

registerAdapter(new WebSpeechAdapter());
export { WebSpeechAdapter };
