import { sculpture } from "./sculpture.js";
import { earth } from "./earth.js";
import { setupQuotes } from "./quotes.js?crm=1";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)");
const motion = new EventTarget();
const motionButtons = [$("#motion"), $(".mini-motion"), $("#service-motion")];
function setMotion(active) {
  motion.active = active;
  document.body.classList.toggle("still", !active);
  for (const button of motionButtons) {
    button.setAttribute(
      "aria-label",
      active ? "Pause animations" : "Resume animations",
    );
    button.title = button.getAttribute("aria-label");
  }
  $(".mini-motion").textContent = $("#motion span").textContent = "";
  $("#motion span:last-child").textContent = active
    ? "Pause motion"
    : "Play motion";
  motion.dispatchEvent(new Event("change"));
}
setMotion(!prefersReduced.matches);
prefersReduced.addEventListener("change", (e) => setMotion(!e.matches));
motionButtons.forEach(
  (button) => (button.onclick = () => setMotion(!motion.active)),
);
// Keep all eight videos silent, and only decode cards on screen.
const visibleLoops = new Set();
function syncLoop(video) {
  if (
    !visibleLoops.has(video) ||
    !motion.active ||
    document.hidden ||
    $("dialog[open]")
  ) {
    video.pause();
    return;
  }
  video.muted = true;
  video.play().catch((error) => {
    // A browser or low-power setting can block muted autoplay.
    if (error.name === "NotAllowedError" && motion.active) setMotion(false);
  });
}
function syncLoops() {
  visibleLoops.forEach(syncLoop);
}
const loopObserver = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) visibleLoops.add(target);
    else visibleLoops.delete(target);
    syncLoop(target);
  }
});
$$(".services video").forEach((video) => loopObserver.observe(video));
motion.addEventListener("change", syncLoops);
document.addEventListener("visibilitychange", syncLoops);
const dialogObserver = new MutationObserver(syncLoops);
$$("dialog").forEach((dialog) =>
  dialogObserver.observe(dialog, { attributeFilter: ["open"] }),
);

const ny = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
const tick = () => ($("#clock").textContent = ny.format(new Date()) + " ET");
tick();
setInterval(tick, 1000);

const menu = $("#menu"),
  nav = $("#nav"),
  compact = matchMedia("(max-width: 850px)");
function toggleMenu(open) {
  if (nav.classList.contains("open") === open) return;
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.classList.toggle("open", open);
  if (open) nav.scrollTop = 0;
}
menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
function dismissOutside(e) {
  if (!menu.contains(e.target) && !nav.contains(e.target)) toggleMenu(false);
}
document.addEventListener("click", dismissOutside);
document.addEventListener("focusin", dismissOutside);
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
const anchors = $$("#nav a");
const sections = anchors.map((a) => $(a.hash));
compact.addEventListener("change", () => {
  toggleMenu(false);
  if (compact.matches && nav.contains(document.activeElement)) menu.focus();
  else if (!compact.matches && document.activeElement === menu)
    (nav.querySelector("[aria-current]") || anchors[0]).focus();
});
let current;
function onScroll() {
  $(".top").classList.toggle("solid", scrollY > 25);
  const active = sections.findLastIndex(
    (section) => section.getBoundingClientRect().top <= innerHeight * 0.42,
  );
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  const next = atEnd ? anchors.at(-1) : anchors[active];
  if (next === current) return;
  current?.removeAttribute("aria-current");
  current = next;
  current?.setAttribute("aria-current", "location");
}
onScroll();
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
if (window.IntersectionObserver) {
  const reveal = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      reveal.unobserve(e.target);
      if (motion.active && e.boundingClientRect.top > innerHeight * 0.25)
        e.target.animate(
          [
            { opacity: 0, transform: "translateY(24px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 620,
            delay: (e.target.offsetLeft / innerWidth) * 180,
            easing: "ease-out",
            fill: "backwards",
          },
        );
    }
  });
  $$(".reveal").forEach((el) => reveal.observe(el));
}
for (const dialog of $$("dialog")) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close();
  });
}
const quote = setupQuotes();

