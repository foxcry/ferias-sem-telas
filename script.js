// Constante centralizada de fallback caso config.json não seja carregado
const CHECKOUT_URL = "https://pay.cakto.com.br/bn9c9oa_1441133";

const TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "fbclid",
  "gclid",
  "src"
];

function buildCheckoutUrl(baseUrl) {
  const currentParams = new URLSearchParams(window.location.search);
  let targetUrl;
  try {
    targetUrl = new URL(baseUrl);
  } catch {
    return baseUrl;
  }

  TRACKING_PARAMS.forEach((key) => {
    const val = currentParams.get(key);
    if (val) {
      targetUrl.searchParams.set(key, val);
    }
  });

  return targetUrl.toString();
}

function applyCheckoutLinks(baseUrl) {
  const finalUrl = buildCheckoutUrl(baseUrl);
  document.querySelectorAll("a.cta").forEach((link) => {
    link.setAttribute("href", finalUrl);
  });
}

async function initCheckout() {
  let checkoutBase = CHECKOUT_URL;
  for (const cfgFile of ["checkout_config.json", "config.json"]) {
    try {
      const response = await fetch(cfgFile, { cache: "no-store" });
      if (response.ok) {
        const cfg = await response.json();
        if (cfg && typeof cfg.checkoutUrl === "string" && cfg.checkoutUrl.trim()) {
          checkoutBase = cfg.checkoutUrl.trim();
          break;
        }
      }
    } catch {
      // Continua para o próximo fallback
    }
  }
  applyCheckoutLinks(checkoutBase);
}

document.addEventListener("DOMContentLoaded", initCheckout);
