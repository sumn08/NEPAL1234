const API = "/api/incidents";
const $ = (id) => document.getElementById(id);
const locations = ["Kathmandu", "Biratnagar, Morang", "Pokhara, Kaski", "Bharatpur, Chitwan", "Dhangadhi, Kailali", "Janakpur, Dhanusha", "Lalitpur", "Bhaktapur"];
const departments = {
  police: { label: "Police", categories: ["Police assistance", "Other emergency"] },
  fire: { label: "Fire & Rescue", categories: ["Fire emergency"] },
  medical: { label: "Medical & Ambulance", categories: ["Medical emergency"] },
  traffic: { label: "Traffic Police", categories: ["Road accident", "Traffic obstruction"] }
};
const statusSteps = {
  "Awaiting dispatch": ["Acknowledge / assign", "Team assigned"],
  "Team assigned": ["Mark en route", "En route"],
  "En route": ["Mark resolved", "Resolved"]
};
function departmentFor(category) {
  return Object.keys(departments).find(key => departments[key].categories.includes(category)) || "police";
}
async function api(path = API, options = {}) {
  const response = await fetch(path, { headers: { "Content-Type": "application/json" }, ...options });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Request failed");
  return result;
}
function safeText(tag, value, className = "") {
  const node = document.createElement(tag); node.textContent = value ?? ""; if (className) node.className = className; return node;
}
function makeIncidentCard(item, includeActions = false) {
  const dept = departmentFor(item.category);
  const card = document.createElement("article"); card.className = "incident"; card.dataset.department = dept;
  const head = document.createElement("div"); head.className = "incident-head";
  head.append(safeText("strong", `NP-${String(item.id).padStart(3, "0")} · ${item.location}`), safeText("span", item.status, "status")); card.append(head);
  card.append(safeText("p", `${item.category} · ${departments[dept].label} · ${item.caller_ref} · ${item.description}`));
  if (includeActions && statusSteps[item.status]) {
    const actions = document.createElement("div"); actions.className = "actions";
    const [label, nextStatus] = statusSteps[item.status]; const button = safeText("button", label, "primary"); button.type = "button";
    button.addEventListener("click", async () => { button.disabled = true; try { await api(`${API}/${item.id}`, { method: "PATCH", body: JSON.stringify({ status: nextStatus }) }); await refresh(); } catch (error) { alert(error.message); button.disabled = false; } });
    actions.append(button); card.append(actions);
  }
  return card;
}
function fillLocationFilters() {
  document.querySelectorAll(".location-filter").forEach(select => {
    const current = select.value || "all"; select.replaceChildren();
    const all = document.createElement("option"); all.value = "all"; all.textContent = "All locations"; select.append(all);
    locations.forEach(location => { const option = document.createElement("option"); option.value = location; option.textContent = location; select.append(option); });
    select.value = current;
    select.onchange = () => refresh().catch(console.error);
  });
}
async function refresh() {
  const incidents = await api();
  const count = status => incidents.filter(x => x.status === status).length;
  $("totalCount").textContent = incidents.length; $("pendingCount").textContent = count("Awaiting dispatch");
  $("assignedCount").textContent = count("Team assigned") + count("En route"); $("resolvedCount").textContent = count("Resolved");
  $("recentList").replaceChildren();
  if (!incidents.length) $("recentList").append(safeText("p", "No demonstration incidents have been registered yet.", "muted"));
  incidents.slice(0, 6).forEach(x => $("recentList").append(makeIncidentCard(x)));
  Object.keys(departments).forEach(key => {
    const items = incidents.filter(x => departmentFor(x.category) === key);
    $(`${key}Count`).textContent = `${items.length} incidents`;
    const section = $(key); const filter = section.querySelector(".location-filter"); const chosen = filter.value;
    const filtered = items.filter(x => chosen === "all" || x.location === chosen);
    section.querySelector(".portal-list").replaceChildren();
    $(`${key}PortalCount`).textContent = `${filtered.length} record${filtered.length === 1 ? "" : "s"}`;
    if (!filtered.length) section.querySelector(".portal-list").append(safeText("p", "No matching demonstration incidents for this department and location.", "muted"));
    filtered.forEach(x => section.querySelector(".portal-list").append(makeIncidentCard(x, true)));
  });
  $("registryBody").replaceChildren();
  incidents.forEach(x => { const row = document.createElement("tr"); const dept = departments[departmentFor(x.category)].label; [ `NP-${String(x.id).padStart(3, "0")}`, x.caller_ref, x.location, x.category, dept, x.status ].forEach(value => row.append(safeText("td", value))); $("registryBody").append(row); });
}
document.querySelectorAll(".nav").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".nav").forEach(x => x.classList.remove("active")); document.querySelectorAll(".view").forEach(x => x.classList.remove("active-view"));
  button.classList.add("active"); $(button.dataset.view).classList.add("active-view"); refresh().catch(error => console.error(error));
}));
document.querySelectorAll("[data-open]").forEach(button => button.addEventListener("click", () => document.querySelector(`.nav[data-view="${button.dataset.open}"]`).click()));
$("incidentForm").addEventListener("submit", async event => {
  event.preventDefault(); const form = new FormData(event.currentTarget); const payload = Object.fromEntries(form.entries()); $("formMessage").textContent = "Registering demonstration incident...";
  try { await api(API, { method: "POST", body: JSON.stringify(payload) }); $("formMessage").textContent = `Demo incident registered and categorised for ${departments[departmentFor(payload.category)].label}.`; event.currentTarget.reset(); await refresh(); }
  catch (error) { $("formMessage").textContent = error.message; }
});
fillLocationFilters(); refresh().catch(error => { console.error(error); $("formMessage").textContent = "Cannot reach the backend. Start the Flask server and reload."; });
