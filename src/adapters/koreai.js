import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class KoreAIAdapter extends BaseAdapter {
  get id() {
    return "koreai";
  }
  get name() {
    return "Kore.ai TTS";
  }
  get category() {
    return "regional";
  }
  get dashboardUrl() {
    return "https://kore.ai";
  }
}
registerAdapter(new KoreAIAdapter());
export { KoreAIAdapter };
