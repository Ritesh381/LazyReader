import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class SpeechifyAdapter extends BaseAdapter {
  get id() {
    return "speechify";
  }
  get name() {
    return "Speechify";
  }
  get category() {
    return "global";
  }
  get dashboardUrl() {
    return "https://speechify.com";
  }
}
registerAdapter(new SpeechifyAdapter());
export { SpeechifyAdapter };
