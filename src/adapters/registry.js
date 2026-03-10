// Adapter Registry — central store following Open/Closed principle
// New adapters register themselves; no modification needed here.

const adapters = new Map();

export function registerAdapter(adapter) {
  adapters.set(adapter.id, adapter);
}

export function getAdapter(id) {
  return adapters.get(id);
}

export function getAllAdapters() {
  return Array.from(adapters.values());
}

export function getAdaptersByCategory() {
  const result = { builtin: [], global: [], regional: [] };
  for (const adapter of adapters.values()) {
    (result[adapter.category] || result.global).push(adapter);
  }
  return result;
}
