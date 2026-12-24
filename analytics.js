(function () {
  "use strict";

  const hosts = document.querySelector('meta[name="vercel-analytics-hosts"]').content.split(",");
  if (location.protocol !== "https:" || !hosts.includes(location.hostname)) return;

  window.va = function () {
    (window.vaq = window.vaq || []).push(arguments);
  };
  window.va("beforeSend", (event) => {
    if (event.type !== "pageview") return null;
    return { ...event, url: new URL("/", event.url).href };
  });

  const script = document.createElement("script");
  script.defer = true;
  script.src = "/_vercel/insights/script.js";
  script.addEventListener("error", () => {
    console.warn("Vercel Web Analytics could not be loaded.");
  });
  document.head.append(script);
})();