// Only sample figures are displayed here. Nothing in this view connects to client data.
const examples = [
  null, // The CRM workflow is static HTML, without sample metrics.
  {
    metrics: [
      ["Sales", "$8,540"],
      ["Orders", "126"],
      ["Low stock", "8"],
    ],
    daily: [760, 1210, 930, 1410, 1130, 1470, 1630],
  },
  {
    metrics: [
      ["Bookings", "84"],
      ["New clients", "21"],
      ["Open slots", "12"],
    ],
    daily: [8, 11, 15, 10, 14, 17, 9],
  },
  {
    metrics: [
      ["Tasks done", "48"],
      ["In progress", "18"],
      ["Due soon", "5"],
    ],
    daily: [9, 6, 10, 5, 11, 4, 3],
  },
];
const examplesNav = $$(".segments button");
function showExample(index) {
  examplesNav.forEach((button, i) =>
    button.setAttribute("aria-pressed", String(i === index)),
  );
  const example = examples[index];
  $("#crm-example").hidden = Boolean(example);
  $("#dashboard-example").hidden = !example;
  if (!example) return;
  const { metrics, daily } = example;
  $("#metrics").innerHTML = metrics
    .map(([label, value]) => `<div>${label}<strong>${value}</strong></div>`)
    .join("");
  const peak = Math.max(...daily);
  const points = daily.map((n, i) => [i * 70, 100 - (92 * n) / peak]);
  let line = "M" + points[0].join(" ");
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    line += ` C${x - 38} ${points[i - 1][1]} ${x - 32} ${y} ${x} ${y}`;
  }
  $("#trend").setAttribute("d", line);
  $("#area-fill").setAttribute("d", line + " V100 H0 Z");
  const chart = $("#dashboard-example svg");
  if (motion.active) {
    chart.getAnimations().forEach((animation) => animation.cancel());
    chart.animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
      { duration: 600, easing: "ease-out" },
    );
  }
  chart.setAttribute(
    "aria-label",
    metrics[0][0] + " from Monday to Sunday: " + daily.join(", "),
  );
}
examplesNav.forEach((button, i) => (button.onclick = () => showExample(i)));
showExample(0);

const projects = [
  {
    title: "Social content",
    type: "Instagram & Facebook",
    cover: "media/v/IMG_2753.jpg",
    intro:
      "We turned questions at the jewelry counter into short Instagram and Facebook videos.",
    story:
      "How does a marquise cut look next to an oval or a pear? We filmed the stones on a phone under a single desk light in the showroom. We edited the clips the same day so the team could answer customer questions with a close-up of the actual piece.",
    videos: [2753, 2758, 2751],
    captions: ["Marquise", "Oval", "Pear"],
    url: "https://www.instagram.com/diamondsflashnyc/",
    link: "Visit @diamondsflashnyc",
  },
  {
    title: "Photo & video",
    inquiry: "Ask about photo & video",
    quoteKey: "photo",
    type: "Studio photography",
    cover: "media/p/IMG_2756.jpg",
    intro:
      "Macro photographs and slow rotations show how a diamond catches the light.",
    story:
      "We held each stone in tweezers against black, then shot stills and video from multiple angles. We cut the footage for social feeds and prepared the same pieces for the store and paid campaigns.",
    videos: [2741, 2780, 2739],
    captions: ["Hexagonal step cut", "Emerald cut", "Cushion"],
    images: ["2752", "2756", "2782", "2733", "2743", "2781"].map((id, i) => [
      "media/p/IMG_" + id + ".jpg",
      [
        "Marquise",
        "Oval",
        "Emerald",
        "Cushion",
        "Hexagonal",
        "Emerald, top view",
      ][i],
    ]),
  },
  {
    title: "Storefront",
    type: "Shopify development",
    cover: "media/site/custom.jpg",
    intro:
      "The shop, custom jewelry service and showroom appointments in one Shopify store.",
    story:
      "Some shoppers want to choose a stone online. Others want to see it in person. We connected the diamond selector and ring builder to live inventory and added showroom booking to the Shopify store. A separate supplier feed keeps the watch catalog in sync.",
    images: ["home", "custom", "watches", "product"].map((id, i) => [
      "media/site/" + id + ".jpg",
      ["Storefront", "Custom jewelry", "Watch catalog", "Product details"][i],
    ]),
    url: "https://www.diamondsflash.com/",
    link: "Visit the storefront",
  },
  {
    title: "Order Desk",
    type: "Custom software",
    intro:
      "A custom order tracker for jewelers, from stone selection through delivery.",
    story:
      "A custom ring goes through design, casting and setting before it ships. We built Order Desk so the team can check the production stage, prepare documents and track delivery from the same order record.",
    inquiry: "Plan my order management system",
    quoteKey: "dashboard",
    steps: [
      ["Design", "Record the stone selection and follow the CAD design."],
      ["Production", "Track the piece through casting and setting."],
      ["Delivery", "Use the order details for invoices and appraisal certificates, then track shipping."],
    ],
  },
];
const tabs = $$(".project-tabs button"),
  dialog = $("#project"),
  inner = $(".project-inner");
