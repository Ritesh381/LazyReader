import { BaseAdapter } from "./base-adapter.js";
import { registerAdapter } from "./registry.js";

class AssemblyAIAdapter extends BaseAdapter {
  get id() {
    return "assemblyai";
  }
  get name() {
    return "AssemblyAI Voice";
  }
  get category() {
    return "regional";
  }
  get dashboardUrl() {
    return "https://www.assemblyai.com/app/";
  }
}
registerAdapter(new AssemblyAIAdapter());
export { AssemblyAIAdapter };
