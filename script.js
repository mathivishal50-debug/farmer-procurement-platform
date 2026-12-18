const STATUSES = ["Scheduled", "Confirmed", "Collected", "Delivered", "Paid", "Cancelled"];
const FLOW = ["Scheduled", "Confirmed", "Collected", "Delivered", "Paid"];
const KEY = "farmerProcurements.v1";
const $ = (id) => document.getElementById(id);

const today = (offset = 0) => {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

const sample = () => [
  { id: 1, farmer: "Ramesh Kumar", village: "Thanjavur", phone: "", crop: "Paddy", qty: 120, rate: 2300, date: today(2), status: "Scheduled", notes: "" },
  { id: 2, farmer: "Lakshmi Devi", village: "Madurai", phone: "", crop: "Onion", qty: 45, rate: 1800, date: today(-1), status: "Collected", notes: "Grade A" },
  { id: 3, farmer: "Murugan S", village: "Erode", phone: "", crop: "Maize", qty: 80, rate: 2100, date: today(5), status: "Confirmed", notes: "" },
  { id: 4, farmer: "Anitha R", village: "Salem", phone: "", crop: "Groundnut", qty: 30, rate: 6200, date: today(-6), status: "Paid", notes: "" },
];

let data = load();
let filter = "All";

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) return s; } catch (e) {}
  return sample();
}
const save = () => localStorage.setItem(KEY, JSON.stringify(data));
const money = (n) => Number(n).toLocaleString("en-IN");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const color = (s) => `var(--st-${s.toLowerCase()})`;
const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function renderStats() {
  const active = data.filter((r) => r.status !== "Cancelled");
  const week = active.filter((r) => r.date >= today() && r.date <= today(7) && ["Scheduled", "Confirmed"].includes(r.status)).length;
  const pending = active.filter((r) => ["Scheduled", "Confirmed", "Collected"].includes(r.status)).length;
  const due = active.filter((r) => r.status === "Delivered").reduce((t, r) => t + r.qty * r.rate, 0);
  const value = active.reduce((t, r) => t + r.qty * r.rate, 0);
  const items = [["Total lots", active.length], ["Pickups in next 7 days", week], ["Not yet delivered", pending], ["Payment due to farmers", "₹" + money(due)], ["Total procurement value", "₹" + money(value)]];
  $("stats").innerHTML = items.map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
}

function renderChips() {
  $("chips").innerHTML = ["All", ...STATUSES].map((s) => {
    const n = s === "All" ? data.length : data.filter((r) => r.status === s).length;
    return `<button class="chip" data-f="${s}" aria-pressed="${filter === s}">${s} (${n})</button>`;
  }).join("");
}

function renderRows() {
  const q = $("search").value.trim().toLowerCase();
  const list = data
    .filter((r) => filter === "All" || r.status === filter)
    .filter((r) => !q || [r.farmer, r.crop, r.village].some((v) => v.toLowerCase().includes(q)))
    .sort((a, b) => a.date.localeCompare(b.date));
  $("empty").hidden = list.length > 0;
  $("rows").innerHTML = list.map((r) => {
    const i = FLOW.indexOf(r.status);
    const next = i >= 0 && i < FLOW.length - 1 ? FLOW[i + 1] : null;
    return `<tr>
      <td>${esc(r.farmer)}<small>${esc(r.village)}${r.phone ? " · " + esc(r.phone) : ""}</small></td>
      <td>${esc(r.crop)}${r.notes ? `<small>${esc(r.notes)}</small>` : ""}</td>
      <td class="num">${r.qty} qtl</td>
      <td class="num">${money(r.rate)}</td>
      <td class="num">${money(r.qty * r.rate)}</td>
      <td>${fmtDate(r.date)}</td>
      <td><span class="badge" style="background:${color(r.status)}">${r.status}</span></td>
      <td><div class="rowbtns">
        ${next ? `<button class="next" data-a="next" data-id="${r.id}">Mark ${next}</button>` : ""}
        <button class="plain" data-a="edit" data-id="${r.id}">Edit</button>
        <button class="plain" data-a="del" data-id="${r.id}">Delete</button>
      </div></td></tr>`;
  }).join("");
}

const render = () => { renderStats(); renderChips(); renderRows(); };

$("fStatus").innerHTML = STATUSES.map((s) => `<option>${s}</option>`).join("");

function openForm(r) {
  $("dlgTitle").textContent = r ? "Edit procurement" : "Add procurement";
  $("fId").value = r ? r.id : "";
  $("fFarmer").value = r ? r.farmer : "";
  $("fVillage").value = r ? r.village : "";
  $("fPhone").value = r ? r.phone : "";
  $("fCrop").value = r ? r.crop : "";
  $("fQty").value = r ? r.qty : "";
  $("fRate").value = r ? r.rate : "";
  $("fDate").value = r ? r.date : today(1);
  $("fStatus").value = r ? r.status : "Scheduled";
  $("fNotes").value = r ? r.notes : "";
  $("dlg").showModal();
}

$("addBtn").onclick = () => openForm(null);
$("cancelBtn").onclick = () => $("dlg").close();

$("form").addEventListener("submit", () => {
  const rec = {
    id: Number($("fId").value) || Date.now(),
    farmer: $("fFarmer").value.trim(), village: $("fVillage").value.trim(), phone: $("fPhone").value.trim(),
    crop: $("fCrop").value.trim(), qty: Number($("fQty").value), rate: Number($("fRate").value),
    date: $("fDate").value, status: $("fStatus").value, notes: $("fNotes").value.trim(),
  };
  const i = data.findIndex((r) => r.id === rec.id);
  if (i >= 0) data[i] = rec; else data.push(rec);
  save(); render();
});

$("rows").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const id = Number(b.dataset.id); const r = data.find((x) => x.id === id);
  if (b.dataset.a === "edit") openForm(r);
  if (b.dataset.a === "next") { r.status = FLOW[FLOW.indexOf(r.status) + 1]; save(); render(); }
  if (b.dataset.a === "del" && confirm(`Delete the procurement from ${r.farmer}?`)) { data = data.filter((x) => x.id !== id); save(); render(); }
});

$("chips").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  filter = b.dataset.f; render();
});
$("search").addEventListener("input", renderRows);

$("exportBtn").onclick = () => {
  const head = ["Farmer", "Village", "Phone", "Crop", "Quantity (qtl)", "Rate", "Value", "Pickup date", "Status", "Notes"];
  const rows = data.map((r) => [r.farmer, r.village, r.phone, r.crop, r.qty, r.rate, r.qty * r.rate, r.date, r.status, r.notes]);
  const csv = [head, ...rows].map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "procurements.csv"; a.click();
};

render();
