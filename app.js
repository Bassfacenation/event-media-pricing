/* Runs the pricing page. Prices, packages and wording are in prices.js.

   TEAM DISCOUNT: clients never see a discount box. To quote someone a
   discount, open https://pricing.bassfacenation.com/?team                 */

/* Where booking requests go: the "Website booking requests" Google Form in
   BFN's Google account. HQ reads its spreadsheet every hour. If a question is
   deleted and re-added in Google Forms, its number here has to be updated. */
const BOOKING_FORM = {
  url: "https://docs.google.com/forms/d/e/1FAIpQLSdMnbuh5kwLIqTNYXzDxkO_1ABBHwpMLwu5dr3dXr_9tKFreg/formResponse",
  entries: {
    name: "entry.20142385", email: "entry.40131174", phone: "entry.2147151856",
    date: "entry.924645138", venue: "entry.1635139942", time: "entry.812558458",
    package: "entry.719794930", total: "entry.935380950",
    quote: "entry.1809204161", notes: "entry.2007013252",
  },
};

const $ = (id) => document.getElementById(id);

// Format a number as money, e.g. 1234.5 -> "$1,234.50" (or whole if round)
function money(n) {
  const rounded = Math.round(n * 100) / 100;
  return CONFIG.currency + rounded.toLocaleString("en-US", {
    minimumFractionDigits: rounded % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  });
}
const amount = (n) => (n < 0 ? "−" + money(-n) : money(n));

// The current selection, kept in one place
const state = {
  packageId: CONFIG.packages[0].id,  // start on the first package
  addons: {},                        // { addonId: quantity-or-1 }
  discountPercent: 0,
};

const currentPackage = () => CONFIG.packages.find((p) => p.id === state.packageId);
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;


/* ---------- Build the screen (once) ---------- */

function buildPackages() {
  $("packages").innerHTML = CONFIG.packages.map((p) => `
    <div class="pkg">
      <input type="radio" name="package" value="${p.id}" aria-labelledby="${p.id}-n ${p.id}-p"
             aria-describedby="${p.id}-d" ${p.id === state.packageId ? "checked" : ""}>
      <div class="pkg-head">
        <span class="name" id="${p.id}-n">${p.name}</span>
        <span class="price" id="${p.id}-p">${money(p.price)}</span>
      </div>
      <div id="${p.id}-d">
        <p class="sum">${p.summary}</p>
        ${list(p.includes)}
      </div>
    </div>`).join("");

  $("packages").addEventListener("change", (e) => {
    state.packageId = e.target.value;
    render();
  });
}

function buildAddons() {
  CONFIG.addons.forEach((addon) => {
    const row = document.createElement("div");
    row.className = "add";
    const set = (v) => {
      if (v > 0) state.addons[addon.id] = v;
      else delete state.addons[addon.id];
      row.classList.toggle("on", v > 0);
      render();
    };

    if (addon.type === "toggle") {
      row.innerHTML = `
        <label class="n" for="${addon.id}">${addon.name}</label>
        <span class="amt">${money(addon.price)}</span>
        <span class="ctl"><input class="check" type="checkbox" id="${addon.id}"></span>`;
      row.querySelector("input").addEventListener("change", (e) => set(e.target.checked ? 1 : 0));
    } else {
      row.innerHTML = `
        <span class="n">${addon.name}</span>
        <span class="amt">${money(addon.price)} per ${addon.unit}</span>
        <span class="ctl"><span class="qty">
          <button type="button" aria-label="Less: ${addon.name}">−</button>
          <input type="number" inputmode="numeric" min="0" step="1" value="0" aria-label="${addon.name}, number of ${addon.units}">
          <button type="button" aria-label="More: ${addon.name}">+</button>
        </span></span>`;
      const input = row.querySelector("input");
      const [less, more] = row.querySelectorAll("button");
      const read = () => Math.max(0, Math.floor(Number(input.value)) || 0);
      const step = (d) => { input.value = Math.max(0, read() + d); set(read()); };
      less.addEventListener("click", () => step(-1));
      more.addEventListener("click", () => step(1));
      input.addEventListener("input", () => set(read()));
      input.addEventListener("blur", () => { input.value = read(); });
      input.addEventListener("focus", () => input.select());
    }
    $("addons").appendChild(row);
  });
}

// Only on the team link (?team)
function buildDiscount() {
  if (!new URLSearchParams(location.search).has("team")) return;
  $("discount").innerHTML =
    '<label class="disc">Team discount % <input type="number" min="0" max="100" value="0"></label>';
  $("discount").querySelector("input").addEventListener("input", (e) => {
    state.discountPercent = Math.min(100, Math.max(0, parseFloat(e.target.value) || 0));
    render();
  });
}


/* ---------- Do the math ---------- */

