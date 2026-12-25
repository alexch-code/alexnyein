const plans = [
  [
    "Essentials",
    1200,
    "A consistent presence on social media.",
    [
      "Monthly content calendar",
      "Branded posts and captions",
      "Post scheduling",
      "Monthly performance report",
    ],
  ],
  [
    "Growth",
    2100,
    "Reach new customers with paid campaigns.",
    [
      "Everything in Essentials",
      "Short-form video editing",
      "Meta campaign management",
      "Ad creative testing",
    ],
  ],
  [
    "Full Digital",
    4200,
    "Connect your campaigns to your storefront.",
    [
      "Everything in Growth",
      "Product photography and video",
      "Shopify content updates",
      "Campaign and store performance review",
    ],
  ],
];
const extras = [
  ["audit", "Channel audit", 500, "A channel review and a 90-day action plan."],
  [
    "store",
    "Shopify website",
    1500,
    "Store design, product navigation and setup.",
  ],
  [
    "desk",
    "DF Order Desk",
    50,
    "Custom order tracking for jewelers. Free for 15 days, then billed monthly.",
  ],
];
const money = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
const $ = (selector) => document.querySelector(selector);
export function setupQuotes() {
  const dialog = $("#quote"),
    form = dialog.querySelector("form"),
    plan = $("#plan"),
    notes = $("#brief");
  $("#plans").innerHTML = plans
    .map(
      ([name, cost, desc, features], i) => `
    <article class="${i === 1 ? "popular" : ""}"><h3>${name}</h3>${i === 1 ? "<small>Recommended</small>" : ""}
    <p>${desc}</p><strong>${money(cost)}</strong> / month
    <ul>${features.map((text) => "<li>" + text + "</li>").join("")}</ul>
    <button data-quote="${name}" class="btn ${i === 1 ? "primary" : ""}">Choose ${name} <i aria-hidden="true" class="diagonal"></i></button></article>`,
    )
    .join("");
  $("#extras").innerHTML = extras
    .map(
      ([id, name, cost, desc]) =>
        `<button data-quote="${id}"><b>${name}</b><span>${desc}</span><strong>${id === "store" ? "From " : ""}${money(cost)}${id === "desk" ? " / month" : ""}</strong><i>+</i></button>`,
    )
    .join("");
  for (const [name, cost] of plans)
    plan.add(new Option(name + " · " + money(cost) + "/month", name));
  $("#options").innerHTML = extras
    .map(
      ([id, name, cost]) =>
        `<label><input type="checkbox" value="${id}">${name}<span>${money(cost)}${id === "desk" ? "/month" : ""}</span></label>`,
    )
    .join("");
  const checks = Array.from(form.querySelectorAll("input"));
  let request = "";
  function update() {
    const monthlyPlan = plans.find(([name]) => name === plan.value);
    const selected = extras.filter(([id]) =>
      checks.some((box) => box.value === id && box.checked),
    );
    const monthly =
      (monthlyPlan?.[1] || 0) +
      (selected.find(([id]) => id === "desk")?.[2] || 0);
    const once = selected.reduce(
      (n, [id, , cost]) => (id === "desk" ? n : n + cost),
      0,
    );
    const totals = [
      monthly && money(monthly) + "/month",
      once && money(once) + " one-time",
    ]
      .filter(Boolean)
      .join(" + ");
    const items = [plan.value, ...selected.map(([, name]) => name)]
      .filter(Boolean)
      .join(", ");
    const subject = items
      ? "Quote request — " + items
      : "Free consultation request";
    const body = [
      "Hi C-Chat Studio,",
      items
        ? "I’d like a quote for " + items + "."
        : "I’d like a free consultation.",
      totals && "Starting estimate in USD before ad spend — " + totals,
      notes.value.trim(),
      "What are the next steps?",
    ]
      .filter(Boolean)
      .join("\n\n");
    request = subject + "\n\n" + body;
    $("#total").textContent = totals || "Free";
    $("#email").href =
      "mailto:nyein2k17@gmail.com?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);
    $("#copy").textContent = "Copy request";
    $("#manual").hidden = true;
  }
  function open(key) {
    form.reset();
    plan.value = plans.some(([name]) => name === key) ? key : "";
    checks.forEach((box) => (box.checked = box.value === key));
    if (key === "build")
      notes.value = "I’d like to discuss a website or a custom system.";
    if (key === "photo")
      notes.value = "I’d like a quote for product photography and video.";
    update();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  form.oninput = update;
  form.onsubmit = (e) => e.preventDefault();
  document
    .querySelectorAll("[data-quote]")
    .forEach((button) => (button.onclick = () => open(button.dataset.quote)));
  $("#copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(request);
      $("#copy").textContent = "Copied";
    } catch {
      const field = $("#manual");
      field.hidden = false;
      field.value = request;
      field.select();
    }
  };
  return open;
}
