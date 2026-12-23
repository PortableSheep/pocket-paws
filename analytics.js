(function () {
  "use strict";

  const allowedEvents = new Set(["pageview", "save_cat", "download_png", "share_cat", "shuffle_all"]);
  const scriptId = document.querySelector('meta[name="plausible-script-id"]').content.trim();
  const liveOrigin = "https://portablesheep.github.io";
  const livePath = "/pocket-paws/";
  if (!scriptId) return;
  if (!/^pa-[a-zA-Z0-9_-]+$/.test(scriptId)) {
    console.warn("Plausible analytics is disabled: invalid script ID.");
    return;
  }
  if (location.origin !== liveOrigin || ![livePath, `${livePath}index.html`].includes(location.pathname)) return;

  const plausible = window.plausible = function () {
    (plausible.q = plausible.q || []).push(arguments);
  };
  plausible.init = function (options) { plausible.o = options || {}; };
  plausible.init({
    outboundLinks: false,
    fileDownloads: false,
    formSubmissions: false,
    transformRequest(payload) {
      if (!allowedEvents.has(payload.n)) return null;
      payload.u = liveOrigin + livePath;
      if (payload.r) {
        try {
          payload.r = new URL(payload.r).origin;
        } catch (error) {
          payload.r = null;
        }
      }
      delete payload.p;
      return payload;
    }
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://plausible.io/js/${scriptId}.js`;
  script.referrerPolicy = "no-referrer";
  script.addEventListener("error", () => {
    window.PocketPawsAnalytics = undefined;
    console.warn("Plausible analytics could not be loaded.");
  });
  document.head.append(script);
  window.PocketPawsAnalytics = {
    track(event) {
      if (event !== "pageview" && allowedEvents.has(event)) window.plausible(event);
    }
  };
})();
