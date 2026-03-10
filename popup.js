// popup.js — Module entry point for the popup
// Loads adapter registry, builds dynamic UI, auto-saves on change

import { getAdapter, getAdaptersByCategory } from "./src/adapters/all.js";

const DEFAULTS = {
  serviceId: "webspeech",
  auth: {},
  voiceId: "",
  language: "en-IN",
  pace: 1,
  temperature: 0.6,
};

// ── DOM refs ─────────────────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const $service = $("serviceSelect");
const $authContainer = $("authFieldsContainer");
const $dashboardHint = $("dashboardHint");
const $dashboardLink = $("dashboardLink");
const $statusBadge = $("statusBadge");
const $statusIcon = $("statusIcon");
const $statusLabel = $("statusLabel");
const $voice = $("voiceSelect");
const $language = $("languageSelect");
const $languageField = $("languageField");
const $pace = $("pace");
const $paceValue = $("paceValue");
const $temperature = $("temperature");
const $tempValue = $("tempValue");
const $temperatureField = $("temperatureField");
const $configToggle = $("configToggle");
const $configBody = $("configBody");
const $configChevron = $("configChevron");
const $toast = $("toast");
const $form = $("settingsForm");

let saveTimeout = null;

// ── Populate service dropdown from registry ──────────────────────────────────
function buildServiceDropdown() {
  const cats = getAdaptersByCategory();
  $service.innerHTML = "";
  const groups = [
    { label: "🔧 Built-in", adapters: cats.builtin },
    { label: "🌍 Global Providers", adapters: cats.global },
    { label: "🇮🇳 Regional Providers", adapters: cats.regional },
  ];
  groups.forEach(({ label, adapters }) => {
    if (!adapters.length) return;
    const og = document.createElement("optgroup");
    og.label = label;
    adapters.forEach((a) => {
      const opt = document.createElement("option");
      opt.value = a.id;
      opt.textContent = a.name + (a.isImplemented ? "" : " (coming soon)");
      opt.disabled = !a.isImplemented;
      og.appendChild(opt);
    });
    $service.appendChild(og);
  });
}

// ── Build dynamic auth fields ────────────────────────────────────────────────
function buildAuthFields(adapter, savedAuth = {}) {
  $authContainer.innerHTML = "";
  if (!adapter.requiresAuth) {
    $dashboardHint.style.display = "none";
    return;
  }

  adapter.authFields.forEach((field) => {
    const div = document.createElement("div");
    div.className = "field";

    const label = document.createElement("label");
    label.setAttribute("for", `auth_${field.id}`);
    label.textContent = field.label;
    div.appendChild(label);

    const wrapper = document.createElement("div");
    wrapper.className =
      "input-wrapper" + (field.type === "password" ? " key-input" : "");

    const input = document.createElement("input");
    input.type = field.type || "text";
    input.id = `auth_${field.id}`;
    input.placeholder = field.placeholder || "";
    input.spellcheck = false;
    input.value = savedAuth[field.id] || "";
    input.addEventListener("input", onAuthChange);
    wrapper.appendChild(input);

    if (field.type === "password") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "icon-btn";
      btn.title = "Show/hide";
      btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
      btn.addEventListener("click", () => {
        input.type = input.type === "password" ? "text" : "password";
      });
      wrapper.appendChild(btn);
    }

    div.appendChild(wrapper);
    $authContainer.appendChild(div);
  });

  // Dashboard link
  if (adapter.dashboardUrl) {
    $dashboardLink.href = adapter.dashboardUrl;
    $dashboardLink.textContent = adapter.name + " Dashboard";
    $dashboardHint.style.display = "";
  } else {
    $dashboardHint.style.display = "none";
  }
}

// ── Collect current auth values from dynamic fields ──────────────────────────
function collectAuth() {
  const adapter = getAdapter($service.value);
  if (!adapter || !adapter.requiresAuth) return {};
  const auth = {};
  adapter.authFields.forEach((field) => {
    const input = document.getElementById(`auth_${field.id}`);
    if (input) auth[field.id] = input.value.trim();
  });
  return auth;
}

function isAuthComplete() {
  const adapter = getAdapter($service.value);
  if (!adapter || !adapter.requiresAuth) return true;
  const auth = collectAuth();
  return adapter.authFields.every((f) => auth[f.id]);
}

// ── Update status badge ──────────────────────────────────────────────────────
function updateStatusBadge(adapter) {
  $statusBadge.className = "status-badge";
  if (!adapter.isImplemented) {
    $statusIcon.textContent = "🚧";
    $statusLabel.textContent = "Coming soon";
    $statusBadge.classList.add("coming-soon");
  } else if (adapter.type === "webspeech") {
    $statusIcon.textContent = "🌐";
    $statusLabel.textContent = "Using Web Speech (Built-in)";
    $statusBadge.classList.add("webspeech");
  } else if (isAuthComplete()) {
    $statusIcon.textContent = "⚡";
    $statusLabel.textContent = `Connected to ${adapter.name}`;
    $statusBadge.classList.add("connected");
  } else {
    $statusIcon.textContent = "🔑";
    $statusLabel.textContent = "Enter credentials above";
    $statusBadge.classList.add("needs-auth");
  }
}

