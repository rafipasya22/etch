import { ref } from "vue";
import { API_BASE } from "./api";

export type BackendState = "idle" | "waking" | "ready" | "failed";
export const backendState = ref<BackendState>("idle");

const ATTEMPT_TIMEOUT_MS = 8000;
const MAX_TOTAL_MS = 150000;
let inflight: Promise<boolean> | null = null;

async function ping(): Promise<boolean> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ATTEMPT_TIMEOUT_MS);
  try {
    const res = await fetch(`${API_BASE}/health`, {
      signal: ctrl.signal,
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function wakeViaIframe() {
  const f = document.createElement("iframe");
  f.src = `${API_BASE}/`;
  f.style.display = "none";
  f.setAttribute("aria-hidden", "true");
  document.body.appendChild(f);
  setTimeout(() => f.remove(), 30000);
}

export function warmUpBackend(force = false): Promise<boolean> {
  if (backendState.value === "ready" && !force) return Promise.resolve(true);
  if (inflight) return inflight;

  backendState.value = "waking";
  if (document.body) wakeViaIframe();
  else addEventListener("DOMContentLoaded", wakeViaIframe, { once: true });
  const start = Date.now();

  inflight = (async () => {
    let delay = 1000;
    while (Date.now() - start < MAX_TOTAL_MS) {
      if (await ping()) {
        backendState.value = "ready";
        return true;
      }
      await new Promise((r) => setTimeout(r, delay));
      delay = Math.min(delay * 1.5, 5000);
    }
    backendState.value = "failed";
    return false;
  })().finally(() => {
    inflight = null;
  });

  return inflight;
}
