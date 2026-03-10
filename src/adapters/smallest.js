import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class SmallestAdapter extends BaseAdapter {
  get id() {
    return "smallest";
  }
  get name() {
    return "Smallest.ai";
  }
  get category() {
    return "regional";
  }
  get dashboardUrl() {
    return "https://smallest.ai";
  }
}
registerAdapter(new SmallestAdapter());
export { SmallestAdapter };
