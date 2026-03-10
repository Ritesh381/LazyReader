// Barrel file — imports all adapters so they self-register into the registry.
// To add a new service: 1) create adapter file  2) import it here

// Built-in
import "./webspeech.js";

// Global providers
import "./elevenlabs.js";
import "./playht.js";
import "./murf.js";
import "./lovo.js";
import "./resemble.js";
import "./wellsaid.js";
import "./speechify.js";
import "./narakeet.js";
import "./cartesia.js";
import "./yourvoice.js";

// Regional providers
import "./sarvam.js";
import "./deepgram.js";
import "./reverie.js";
import "./smallest.js";
import "./koreai.js";
import "./coqui.js";
import "./assemblyai.js";

export {
  getAdapter,
  getAllAdapters,
  getAdaptersByCategory,
} from "./registry.js";
