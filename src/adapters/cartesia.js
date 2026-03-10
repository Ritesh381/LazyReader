import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class CartesiaAdapter extends BaseAdapter {
  get id() {
    return "cartesia";
  }
  get name() {
    return "Cartesia";
  }
  get category() {
    return "global";
  }
  get dashboardUrl() {
    return "https://play.cartesia.ai/";
  }
}
registerAdapter(new CartesiaAdapter());
export { CartesiaAdapter };
