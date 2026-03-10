import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class ResembleAdapter extends BaseAdapter {
  get id() {
    return "resemble";
  }
  get name() {
    return "Resemble AI";
  }
  get category() {
    return "global";
  }
  get dashboardUrl() {
    return "https://app.resemble.ai/";
  }
}
registerAdapter(new ResembleAdapter());
export { ResembleAdapter };
