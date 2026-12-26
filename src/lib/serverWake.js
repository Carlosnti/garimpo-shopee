// Versão 1.0.0
// Criado por Carlos Encarnação

// O plano gratuito do Render dorme quando fica parado e leva até cerca de 1 minuto para acordar.
// Enquanto dorme, /api/health não responde com o JSON esperado.

const HEALTH_URL = '/api/health';
const SLOW_AFTER_MS = 3000;
const GIVE_UP_MS = 90000;
const PING_TIMEOUT_MS = 8000;
const RETRY_MS = 2000;

function delay(ms, signal) {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });
}

async function ping(signal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PING_TIMEOUT_MS);
  const relay = () => controller.abort();
  signal?.addEventListener('abort', relay, { once: true });
  try {
    const response = await fetch(HEALTH_URL, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) return false;
    const body = await response.json().catch(() => null);
    return body?.ok === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', relay);
  }
}

/**
 * Espera o servidor responder. Avisa por onSlow(true) quando passa de 3 segundos e por
 * onSlow(false) quando termina. Devolve false se desistiu; quem chamou segue mesmo assim.
 */
export async function waitForServer({ onSlow, signal } = {}) {
  const started = Date.now();
  let announced = false;
  const timer = setTimeout(() => {
    announced = true;
    onSlow?.(true);
  }, SLOW_AFTER_MS);

  try {
    while (!signal?.aborted && Date.now() - started < GIVE_UP_MS) {
      if (await ping(signal)) return true;
      await delay(RETRY_MS, signal);
    }
    return false;
  } finally {
    clearTimeout(timer);
    if (announced) onSlow?.(false);
  }
}
