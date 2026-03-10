import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class CoquiAdapter extends BaseAdapter {
  get id() {
    return "coqui";
  }
  get name() {
    return "Coqui Studio";
  }
  get category() {
    return "regional";
  }
  get dashboardUrl() {
    return "https://coqui.ai";
  }
}
registerAdapter(new CoquiAdapter());
export { CoquiAdapter };