let index = 0;
const rotate = sculpture($("#sculpt"), motion);
function choose(i) {
  index = (i + projects.length) % projects.length;
  rotate(index);
  tabs.forEach((tab, n) =>
    tab.setAttribute("aria-pressed", String(index === n)),
  );
  const p = projects[index];
  $("#current").textContent = "0" + (index + 1);
  const cover = p.cover
    ? `<img src="${p.cover}" width="110" height="76" alt="">`
    : "";
  $("#summary").innerHTML =
    `${cover}<div class="eyebrow">${p.type}</div><h3>${p.title}</h3><p>${p.intro}</p>`;
}
tabs.forEach((button, i) => (button.onclick = () => choose(i)));
$("#prev").onclick = () => choose(index - 1);
$("#next").onclick = () => choose(index + 1);
let swipe;
$("#sculpt").addEventListener("touchstart", (e) => (swipe = e.touches[0]), {
  passive: true,
});
$("#sculpt").addEventListener("touchend", (e) => {
  if (!swipe) return;
  const x = e.changedTouches[0].clientX - swipe.clientX,
    y = e.changedTouches[0].clientY - swipe.clientY;
  if (Math.abs(x) > Math.max(45, Math.abs(y))) choose(index + (x > 0 ? -1 : 1));
  swipe = null;
});
choose(0);
function openProject() {
  const p = projects[index];
  const steps = p.steps
    ?.map(([title, detail]) => `<li><h3>${title}</h3><p>${detail}</p></li>`)
    .join("");
  const videos =
    p.videos
      ?.map(
        (id, i) =>
          `<figure><video controls playsinline muted loop preload="none" poster="media/v/IMG_${id}.jpg" src="media/v/IMG_${id}.mp4"></video><figcaption>${p.captions[i]}</figcaption></figure>`,
      )
      .join("") || "";
  const images =
    p.images
      ?.map(
        ([src, title]) =>
          `<figure><img src="${src}" loading="lazy" alt="${title}"><figcaption>${title}</figcaption></figure>`,
      )
      .join("") || "";
  inner.innerHTML = `<p class="eyebrow label">Diamonds Flash NYC / 0${index + 1}</p>
  <h2 id="project-title">${p.title}</h2><p>${p.story}</p>
  ${steps
    ? `<ol class="work-summary" aria-label="Order workflow">${steps}</ol>`
    : `<div class="gallery ${p.videos ? "macro" : ""}">${videos}${images}</div>`}
  <div class="case-links">${p.url ? `<a class="text-link" href="${p.url}" target="_blank" rel="noopener">${p.link} <i aria-hidden="true" class="diagonal"></i></a>` : '<button class="text-link" id="ask">' + p.inquiry + ' <i aria-hidden="true" class="diagonal"></i></button>'}
  <button class="btn" id="advance">Next project →</button></div>`;
  if ($("#ask"))
    $("#ask").onclick = () => {
      dialog.close();
      quote(p.quoteKey);
    };
  $("#advance").onclick = () => {
    choose(index + 1);
    openProject();
  };
  if (!dialog.open) dialog.showModal();
  dialog.querySelector(".close").focus({ preventScroll: true });
  dialog.scrollTop = 0;
  inner.querySelectorAll("video").forEach((video) =>
    video.addEventListener("play", () => {
      inner.querySelectorAll("video").forEach((other) => {
        if (video !== other) other.pause();
      });
    }),
  );
}
dialog.onclose = () => {
  // A queued close event can arrive after the visitor reopens a project.
  if (!dialog.open) inner.replaceChildren();
};
$("#view").onclick = openProject;
earth($("#globe"), motion).catch(() => {
  /* The hero has a local still background. */
});
