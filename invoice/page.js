/* The client's invoice. HQ puts the invoice in the link after the #, so it never reaches the web server.
   [number, client, [[what, amount]...], balance, date, due, "media"|"vintaj", locked Drive folder id or "", 1 if the files are unlocked] */
{
/* Where each check mark is saved: a Google Form in BFN's account, like the booking form. Empty = preview, nothing is saved. */
const SAVE = {url:"https://docs.google.com/forms/d/e/1FAIpQLSeJVTm_aHQEjO4TjILBjrUZ0INC-8Y9G2E4Dn9h42WAr9DTtA/formResponse", entries:{invoice:"entry.482741447", client:"entry.1385587347", balance:"entry.59151244", terms:"entry.494550380", brand:"entry.474952790"}};
const FEE = {pct:.019, flat:.1};
const $ = id => document.getElementById(id), esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const usd = n => "$" + (+n || 0).toLocaleString("en-US", {minimumFractionDigits:2, maximumFractionDigits:2});
const day = s => {const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ""); return m ? new Date(m[1], m[2]-1, m[3]).toLocaleDateString("en-US", {month:"long", day:"numeric", year:"numeric"}) : ""};
const sample = b => b === "vintaj" ? ["SAMPLE","Sample Company",[["Interview day, 8 hours",1200]],1200,"2026-12-26","","vintaj","",0] : ["SAMPLE","DJ Sample",[["Artist Spotlight, one-hour set, Dec 19, 2026",300]],300,"2026-12-26","","media","",0];
const read = h => {try {const v = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.replace(/-/g,"+").replace(/_/g,"/")), c => c.charCodeAt(0)))); return Array.isArray(v) && v[0] && v[1] && Array.isArray(v[2]) && +v[3] > 0 ? v : null} catch {return null}};
const preview = !SAVE.url;

