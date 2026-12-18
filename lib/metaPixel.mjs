const configuredPixelId =
  process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ||
  "2587601315080498";

export const metaPixelId = /^\d+$/.test(configuredPixelId) ? configuredPixelId : "";
export const marketingConsentKey = "elhoda-marketing-consent";
const marketingConsentEvent = "elhoda:marketing-consent";

if (configuredPixelId && !metaPixelId) {
  console.error("NEXT_PUBLIC_META_PIXEL_ID must contain only digits.");
}

export function getMarketingConsent() {
  if (typeof window === "undefined") return null;

  try {
    const consent = window.localStorage.getItem(marketingConsentKey);
    return consent === "granted" || consent === "denied" ? consent : null;
  } catch (error) {
    console.error("Unable to read marketing consent:", error);
    return null;
  }
}

export function saveMarketingConsent(consent) {
  if (typeof window === "undefined") return false;
  if (consent !== "granted" && consent !== "denied") {
    throw new Error("Marketing consent must be granted or denied.");
  }

  try {
    window.localStorage.setItem(marketingConsentKey, consent);
    window.dispatchEvent(new Event(marketingConsentEvent));
    return true;
  } catch (error) {
    console.error("Unable to save marketing consent:", error);
    return false;
  }
}

export function subscribeToMarketingConsent(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(marketingConsentEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(marketingConsentEvent, callback);
  };
}

export function trackMetaEvent(eventName, parameters = {}) {
  if (!metaPixelId || getMarketingConsent() !== "granted") return false;
  if (typeof window.fbq === "function") {
    window.fbq("track", eventName, parameters);
    return true;
  }

  window.__elhodaMetaPixelQueue ||= [];
  window.__elhodaMetaPixelQueue.push({ eventName, parameters });
  return true;
}

export function flushMetaPixelQueue() {
  if (typeof window.fbq !== "function") return;
  if (getMarketingConsent() !== "granted") {
    delete window.__elhodaMetaPixelQueue;
    return;
  }

  const queuedEvents = window.__elhodaMetaPixelQueue || [];
  delete window.__elhodaMetaPixelQueue;
  queuedEvents.forEach(({ eventName, parameters }) => {
    window.fbq("track", eventName, parameters);
  });
}

export function discardQueuedMetaEvents() {
  if (typeof window !== "undefined") {
    delete window.__elhodaMetaPixelQueue;
  }
}

export function revokeMetaPixel() {
  if (typeof window === "undefined") return;
  discardQueuedMetaEvents();
  window.__elhodaMetaPixelInitialized = false;

  if (typeof window.fbq === "function") {
    if (Array.isArray(window.fbq.queue)) window.fbq.queue.length = 0;
    window.fbq("consent", "revoke");
  }
}
