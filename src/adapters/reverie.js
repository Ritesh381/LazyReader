import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

// Reverie supports Indian language voices with male/female per language
const VOICES = [
  { id: "en_female", name: "English Female", gender: "Female", language: "en" },
  { id: "en_male", name: "English Male", gender: "Male", language: "en" },
  { id: "hi_female", name: "Hindi Female", gender: "Female", language: "hi" },
  { id: "hi_male", name: "Hindi Male", gender: "Male", language: "hi" },
  { id: "bn_female", name: "Bengali Female", gender: "Female", language: "bn" },
  { id: "bn_male", name: "Bengali Male", gender: "Male", language: "bn" },
  { id: "ta_female", name: "Tamil Female", gender: "Female", language: "ta" },
  { id: "ta_male", name: "Tamil Male", gender: "Male", language: "ta" },
  { id: "te_female", name: "Telugu Female", gender: "Female", language: "te" },
  { id: "te_male", name: "Telugu Male", gender: "Male", language: "te" },
  { id: "kn_female", name: "Kannada Female", gender: "Female", language: "kn" },
  { id: "kn_male", name: "Kannada Male", gender: "Male", language: "kn" },
  {
    id: "ml_female",
    name: "Malayalam Female",
    gender: "Female",
    language: "ml",
  },
  { id: "ml_male", name: "Malayalam Male", gender: "Male", language: "ml" },
  { id: "mr_female", name: "Marathi Female", gender: "Female", language: "mr" },
  { id: "mr_male", name: "Marathi Male", gender: "Male", language: "mr" },
  {
    id: "gu_female",
    name: "Gujarati Female",
    gender: "Female",
    language: "gu",
  },
  { id: "gu_male", name: "Gujarati Male", gender: "Male", language: "gu" },
  { id: "pa_female", name: "Punjabi Female", gender: "Female", language: "pa" },
  { id: "pa_male", name: "Punjabi Male", gender: "Male", language: "pa" },
  { id: "od_female", name: "Odia Female", gender: "Female", language: "od" },
  { id: "od_male", name: "Odia Male", gender: "Male", language: "od" },
];

class ReverieAdapter extends BaseAdapter {
  get id() {
    return "reverie";
  }
  get name() {
    return "Reverie AI";
  }
  get category() {
    return "regional";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://revup.reverieinc.com/";
  }

  get authFields() {
    return [
      {
        id: "apiKey",
        label: "API Key",
        type: "password",
        placeholder: "Enter Reverie API key…",
      },
      {
        id: "appId",
        label: "App ID",
        type: "text",
        placeholder: "Enter App ID…",
      },
    ];
  }

  async fetchVoices() {
    return VOICES;
  }

  buildStreamRequest(text, voiceId, auth) {
    return {
      url: "https://revapi.reverieinc.com/",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "REV-API-KEY": auth.apiKey,
        "REV-APP-ID": auth.appId,
      },
      body: JSON.stringify({
        text,
        speaker: voiceId,
        format: "mp3",
        speed: 1.0,
      }),
    };
  }
}

registerAdapter(new ReverieAdapter());
export { ReverieAdapter };