// ── Populate voices ──────────────────────────────────────────────────────────
async function loadVoices(selectedVoice) {
  const adapter = getAdapter($service.value);
  if (!adapter || !adapter.isImplemented) {
    $voice.innerHTML = '<option value="">No voices available</option>';
    return;
  }

  $voice.innerHTML = '<option value="">Loading voices…</option>';

  try {
    const auth = collectAuth();
    const voices = await adapter.fetchVoices(auth);

    $voice.innerHTML = "";
    if (!voices.length) {
      $voice.innerHTML = '<option value="">No voices found</option>';
      return;
    }

    // Group by gender if available
    const grouped = {};
    voices.forEach((v) => {
      const g = v.gender || "Voices";
      if (!grouped[g]) grouped[g] = [];
      grouped[g].push(v);
    });

    // If only one group and it's "Voices" or null — flat list
    const groupKeys = Object.keys(grouped);
    if (
      groupKeys.length === 1 &&
      (groupKeys[0] === "Voices" || groupKeys[0] === "null")
    ) {
      voices.forEach((v) => {
        const opt = document.createElement("option");
        opt.value = v.id;
        opt.textContent = v.name + (v.language ? ` (${v.language})` : "");
        $voice.appendChild(opt);
      });
    } else {
      groupKeys.forEach((g) => {
        const og = document.createElement("optgroup");
        og.label = g;
        grouped[g].forEach((v) => {
          const opt = document.createElement("option");
          opt.value = v.id;
          opt.textContent = v.name + (v.language ? ` (${v.language})` : "");
          og.appendChild(opt);
        });
        $voice.appendChild(og);
      });
    }

    if (selectedVoice) $voice.value = selectedVoice;
    if (!$voice.value && $voice.options.length)
      $voice.value = $voice.options[0].value;
  } catch (err) {
    console.error("Voice fetch error:", err);
    $voice.innerHTML = `<option value="">Error: ${err.message}</option>`;
  }
}

// ── Language dropdown (for adapters that support it) ──────────────────────────
function updateLanguageField(adapter, savedLang) {
  if (adapter.supportsLanguageSelect && adapter.languages) {
    $languageField.style.display = "";
    $language.innerHTML = "";
    adapter.languages.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l.code;
      opt.textContent = l.label;
      $language.appendChild(opt);
    });
    if (savedLang) $language.value = savedLang;
  } else {
    $languageField.style.display = "none";
  }
}

// ── Toggle conditional fields ────────────────────────────────────────────────
function updateConditionalFields(adapter) {
  $temperatureField.style.display = adapter.supportsExpressiveness
    ? ""
    : "none";
}

// ── Service change handler ───────────────────────────────────────────────────
async function onServiceChange(savedAuth, savedVoice, savedLang) {
  const adapter = getAdapter($service.value);
  if (!adapter) return;

  buildAuthFields(adapter, savedAuth || {});
  updateStatusBadge(adapter);
  updateConditionalFields(adapter);
  updateLanguageField(adapter, savedLang);

  if (adapter.isImplemented && (isAuthComplete() || !adapter.requiresAuth)) {
    await loadVoices(savedVoice || "");
  } else {
    $voice.innerHTML =
      '<option value="">Select service & enter credentials</option>';
  }
  autoSave();
}

// ── Auth change → reload voices + save ───────────────────────────────────────
async function onAuthChange() {
  const adapter = getAdapter($service.value);
  updateStatusBadge(adapter);
  if (isAuthComplete()) await loadVoices("");
  autoSave();
}

// ── Auto-save (debounced) ────────────────────────────────────────────────────
function autoSave() {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    const settings = {
      serviceId: $service.value,
      auth: collectAuth(),
      voiceId: $voice.value,
      language: $language.value || "en-IN",
      pace: parseFloat($pace.value),
      temperature: parseFloat($temperature.value),
    };
    chrome.storage.sync.set(settings, showToast);
  }, 400);
}

function showToast() {
  $toast.classList.remove("hidden");
  setTimeout(() => $toast.classList.add("hidden"), 1500);
}

// ── Collapse toggle ─────────────────────────────────────────────────────────
$configToggle.addEventListener("click", () => {
  const open = $configBody.classList.toggle("collapsed");
  $configChevron.style.transform = open ? "rotate(-90deg)" : "";
});

// ── Event listeners (auto-save on change) ────────────────────────────────────
$service.addEventListener("change", () => onServiceChange());
$voice.addEventListener("change", autoSave);
$language.addEventListener("change", autoSave);
$pace.addEventListener("input", () => {
  $paceValue.textContent = Number($pace.value).toFixed(1) + "×";
});
$pace.addEventListener("change", autoSave);
$temperature.addEventListener("input", () => {
  $tempValue.textContent = Number($temperature.value).toFixed(2);
});
$temperature.addEventListener("change", autoSave);
$form.addEventListener("submit", (e) => e.preventDefault());

// ── Init ─────────────────────────────────────────────────────────────────────
buildServiceDropdown();
chrome.storage.sync.get(DEFAULTS, (s) => {
  $service.value = s.serviceId || "webspeech";
  $pace.value = s.pace;
  $paceValue.textContent = Number(s.pace).toFixed(1) + "×";
  $temperature.value = s.temperature;
  $tempValue.textContent = Number(s.temperature).toFixed(2);
  onServiceChange(s.auth, s.voiceId, s.language);
});
