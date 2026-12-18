"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import {
  flushMetaPixelQueue,
  getMarketingConsent,
  marketingConsentKey,
  metaPixelId,
  revokeMetaPixel,
  saveMarketingConsent,
  subscribeToMarketingConsent,
  trackMetaEvent,
} from "@/lib/metaPixel.mjs";

const EMPTY_SERVER_CONSENT = () => undefined;

export default function MetaPixel() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(
    subscribeToMarketingConsent,
    getMarketingConsent,
    EMPTY_SERVER_CONSENT
  );
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [pixelInitialized, setPixelInitialized] = useState(false);
  const [scriptGeneration, setScriptGeneration] = useState(0);
  const [storageError, setStorageError] = useState("");
  const lastTrackedPath = useRef(null);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (consent === "granted" && !pixelInitialized) {
      window.__elhodaMetaPixelPendingPath = pathname;
    }
  }, [consent, pathname, pixelInitialized]);

  useEffect(() => {
    if (consent !== "granted" || !pixelInitialized || !pathname) return;
    if (lastTrackedPath.current === pathname) return;

    lastTrackedPath.current = pathname;
    trackMetaEvent("PageView");
  }, [consent, pathname, pixelInitialized]);

  const acceptMarketing = () => {
    if (consent === "granted" && !pixelInitialized) {
      setPreferencesOpen(false);
      setStorageError("");
      return;
    }

    if (!saveMarketingConsent("granted")) {
      setStorageError("تعذر حفظ اختيارك. يرجى السماح بالتخزين في المتصفح ثم المحاولة.");
      return;
    }

    setStorageError("");
    setPreferencesOpen(false);

    if (
      typeof window.fbq === "function" &&
      window.__elhodaMetaPixelInitialized
    ) {
      window.fbq("consent", "grant");
      lastTrackedPath.current = pathnameRef.current;
      trackMetaEvent("PageView");
      setPixelInitialized(true);
      return;
    }

    window.__elhodaMetaPixelPendingPath = pathnameRef.current;
    setPixelInitialized(false);
    setScriptGeneration((generation) => generation + 1);
  };

  const rejectMarketing = () => {
    if (!saveMarketingConsent("denied")) {
      setStorageError("تعذر حفظ اختيارك. يرجى السماح بالتخزين في المتصفح ثم المحاولة.");
      return;
    }

    revokeMetaPixel();
    setStorageError("");
    setPreferencesOpen(false);
    setPixelInitialized(false);
  };

  const handlePixelReady = () => {
    if (
      getMarketingConsent() !== "granted" ||
      !window.__elhodaMetaPixelInitialized
    ) return;

    flushMetaPixelQueue();
    lastTrackedPath.current =
      window.__elhodaMetaPixelLastPageView ||
      window.__elhodaMetaPixelPendingPath ||
      pathnameRef.current;
    setPixelInitialized(true);
  };

  if (!metaPixelId) return null;

  const showConsentPanel = consent === null || preferencesOpen;
  const pixelScript = `
    if (window.localStorage.getItem('${marketingConsentKey}') === 'granted') {
      !function(f,b,e,v,n,t,s) {
        if (f.fbq) return;
        n = f.fbq = function() {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = '2.0';
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('consent', 'grant');
      fbq('init', '${metaPixelId}');
      window.__elhodaMetaPixelInitialized = true;
      fbq('track', 'PageView');
      window.__elhodaMetaPixelLastPageView = window.location.pathname;
    }
  `;

  return (
    <>
      {consent === "granted" && !pixelInitialized && (
        <Script
          key={scriptGeneration}
          id={`meta-pixel-${scriptGeneration}`}
          strategy="afterInteractive"
          onReady={handlePixelReady}
          dangerouslySetInnerHTML={{ __html: pixelScript }}
        />
      )}

      {showConsentPanel ? (
        <aside
          className="meta-consent-panel"
          role="region"
          aria-labelledby="meta-consent-title"
        >
          <div className="meta-consent-copy">
            <h2 id="meta-consent-title">تفضيلات تجربة الاستخدام</h2>
            <p>
              نستخدم بعض البيانات لتحسين تجربتك وقياس أداء الموقع والعروض.
              يمكنك قبول الخيارات الاختيارية، أو الاستمرار بالخدمات الأساسية فقط،
              وتغيير اختيارك في أي وقت.
            </p>
            <a
              className="meta-consent-policy-link"
              href="/privacy"
            >
              الاطلاع على سياسة الخصوصية
            </a>
            {storageError && <p role="alert">{storageError}</p>}
          </div>
          <div className="meta-consent-actions">
            <button type="button" className="meta-consent-accept" onClick={acceptMarketing}>
              قبول الكل
            </button>
            <button type="button" className="meta-consent-reject" onClick={rejectMarketing}>
              {consent === "granted" ? "سحب الموافقة" : "الضرورية فقط"}
            </button>
            {consent !== null && (
              <button
                type="button"
                className="meta-consent-close"
                aria-label="إغلاق إعدادات الخصوصية"
                onClick={() => setPreferencesOpen(false)}
              >
                ×
              </button>
            )}
          </div>
        </aside>
      ) : (
        <button
          type="button"
          className="meta-consent-toggle"
          onClick={() => setPreferencesOpen(true)}
        >
          إعدادات الخصوصية
        </button>
      )}
    </>
  );
}
