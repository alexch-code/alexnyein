const meta = "Management of 1 Meta campaign with 2 ad variations";
const instagram = "1 automated Instagram DM reply with a booking or inquiry link";
const plans = [
  [
    "Essentials",
    1200,
    "Keep your pages active with photos you already have.",
    [
      "8 image or carousel posts",
      "Branded designs using your photos",
      "Captions and a monthly calendar",
      "Instagram and Facebook scheduling",
      "Monthly performance report",
    ],
  ],
  [
    "Growth",
    2400,
    "We edit your footage into Reels and manage a Meta campaign.",
    [
      "12 posts total, including 4 Reels",
      "Editing from footage you supply",
      meta,
      instagram,
      "Monthly content and ad report",
    ],
  ],
  [
    "Full Digital",
    4500,
    "Get fresh product photos and video for social and Shopify.",
    [
      "16 posts total, including 6 Reels",
      "1 two-hour product shoot in NYC",
      meta,
      instagram,
      "Up to 4 Shopify product page edits",
      "Up to 5 instant answers in Shopify Inbox",
      "Monthly content, ad and store review",
    ],
  ],
];
const extras = [
  [
    "audit",
    "Channel audit",
    500,
    "A channel review, a written 90-day action plan and a one-hour walkthrough.",
  ],
  [
    "store",
    "Shopify website",
    1500,
    "Store design, product navigation and setup.",
  ],
  [
    "chatbot",
    "Custom AI chatbot",
    null,
    "Answer common questions from approved content and route complex requests to your team.",
  ],
  [
    "dashboard",
    "Custom CRM & business software",
    null,
    "Customer relationship management (CRM) and order tracking in one dashboard.",
  ],
];
const money = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
const extraPrice = (id, cost) =>
  cost === null
    ? "By quote"
    : (id === "store" ? "From " : "") + money(cost) + " one-time";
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
    <p>${desc}</p><div class="rate"><strong>${money(cost)}</strong> / month</div>
    <ul>${features.map((text) => "<li>" + text + "</li>").join("")}</ul>
    <button data-quote="${name}" class="btn ${i === 1 ? "primary" : ""}">Choose ${name} <i aria-hidden="true" class="diagonal"></i></button></article>`,
    )
    .join("");
  $("#extras").innerHTML = extras
    .map(
      ([id, name, cost, desc]) =>
        `<button data-quote="${id}"><b>${name}</b><span>${desc}</span><strong>${extraPrice(id, cost)}</strong><i>+</i></button>`,
    )
    .join("");
  for (const [name, cost] of plans)
    plan.add(new Option(name + " · " + money(cost) + "/month", name));
  $("#options").innerHTML = extras
    .map(
      ([id, name, cost]) =>
        `<label><input type="checkbox" value="${id}">${name}<span>${extraPrice(id, cost)}</span></label>`,
    )
    .join("");
  const checks = Array.from(form.querySelectorAll("input"));
  const address = $("#recipient");
  const recipient = address.textContent.trim();
  const message = $("#message");
  const manual = $("#manual");
  let request = "";
  function update() {
    const monthlyPlan = plans.find(([name]) => name === plan.value);
    const selected = extras.filter(([id]) =>
      checks.some((box) => box.value === id && box.checked),
    );
    const custom = selected.filter(([, , cost]) => cost === null);
    const dashboard = custom.some(([id]) => id === "dashboard");
    const chatbot = custom.some(([id]) => id === "chatbot");
    const summary = $("#plan-summary");
    summary.hidden = !monthlyPlan;
    summary.textContent = monthlyPlan
      ? monthlyPlan[3].join(" · ")
      : "";
    $("#dashboard-hint").hidden = !dashboard;
    if (dashboard) notes.setAttribute("aria-describedby", "dashboard-hint");
    else notes.removeAttribute("aria-describedby");
    notes.placeholder = dashboard
      ? "We use a spreadsheet and need quote reminders."
      : chatbot
        ? "Where should the bot reply, and when should your team take over?"
        : "What do you need, and when?";
    const monthly = monthlyPlan?.[1];
    const once = selected.reduce((sum, [, , cost]) => sum + (cost ?? 0), 0);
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
      monthlyPlan && monthlyPlan[3].join(" · "),
      totals && "Starting estimate in USD — " + totals,
      (monthlyPlan || chatbot || dashboard) &&
        "Ad spend and software subscriptions are separate.",
      chatbot &&
        "Please quote the custom AI chatbot separately.",
      dashboard &&
        "Please quote the software separately based on our workflow.",
      notes.value.trim(),
      items
        ? "Please confirm the scope, timeline and final price for my approval."
        : "When are you available to talk?",
    ]
      .filter(Boolean)
      .join("\n\n");
    request = subject + "\n\n" + body;
    const byQuote = custom
      .map(([id]) => id === "dashboard" ? "software" : id)
      .join(" and ");
    $("#total").textContent = custom.length
      ? totals
        ? totals + " + " + byQuote + " by quote"
        : "Custom quote"
      : totals || "Free";
    const encodedSubject = encodeURIComponent(subject);
    const encodedBody = encodeURIComponent(body);
    address.href =
      `mailto:${recipient}?subject=${encodedSubject}&body=${encodedBody}`;
    $("#email").href = address.href;
    $("#gmail").href =
      "https://mail.google.com/mail/?view=cm&fs=1&to=" +
      encodeURIComponent(recipient) + `&su=${encodedSubject}&body=${encodedBody}`;
    $("#copy").textContent = "Copy request";
    message.textContent = "";
    manual.hidden = true;
    manual.value = "";
  }
  function open(key) {
    form.reset();
    plan.value = plans.some(([name]) => name === key) ? key : "";
    checks.forEach((box) => (box.checked = box.value === key));
    if (key === "photo")
      notes.value = "I’d like a quote for product photography and video.";
    update();
    dialog.showModal();
    form.scrollTop = 0;
  }
  form.oninput = update;
  form.onsubmit = (e) => e.preventDefault();
  document
    .querySelectorAll("[data-quote]")
    .forEach((button) => (button.onclick = () => open(button.dataset.quote)));
  $("#copy").onclick = async () => {
    const current = request;
    try {
      await navigator.clipboard.writeText(current);
      if (!dialog.open || request !== current) return;
      $("#copy").textContent = "Copied";
      message.textContent =
        `Request copied. Paste it into an email and send it to ${recipient}.`;
      manual.hidden = true;
    } catch {
      if (!dialog.open || request !== current) return;
      message.textContent =
        "Copy the selected text below, then paste it into your email.";
      manual.hidden = false;
      manual.value = current;
      manual.focus();
      manual.select();
    }
  };
  return open;
}
