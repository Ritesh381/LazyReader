import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class NarakeetAdapter extends BaseAdapter {
  get id() {
    return "narakeet";
  }
  get name() {
    return "Narakeet";
  }
  get category() {
    return "global";
  }
  get dashboardUrl() {
    return "https://www.narakeet.com";
  }
}
registerAdapter(new NarakeetAdapter());
export { NarakeetAdapter };
