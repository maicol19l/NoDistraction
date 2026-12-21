(() => {
  const STYLE_ID = "nodistraction-style";
  const RULES = [
    // YouTube: Shorts shelf, Shorts navigation, and Shorts pages.
    { host: /(^|\.)youtube\.com$/, selectors: [
      "ytd-reel-shelf-renderer", "ytd-rich-shelf-renderer[is-shorts]",
      "ytd-guide-entry-renderer a[title='Shorts']", "a[title='Shorts']",
      "ytd-mini-guide-entry-renderer[aria-label='Shorts']",
      "yt-tab-shape[tab-title='Shorts']"
    ], paths: [/^\/shorts(?:\/|$)/] },

    // TikTok: hide the main recommendation/video feed, while leaving other pages usable.
    { host: /(^|\.)tiktok\.com$/, selectors: [
      '[data-e2e="recommend-list-item-container"]',
      '[data-e2e="recommend-list"]',
      '[data-e2e="feed-video"]',
      '[data-e2e="video-feed-item"]',
      'div[class*="DivItemContainer"]'
    ], paths: [/^\/(?!@|login|signup|search|tag|music|about|legal|business)/] },

    // Instagram: posts in the home feed and Reels entry points/pages.
    { host: /(^|\.)instagram\.com$/, selectors: [
      'main article', 'a[href="/reels/"]', 'a[href^="/reels/"]',
      'a[href="/explore/"]'
    ], paths: [/^\/reels(?:\/|$)/] },

    // X/Twitter: timeline posts, while leaving profiles and messages available.
    { host: /(^|\.)x\.com$|(^|\.)twitter\.com$/, selectors: [
      'main [data-testid="primaryColumn"] [data-testid="cellInnerDiv"]',
      'main [data-testid="tweet"]',
      'main [aria-label="Timeline: Your Home Timeline"]'
    ], paths: [/^\/home(?:\/|$)/] }
  ];

  function currentRule() {
    return RULES.find(rule => rule.host.test(location.hostname));
  }

  function apply(enabled) {
    document.getElementById(STYLE_ID)?.remove();
    if (!enabled) return;

    const rule = currentRule();
    if (!rule) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;

    const selectors = rule.selectors.map(s => `${s}{display:none!important;visibility:hidden!important;}`).join("\n");
    const pathRule = rule.paths.some(pattern => pattern.test(location.pathname));
    const pageRule = pathRule ? "body{visibility:hidden!important;}" : "";

    style.textContent = selectors + "\n" + pageRule;
    document.documentElement.appendChild(style);
  }

  chrome.storage.local.get({ enabled: true }, ({ enabled }) => apply(enabled));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.enabled) apply(changes.enabled.newValue);
  });

  // Re-apply after client-side navigation on single-page websites.
  let lastUrl = location.href;
  const observer = new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      chrome.storage.local.get({ enabled: true }, ({ enabled }) => apply(enabled));
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();