function show(v){
  const [num, who, items, bal, date, due, brand, folder, open] = v, vin = brand === "vintaj", us = vin ? "Vintaj" : "BassFace Nation", total = items.reduce((a, x) => a + (+x[1] || 0), 0), paid = Math.round((total - bal) * 100) / 100;
  document.body.className = vin ? "vintaj" : ""; document.title = `Invoice ${num}, ${us}`;
  $("logo").src = vin ? "logo-vintaj.webp" : "logo.webp"; $("logo").alt = us;
  const files = /^[\w-]{10,}$/.test(folder || "") ? `<a href="https://drive.google.com/drive/folders/${esc(folder)}" target="_blank" rel="noopener">Open your folder</a>. ${open ? "It is unlocked." : "It unlocks once your payment is received."}` : "We’ll send your link once they’re ready and your payment is received.";
  $("main").innerHTML = `${preview ? `<p class="sample">Sample invoice. Nothing is saved, and please don’t pay from this page.</p>` : ""}
  <div class="who"><div><small>Invoice for</small><b>${esc(who)}</b></div><div><small>Invoice number</small><b>${esc(num)}</b></div></div>
  <dl>${items.map(([d, a]) => `<div><dt>${esc(d)}</dt><dd>${usd(a)}</dd></div>`).join("")}${paid > 0 ? `<div><dt>Already paid</dt><dd>-${usd(paid)}</dd></div>` : ""}<div class="bal"><dt>Balance due</dt><dd>${usd(bal)}</dd></div></dl>
  <p class="note"><small>Invoice date ${esc(day(date))}. ${due ? `Due ${esc(day(due))}` : "Due on receipt"}.</small></p>
  <h2>Your files</h2><p class="note">${files}</p>
  <h2>Terms and conditions</h2>
  <div class="terms" tabindex="0" role="region" aria-label="Terms and conditions"><p>${esc(TERMS.intro.replace(/\{us\}/g, us))}</p>${TERMS.list.map(([h, t], i) => `<h3>${i+1}. ${esc(h)}</h3><p>${esc(t.replace(/\{us\}/g, us))}</p>`).join("")}</div>
  <label class="agree"><input type="checkbox" id="ok"><span>I have read and agree to these terms.</span></label>
  <p id="say" role="status">Check the box to see the ways to pay.</p>
  <div id="pay" hidden></div>`;
  $("ok").checked = false;
  $("ok").addEventListener("change", async e => {
    const box = e.target, say = $("say");
    if(!box.checked){$("pay").hidden = true; say.className = ""; say.textContent = "Check the box to see the ways to pay."; return}
    box.disabled = true; say.className = ""; say.textContent = "Saving.";
    try {
      if(!preview){const f = new FormData(), n = SAVE.entries; f.append(n.invoice, num); f.append(n.client, who); f.append(n.balance, Number(bal).toFixed(2)); f.append(n.terms, TERMS.ver); f.append(n.brand, us); await fetch(SAVE.url, {method:"POST", mode:"no-cors", body:f})}
      say.textContent = "Thank you. Pick a way to pay."; $("pay").innerHTML = ways(v, vin); $("pay").hidden = false; $("pay").querySelector("h2").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"});
    } catch {box.checked = false; box.disabled = false; say.className = "bad"; say.textContent = "That didn’t save. Check your connection, then check the box again."}
  });
}
function ways([num, who,, bal], vin){
  const note = `Invoice ${num}, ${who}`, fee = Math.round((bal * FEE.pct + FEE.flat) * 100) / 100, all = Math.round((+bal + fee) * 100) / 100, q = encodeURIComponent, amt = n => Number(n).toFixed(2);
  const copy = (t, l) => `<button type="button" data-c="${esc(t)}">${l}</button>`, box = (n, body, btns) => `<section><h3>${n}</h3>${body}<div class="do">${btns}</div></section>`;
  const zelle = vin ? "office@vintajmedia.com" : "office@bassfacenation.com";
  const z = box("Zelle", `<p>Send <b>${usd(bal)}</b> to <b>${zelle}</b> from your bank’s app.</p><p><small>No fee. Put “Invoice ${esc(num)}” in the memo.</small></p>`, copy(zelle, "Copy email") + copy(amt(bal), "Copy amount"));
  const c = `<section><h3>Check</h3><p>Make it out to <b>BFN Group LLC</b> for <b>${usd(bal)}</b>, and write “Invoice ${esc(num)}” on it.</p></section>`;
  if(vin) return `<h2>Pay ${usd(bal)}</h2>${z}${c}`;
  return `<h2>Pay ${usd(bal)}</h2>${z}
  ${box("Venmo", `<p>${usd(bal)} plus a ${usd(fee)} service fee: <b>${usd(all)}</b></p><p><small>Goes to @Bassfacenation. The amount is filled in for you.</small></p>`, `<a href="https://venmo.com/Bassfacenation?txn=pay&amp;amount=${amt(all)}&amp;note=${q(note)}" target="_blank" rel="noopener">Pay ${usd(all)} with Venmo</a>`)}
  ${box("PayPal or card", `<p><b>${usd(bal)}</b></p><p><small>Goes to BFN Group LLC. The amount is filled in for you.</small></p>`, `<a href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&amp;business=${q("office@bassfacenation.com")}&amp;amount=${amt(bal)}&amp;currency_code=USD&amp;no_shipping=1&amp;item_name=${q(note)}" target="_blank" rel="noopener">Pay ${usd(bal)} with PayPal</a>`)}${c}`;
}
document.addEventListener("click", async e => {

  const b = e.target.closest("[data-c]"); if(!b) return; const was = b.dataset.was ||= b.textContent; let ok = true;
  try {await navigator.clipboard.writeText(b.dataset.c)} catch {const t = document.createElement("textarea"); t.value = b.dataset.c; document.body.append(t); t.select(); ok = document.execCommand("copy"); t.remove()}
  b.textContent = ok ? "Copied" : "Hold the text above to copy"; setTimeout(() => b.textContent = was, 1800);
});
const start = () => {const h = location.hash.slice(1), v = h && h !== "vintaj" ? read(h) : null;
  if(v) show(v); else if(preview) show(sample(h)); else $("main").innerHTML = `<p class="note">This invoice link is incomplete. Copy the whole link from our message, or email <a href="mailto:office@bassfacenation.com">office@bassfacenation.com</a>.</p>`};
addEventListener("hashchange", start); start();
}
