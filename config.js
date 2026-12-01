(() => {
  const LP_CONFIG = {
    BRAND_NAME: "MEGABR",
    CTA_URL: "https://megatci1.megapari-035012.com/",
    FORWARD_QUERY_PARAMS: true,
    OPEN_IN_NEW_TAB: false,
    NAV_BEACON_TIMEOUT_MS: 350
  };

  const brandNodes = document.querySelectorAll("[data-brand-name]");
  for (const node of brandNodes) {
    node.textContent = LP_CONFIG.BRAND_NAME;
  }

  if (LP_CONFIG.BRAND_NAME && LP_CONFIG.BRAND_NAME !== "MEGABR") {
    document.title = document.title.replace("MEGABR", LP_CONFIG.BRAND_NAME);
  }

  const ctaNodes = document.querySelectorAll("[data-cta-link]");
  const incomingParams = LP_CONFIG.FORWARD_QUERY_PARAMS ? window.location.search : "";

  for (const link of ctaNodes) {
    let targetUrl = LP_CONFIG.CTA_URL;

    if (incomingParams) {
      try {
        const parsed = new URL(targetUrl, window.location.href);
        const searchParams = new URLSearchParams(incomingParams);
        for (const [key, value] of searchParams.entries()) {
          if (!parsed.searchParams.has(key)) {
            parsed.searchParams.set(key, value);
          }
        }
        targetUrl = parsed.toString();
      } catch {
        // Fallback to raw CTA_URL when target is not a standard URL
      }
    }

    link.setAttribute("href", targetUrl);

    if (LP_CONFIG.OPEN_IN_NEW_TAB) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    }

    link.addEventListener("click", (event) => {
      const isPlainLeftClick =
        event.button === 0 &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey &&
        link.getAttribute("target") !== "_blank";

      window.dataLayer = window.dataLayer || [];
      const ctaLocation = link.dataset.ctaLocation || "cta";

      if (!isPlainLeftClick) {
        window.dataLayer.push({
          event: "cta_click",
          cta_location: ctaLocation,
          cta_url: targetUrl
        });
        return;
      }

      event.preventDefault();
      let navigated = false;
      const navigate = () => {
        if (navigated) return;
        navigated = true;
        window.location.assign(targetUrl);
      };

      const fallbackTimer = window.setTimeout(navigate, LP_CONFIG.NAV_BEACON_TIMEOUT_MS);
      window.dataLayer.push({
        event: "cta_click",
        cta_location: ctaLocation,
        cta_url: targetUrl,
        eventCallback: () => {
          window.clearTimeout(fallbackTimer);
          navigate();
        },
        eventTimeout: LP_CONFIG.NAV_BEACON_TIMEOUT_MS
      });
    });
  }
})();
