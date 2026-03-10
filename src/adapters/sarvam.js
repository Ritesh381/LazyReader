import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

const VOICES = {
  Female: [
    "ishita",
    "ritu",
    "simran",
    "roopa",
    "priya",
    "neha",
    "pooja",
    "kavya",
    "shreya",
    "amelia",
    "sophia",
    "tanya",
    "shruti",
    "suhani",
    "kavitha",
    "rupali",
  ],
  Male: [
    "shubh",
    "aditya",
    "anand",
    "rahul",
    "rohan",
    "amit",
    "dev",
    "ratan",
    "varun",
    "manan",
    "sumit",
    "kabir",
    "aayan",
    "ashutosh",
    "advait",
    "tarun",
    "sunny",
    "mani",
    "gokul",
    "vijay",
    "mohit",
    "rehan",
    "soham",
  ],
};

const LANGUAGES = [
  { code: "en-IN", label: "English (India)" },
  { code: "hi-IN", label: "Hindi" },
  { code: "bn-IN", label: "Bengali" },
  { code: "gu-IN", label: "Gujarati" },
  { code: "kn-IN", label: "Kannada" },
  { code: "ml-IN", label: "Malayalam" },
  { code: "mr-IN", label: "Marathi" },
  { code: "od-IN", label: "Odia" },
  { code: "pa-IN", label: "Punjabi" },
  { code: "ta-IN", label: "Tamil" },
  { code: "te-IN", label: "Telugu" },
];

class SarvamAdapter extends BaseAdapter {
  get id() {
    return "sarvam";
  }
  get name() {
    return "Sarvam AI";
  }
  get category() {
    return "regional";
  }
  get isImplemented() {
    return true;
  }
  get dashboardUrl() {
    return "https://dashboard.sarvam.ai/key-management";
  }
  get supportsExpressiveness() {
    return true;
  }
  get supportsLanguageSelect() {
    return true;
  }
  get languages() {
    return LANGUAGES;
  }

  async fetchVoices() {
    const voices = [];
    for (const [gender, names] of Object.entries(VOICES)) {
      for (const name of names) {
        voices.push({
          id: name,
          name: name.charAt(0).toUpperCase() + name.slice(1),
          gender,
          language: "Indian",
        });
      }
    }
    return voices;
  }

  buildStreamRequest(text, voiceId, auth, options = {}) {
    return {
      url: "https://api.sarvam.ai/text-to-speech/stream",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": auth.apiKey,
      },
      body: JSON.stringify({
        text,
        target_language_code: options.language || "en-IN",
        speaker: voiceId,
        model: "bulbul:v3",
        pace: options.pace || 1,
        speech_sample_rate: 22050,
        temperature: options.temperature || 0.6,
        enable_preprocessing: true,
        output_audio_codec: "mp3",
      }),
    };
  }
}

registerAdapter(new SarvamAdapter());
export { SarvamAdapter, LANGUAGES as SARVAM_LANGUAGES };
