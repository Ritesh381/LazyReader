// Base adapter — all TTS service adapters extend this class
// Follows Interface Segregation + Liskov Substitution from SOLID

export class BaseAdapter {
  get id() {
    throw new Error("Subclass must implement id");
  }
  get name() {
    throw new Error("Subclass must implement name");
  }
  get category() {
    return "global";
  } // 'builtin' | 'global' | 'regional'
  get isImplemented() {
    return false;
  }
  get dashboardUrl() {
    return "";
  }
  get requiresAuth() {
    return true;
  }
  get authFields() {
    return [
      {
        id: "apiKey",
        label: "API Key",
        type: "password",
        placeholder: "Enter your API key…",
      },
    ];
  }
  get type() {
    return "http";
  } // 'http' | 'webspeech'
  get supportsExpressiveness() {
    return false;
  }
  get supportsLanguageSelect() {
    return false;
  }
  get audioMimeType() {
    return "audio/mpeg";
  }

  async fetchVoices(auth) {
    throw new Error(`${this.name}: fetchVoices not implemented`);
  }
  buildStreamRequest(text, voiceId, auth, options) {
    throw new Error(`${this.name}: buildStreamRequest not implemented`);
  }
}