function calculate() {
  const pkg = currentPackage();
  const lines = [{ label: pkg.name, amount: pkg.price }];

  CONFIG.addons.forEach((addon) => {
    const qty = state.addons[addon.id];
    if (!qty) return;
    const count = addon.type === "quantity" ? ` (${qty} ${qty === 1 && addon.id !== "extra_photos" ? addon.unit : addon.units})` : "";
    lines.push({ label: addon.name + count, amount: addon.price * qty });
  });

  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
  const discount = subtotal * (state.discountPercent / 100);
  if (discount > 0) lines.push({ label: `Discount (${state.discountPercent}%)`, amount: -discount });
  const total = subtotal - discount;
  return { lines, total, deposit: total * (CONFIG.depositPercent / 100) };
}


/* ---------- Show the results ---------- */

function render() {
  const { lines, total, deposit } = calculate();
  $("breakdown").innerHTML = lines
    .map((l) => `<div class="line"><span>${l.label}</span><span class="amt">${amount(l.amount)}</span></div>`)
    .join("");
  $("print-includes").innerHTML = `<b>${currentPackage().name} includes</b>${list(currentPackage().includes)}`;
  $("total").textContent = $("bar-total").textContent = money(total);
  $("deposit").textContent = `${money(deposit)} deposit to book (${CONFIG.depositPercent}%)`;
  $("email-link").href = bookingEmailUrl();
}


/* ---------- The quote as text, for copying and for the booking email ---------- */

function quoteLines() {
  const { lines, total, deposit } = calculate();
  return [
    ...lines.map((l) => `- ${l.label}: ${amount(l.amount)}`),
    `- TOTAL: ${money(total)}`,
    `- Deposit to book (${CONFIG.depositPercent}%): ${money(deposit)}`,
  ];
}

function quoteAsText() {
  return [
    `${CONFIG.businessName} quote`, "", ...quoteLines(), "",
    `${currentPackage().name} includes: ${currentPackage().includes.join("; ")}.`,
  ].join("\n");
}

const field = (name) => $("book").elements[name].value.trim();

function bookingEmailUrl() {
  const body = [
    `Hi ${CONFIG.businessName},`, "", "I'd like to book the following:", "", ...quoteLines(), "",
    `Event date: ${field("date")}`, `Venue and city: ${field("venue")}`, `Set time: ${field("time")}`,
    `Name: ${field("name")}`, `Phone: ${field("phone")}`, "",
    `Anything else: ${field("notes")}`,
  ].join("\r\n");
  const subject = `Booking request: ${currentPackage().name} (${money(calculate().total)})`;
  return `mailto:${CONFIG.bookingEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}


/* ---------- Send the booking request ---------- */

async function sendBooking(e) {
  e.preventDefault();
  if (field("website")) return;  // filled in only by spam bots

  const { entries, url } = BOOKING_FORM;
  const data = new URLSearchParams();
  for (const name of ["name", "email", "phone", "date", "venue", "time", "notes"]) data.set(entries[name], field(name));
  data.set(entries.package, currentPackage().name);
  data.set(entries.total, money(calculate().total));
  data.set(entries.quote, quoteLines().join("\n"));

  const btn = $("book-btn");
  btn.disabled = true;
  btn.textContent = "Sending";
  try {
    await fetch(url, { method: "POST", mode: "no-cors", body: data });
    btn.hidden = true;
    $("book-msg").className = "done";
    $("book-msg").textContent = `Request sent. We will reply to ${field("email")}.`;
  } catch {
    btn.disabled = false;
    btn.textContent = "Try again";
    $("book-msg").firstChild.textContent = "That did not go through. Check your connection and try again. ";
  }
}


/* ---------- Start ---------- */

// Briefly change a button's text to give feedback
function flash(btn, msg) {
  const original = btn.dataset.label || (btn.dataset.label = btn.textContent);
  btn.textContent = msg;
  setTimeout(() => { btn.textContent = original; }, 1600);
}

document.querySelectorAll("a.mail").forEach((a) => {
  a.textContent = CONFIG.bookingEmail;
  a.href = "mailto:" + CONFIG.bookingEmail;
});
buildPackages();
buildAddons();
buildDiscount();
render();

$("book").addEventListener("submit", sendBooking);
$("book").addEventListener("input", render);
$("copy-btn").addEventListener("click", async (e) => {
  const btn = e.currentTarget;
  try {
    await navigator.clipboard.writeText(quoteAsText());
    flash(btn, "Copied");
  } catch {
    flash(btn, "Could not copy");
  }
});
$("print-btn").addEventListener("click", () => window.print());

// On a phone, the total bar steps aside once the quote itself is on screen
new IntersectionObserver(([e]) => $("bar").classList.toggle("away", e.isIntersecting || e.boundingClientRect.top < 0))
  .observe($("quote"));
