import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class YourVoiceAdapter extends BaseAdapter {
  get id() {
    return "yourvoice";
  }
  get name() {
    return "YourVoice";
  }
  get category() {
    return "global";
  }
  get dashboardUrl() {
    return "https://yourvoice.ai";
  }
}
registerAdapter(new YourVoiceAdapter());
export { YourVoiceAdapter };
