import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class LovoAdapter extends BaseAdapter {
  get id() {
    return "lovo";
  }
  get name() {
    return "Lovo AI";
  }
  get category() {
    return "global";
  }
  get dashboardUrl() {
    return "https://lovo.ai";
  }
}
registerAdapter(new LovoAdapter());
export { LovoAdapter };
