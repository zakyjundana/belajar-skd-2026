export function klikQrisBaseUrl(env) {
  return env.KLIKQRIS_MODE === "live"
    ? "https://klikqris.com/api"
    : "https://klikqris.com/api/sandbox";
}

export function parseIdr(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value >= 0 ? value : null;
  }
  if (typeof value !== "string") return null;

  const normalized = value.trim();
  if (!/^\d+(?:\.0+)?$/.test(normalized)) return null;

  const amount = Number(normalized.split(".")[0]);
  return Number.isSafeInteger(amount) ? amount : null;
}

export function safeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

function providerHeaders(env) {
  return {
    "content-type": "application/json",
    "x-api-key": env.KLIKQRIS_API_KEY,
    "id_merchant": env.KLIKQRIS_MERCHANT_ID
  };
}

export async function createKlikQrisInvoice(env, input) {
  const response = await fetch(klikQrisBaseUrl(env) + "/qris/create", {
    method: "POST",
    headers: providerHeaders(env),
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(15000)
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result || result.status !== true || !result.data) {
    const diagnostic = {
      httpStatus: response.status,
      providerStatus: result && typeof result.status !== "undefined" ? result.status : null,
      providerMessage: typeof result?.message === "string" ? result.message.slice(0, 180) : null,
      jsonResponse: Boolean(result && typeof result === "object")
    };
    const error = new Error("KlikQRIS invoice creation rejected");
    error.diagnostic = diagnostic;
    throw error;
  }
  return result.data;
}

export async function getKlikQrisStatus(env, orderId) {
  const response = await fetch(
    klikQrisBaseUrl(env) + "/qris/status/" + encodeURIComponent(orderId),
    {
      method: "GET",
      headers: providerHeaders(env),
      signal: AbortSignal.timeout(15000)
    }
  );
  const result = await response.json().catch(() => null);
  if (!response.ok || !result || result.status !== true || !result.data) {
    throw new Error("KlikQRIS status verification failed");
  }
  return result.data;
}
