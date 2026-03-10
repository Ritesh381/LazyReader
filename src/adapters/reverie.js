import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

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
  get dashboardUrl() {
    return "https://reverieinc.com";
  }
}
registerAdapter(new ReverieAdapter());
export { ReverieAdapter };
