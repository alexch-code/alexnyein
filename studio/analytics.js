// Public identifiers only. Empty settings make no requests.
(() => {
  const cloudflareSiteToken = "dabe0a2018594229add698abfef67e76";
  const gaMeasurementId = "G-WD6PQM0ZHD";
  if (!["cchatstudio.com", "www.cchatstudio.com"].includes(location.hostname)) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;

  if (/^[a-f0-9]{32}$/i.test(cloudflareSiteToken) && !document.querySelector("script[data-cf-beacon],script[src*='cloudflareinsights.com/beacon']")) {
    const script = document.createElement("script");
    script.src = "https://static.cloudflareinsights.com/beacon.min.js";
    script.setAttribute("data-cf-beacon", JSON.stringify({ token: cloudflareSiteToken }));
    script.type = "module";
    document.head.append(script);
  }
  if (!/^G-[A-Z0-9]{6,16}$/.test(gaMeasurementId)) return;
  const key = "cchat:ga4:v1";
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  const panel = document.createElement("aside");
  panel.setAttribute("aria-label", "Optional website analytics");
  panel.style.cssText = "position:fixed;bottom:14px;left:14px;z-index:1000;width:min(410px,calc(100vw - 28px));padding:18px;border:1px solid #664653;background:#191319;color:#fff;border-radius:15px;box-sizing:border-box;font:15px/1.5 system-ui";
  panel.innerHTML = '<p style="margin:0 0 12px">May we use Google Analytics cookies to measure visits and package and contact clicks? We don’t include your project notes in these events. You can change your choice in the footer.</p><button type="button" class="btn" value="yes">Allow</button> <button type="button" class="btn" value="no">Decline</button>';
  const settings = document.createElement("button");
  settings.type = "button";
  settings.textContent = "Analytics choices";
  settings.style.cssText = "font:12px system-ui;color:inherit;text-decoration:underline;margin:12px 0";
  document.querySelector("footer .bottom").before(settings);
  document.body.append(panel);
  settings.onclick = () => { panel.hidden = false; panel.querySelector("button").focus(); };
  let initialized = false;
  function enable() {
    window["ga-disable-" + gaMeasurementId] = false;
    if (initialized) return;
    initialized = true;
    window.dataLayer = window.dataLayer || [];
    function tag() { window.dataLayer.push(arguments); }
    tag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
    tag("js", new Date());
    // Exclude arbitrary query strings and fragment data from the page location.
    const entry = new URL(location.origin + location.pathname);
    for (const [k,v] of new URLSearchParams(location.search)) {
      if (["utm_source","utm_medium","utm_campaign"].includes(k) && /^[a-z0-9_-]{1,60}$/i.test(v)) entry.searchParams.set(k,v);
    }
    let source = "";
    try { source = new URL(document.referrer).origin; } catch {}
    tag("config", gaMeasurementId, { page_location: entry.href, page_referrer: source, allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + gaMeasurementId;
    document.head.append(script);
    const plans = ["Essentials", "Growth", "Full Digital"];
    function track(event, params = {}) {
      if (choice === "yes") tag("event", event, params);
    }
    document.addEventListener("click", (e) => {
      const el = e.target.closest("a,button");
      if (!el) return;
      if (el.id === "email") track("quote_draft_click");
      else if (el.id === "copy") track("quote_copy_click");
      else if (el.hasAttribute("data-quote")) {
        track("quote_open");
        if (plans.includes(el.dataset.quote)) track("package_select", {package_name: el.dataset.quote});
      } else if (el.matches('a[href^="mailto:"]')) track("contact_email_click");
      else if (el.matches('a[href="#packages"]')) track("packages_click");
      else if (el.matches('a[href^="https://www.instagram.com/cchatstudio/"]')) track("instagram_profile_click");
    });
    document.addEventListener("change", ({target}) => {
      if (target.id === "plan" && plans.includes(target.value)) track("package_select", {package_name: target.value});
    });
  }
  panel.onclick = ({target}) => {
    if (!["yes","no"].includes(target.value)) return;
    choice = target.value;
    try { localStorage.setItem(key, choice); } catch {}
    panel.hidden = true;
    if (choice === "yes") enable();
    else {
      window["ga-disable-" + gaMeasurementId] = true;
      for (const cookie of ["_ga", "_ga_" + gaMeasurementId.slice(2)]) {
        for (const domain of ["", "; Domain=cchatstudio.com"]) document.cookie = cookie + "=; Max-Age=0; Path=/; Secure" + domain;
      }
    }
  };
  panel.hidden = choice === "yes" || choice === "no";
  if (choice === "yes") enable();
})();
