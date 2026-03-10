import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class MurfAdapter extends BaseAdapter {
  get id() {
    return "murf";
  }
  get name() {
    return "Murf AI";
  }
  get category() {
    return "global";
  }
  get dashboardUrl() {
    return "https://murf.ai/pricing";
  }
}
registerAdapter(new MurfAdapter());
export { MurfAdapter };
