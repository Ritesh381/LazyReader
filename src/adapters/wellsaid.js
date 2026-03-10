import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class WellSaidAdapter extends BaseAdapter {
  get id() {
    return "wellsaid";
  }
  get name() {
    return "WellSaid Labs";
  }
  get category() {
    return "global";
  }
  get dashboardUrl() {
    return "https://wellsaidlabs.com";
  }
}
registerAdapter(new WellSaidAdapter());
export { WellSaidAdapter };
