import { sculpture } from "./sculpture.js";
import { earth } from "./earth.js";
import { setupQuotes } from "./quotes.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)");
const motion = new EventTarget();
const motionButtons = [$("#motion"), $(".mini-motion")];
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
  nav = $("#nav");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.classList.toggle("open", open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest(".top")) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
const anchors = $$("#nav a");
const sections = anchors.map((a) => $(a.hash));
function onScroll() {
  $(".top").classList.toggle("solid", scrollY > 25);
  const active = sections.findLastIndex(
    (section) => section.getBoundingClientRect().top <= innerHeight * 0.42,
  );
  anchors.forEach((a, i) => a.classList.toggle("active", active === i));
}
onScroll();
addEventListener("scroll", onScroll, { passive: true });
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
const projects = [
  {
    title: "Social content",
    type: "Instagram & Facebook",
    cover: "media/v/IMG_2753.jpg",
    intro:
      "Short videos of real pieces and customer requests, filmed on the showroom floor.",
    story:
      "We shot loose stones, rings and watches in 4K on a phone under one desk light. Same-day edits let us answer questions from the counter with a close-up customers could share.",
    stats: [
      ["1.74M", "Instagram views in year one"],
      ["10.7×", "Year-over-year views"],
      ["31×", "Year-over-year interactions"],
    ],
    videos: [2753, 2758, 2751],
    captions: ["Marquise", "Oval", "Pear"],
    url: "https://www.instagram.com/diamondsflashnyc/",
    link: "Visit @diamondsflashnyc",
  },
  {
    title: "Photo & video",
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
      "We built a diamond selector and ring builder that connect to live inventory. A supplier feed keeps the watch catalog in sync, and visitors can book a showroom appointment when they want a closer look.",
    stats: [["590+", "Watches synced from the supplier"]],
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
    cover: "media/od/board.jpg",
    intro:
      "A custom order tracker for jewelers, from stone selection through delivery.",
    story:
      "We built a shared view of each order, its production stage, deposits and shipping. The team can prepare invoices and appraisal certificates without retyping the order. Screens show demo data.",
    stats: [
      ["7", "Production stages"],
      ["15 days", "Free trial"],
      ["$50", "Per month"],
    ],
    images: [
      ["media/od/board.jpg", "Order dashboard"],
      ["media/od/order.jpg", "Order details"],
      ["media/od/invoice-editor.jpg", "Invoice editor"],
      ["media/od/mobile.jpg", "Mobile view"],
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
  $("#summary").innerHTML =
    `<img src="${p.cover}" width="110" height="76" alt=""><div class="eyebrow">${p.type}</div><h3>${p.title}</h3><p>${p.intro}</p>`;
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
  const stats =
    p.stats
      ?.map(
        ([value, text]) => `<div><strong>${value}</strong><p>${text}</p></div>`,
      )
      .join("") || "";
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
  ${stats ? '<div class="results">' + stats + "</div>" : ""}
  <div class="gallery ${p.videos ? "macro" : ""}">${videos}${images}</div>
  <div class="case-links">${p.url ? `<a class="text-link" href="${p.url}" target="_blank" rel="noopener">${p.link} <i aria-hidden="true" class="diagonal"></i></a>` : '<button class="text-link" id="ask">Ask about ' + p.title + ' <i aria-hidden="true" class="diagonal"></i></button>'}
  <button class="btn" id="advance">Next project →</button></div>`;
  if ($("#ask"))
    $("#ask").onclick = () => {
      dialog.close();
      quote(index === 3 ? "desk" : "photo");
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
dialog.onclose = () => inner.replaceChildren();
$("#view").onclick = openProject;
earth($("#globe"), motion).catch(() => {
  /* The hero has a local still background. */
});
