const defaults = {
  budget: 1200,
  people: [
    { id: "p1", name: "Emma Thompson", relation: "Partner", budget: 350, color: "#d9c7a7" },
    { id: "p2", name: "Oliver Thompson", relation: "Son", budget: 220, color: "#b9ccbc" },
    { id: "p3", name: "Sophie Miller", relation: "Sister", budget: 180, color: "#dcb7ad" },
    { id: "p4", name: "James Miller", relation: "Brother", budget: 160, color: "#b6c6cf" }
  ],
  gifts: [
    { id: "g1", personId: "p1", name: "Linen weekend bag", price: 129, purchased: true },
    { id: "g2", personId: "p2", name: "Building set", price: 48, purchased: true },
    { id: "g3", personId: "p3", name: "Ceramic vase", price: 72, purchased: false },
    { id: "g4", personId: "p4", name: "Leather notebook", price: 38, purchased: false }
  ],
  wishes: [
    { id: "w1", personId: "p1", title: "Cooking class", note: "Italian or pasta making" },
    { id: "w2", personId: "p2", title: "A telescope", note: "For beginner stargazing" },
    { id: "w3", personId: "p3", title: "Art prints", note: "Anything botanical" }
  ]
};

let state = load();
function load() {
  try { return JSON.parse(localStorage.getItem("giftlyState")) || structuredClone(defaults); }
  catch { return structuredClone(defaults); }
}
function save() { localStorage.setItem("giftlyState", JSON.stringify(state)); render(); }
const money = value => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);
const personById = id => state.people.find(p => p.id === id);
const initials = name => name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

function render() {
  const spent = state.gifts.filter(g => g.purchased).reduce((sum,g) => sum + Number(g.price), 0);
  const remaining = Math.max(0, state.budget - spent);
  document.getElementById("totalBudget").textContent = money(state.budget);
  document.getElementById("budgetStatus").textContent = `Across ${state.people.length} people`;
  document.getElementById("peopleCount").textContent = state.people.length;
  document.getElementById("giftsCount").textContent = state.gifts.length;
  document.getElementById("giftsDone").textContent = `${state.gifts.filter(g => g.purchased).length} purchased`;
  document.getElementById("wishCount").textContent = state.wishes.length;
  document.getElementById("spentAmount").textContent = money(spent);
  document.getElementById("spentLegend").textContent = money(spent);
  document.getElementById("remainingLegend").textContent = money(remaining);
  document.getElementById("budgetLegend").textContent = money(state.budget);
  const pct = state.budget ? Math.min(100, spent / state.budget * 100) : 0;
  document.getElementById("budgetRing").style.setProperty("--pct", `${pct}%`);
  renderPeopleProgress();
  renderRecent();
  renderPeople();
  renderGifts();
  renderWishes();
}

function renderPeopleProgress() {
  document.getElementById("peopleProgress").innerHTML = state.people.slice(0,4).map(p => {
    const gifts = state.gifts.filter(g => g.personId === p.id);
    const pct = gifts.length ? gifts.filter(g=>g.purchased).length / gifts.length * 100 : 0;
    return `<div class="person-progress-row"><div class="mini-avatar" style="background:${p.color}">${initials(p.name)}</div><div><strong>${p.name}</strong><div class="progress-track"><i style="width:${pct}%"></i></div></div><small>${gifts.filter(g=>g.purchased).length}/${gifts.length}</small></div>`;
  }).join("") || '<div class="empty">No people yet</div>';
}
function renderRecent() {
  document.getElementById("recentGifts").innerHTML = state.gifts.slice(-4).reverse().map(g => {
    const p = personById(g.personId);
    return `<div class="gift-row"><strong>${g.name}</strong><span>${p ? p.name : "Unknown"}</span><span>${money(g.price)}</span><span class="status ${g.purchased ? "purchased" : ""}">${g.purchased ? "Purchased" : "Planned"}</span></div>`;
  }).join("") || '<div class="empty">No gifts planned yet</div>';
}
function renderPeople() {
  document.getElementById("peopleGrid").innerHTML = state.people.map(p => {
    const gifts = state.gifts.filter(g => g.personId === p.id);
    const spent = gifts.filter(g=>g.purchased).reduce((s,g)=>s+Number(g.price),0);
    return `<article class="card"><div class="card-head"><div class="card-avatar" style="background:${p.color}">${initials(p.name)}</div><div><h3>${p.name}</h3><div class="card-meta">${p.relation}</div></div><div class="card-actions"><button class="icon-button" onclick="removePerson('${p.id}')">×</button></div></div><div class="card-stats"><div><span>BUDGET</span><strong>${money(p.budget)}</strong></div><div><span>PURCHASED</span><strong>${money(spent)}</strong></div></div></article>`;
  }).join("") || '<div class="empty">Add someone to start planning.</div>';
}
function renderGifts() {
  document.getElementById("giftsGrid").innerHTML = state.gifts.map(g => {
    const p = personById(g.personId);
    return `<article class="card gift-card"><div class="card-meta">${p ? p.name : "Unknown person"}</div><h3>${g.name}</h3><div class="price">${money(g.price)}</div><span class="status ${g.purchased ? "purchased" : ""}" style="cursor:pointer" onclick="toggleGift('${g.id}')">${g.purchased ? "Purchased" : "Mark purchased"}</span><div class="card-actions" style="float:right"><button class="icon-button" onclick="removeGift('${g.id}')">×</button></div></article>`;
  }).join("") || '<div class="empty">No gifts planned yet.</div>';
}
function renderWishes() {
  document.getElementById("wishGrid").innerHTML = state.wishes.map(w => {
    const p = personById(w.personId);
    return `<article class="card wish-card"><div class="card-meta">${p ? p.name : "Unknown person"}</div><h3>${w.title}</h3><p>${w.note || "No notes"}</p><button class="icon-button" style="margin-top:14px" onclick="removeWish('${w.id}')">×</button></article>`;
  }).join("") || '<div class="empty">No wish list items yet.</div>';
}

function showModal(title, fields, submitLabel, onSubmit) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalForm").innerHTML = `<div class="form-grid">${fields}</div><div class="form-actions"><button type="button" class="secondary" id="cancelModal">Cancel</button><button type="submit" class="primary">${submitLabel}</button></div>`;
  document.getElementById("modalBackdrop").hidden = false;
  document.getElementById("cancelModal").onclick = closeModal;
  document.getElementById("modalForm").onsubmit = e => { e.preventDefault(); onSubmit(new FormData(e.target)); };
  setTimeout(() => document.querySelector("#modalForm input")?.focus(), 0);
}
function closeModal() { document.getElementById("modalBackdrop").hidden = true; }
function personOptions() { return state.people.map(p => `<option value="${p.id}">${p.name}</option>`).join(""); }
function addPerson() {
  showModal("Add person", `<label>Name<input name="name" required></label><label>Relationship<input name="relation" placeholder="Friend, sibling..." ></label><label>Budget (USD)<input name="budget" type="number" min="0" value="100"></label>`, "Add person", data => {
    state.people.push({ id:`p${Date.now()}`, name:data.get("name"), relation:data.get("relation") || "Friend", budget:Number(data.get("budget")), color:"#d9c7a7" });
    save(); closeModal(); toast("Person added");
  });
}
function addGift() {
  if (!state.people.length) return toast("Add a person first");
  showModal("Add gift", `<label>Gift name<input name="name" required></label><label>For<select name="personId">${personOptions()}</select></label><label>Price (USD)<input name="price" type="number" min="0" required></label><label><input name="purchased" type="checkbox"> Already purchased</label>`, "Add gift", data => {
    state.gifts.push({ id:`g${Date.now()}`, name:data.get("name"), personId:data.get("personId"), price:Number(data.get("price")), purchased:data.get("purchased")==="on" });
    save(); closeModal(); toast("Gift added");
  });
}
function addWish() {
  if (!state.people.length) return toast("Add a person first");
  showModal("Add wish", `<label>Wish title<input name="title" required></label><label>For<select name="personId">${personOptions()}</select></label><label>Notes<textarea name="note" rows="3"></textarea></label>`, "Add wish", data => {
    state.wishes.push({ id:`w${Date.now()}`, title:data.get("title"), personId:data.get("personId"), note:data.get("note") });
    save(); closeModal(); toast("Wish added");
  });
}
function editBudget() {
  showModal("Holiday budget", `<label>Total budget (USD)<input name="budget" type="number" min="0" value="${state.budget}" required></label>`, "Save budget", data => { state.budget=Number(data.get("budget")); save(); closeModal(); toast("Budget updated"); });
}
function toast(message) { const el=document.getElementById("toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2200); }
function toggleGift(id) { const g=state.gifts.find(x=>x.id===id); g.purchased=!g.purchased; save(); }
function removePerson(id) { if(confirm("Remove this person and their gifts and wishes?")) { state.people=state.people.filter(p=>p.id!==id); state.gifts=state.gifts.filter(g=>g.personId!==id); state.wishes=state.wishes.filter(w=>w.personId!==id); save(); } }
function removeGift(id) { state.gifts=state.gifts.filter(g=>g.id!==id); save(); }
function removeWish(id) { state.wishes=state.wishes.filter(w=>w.id!==id); save(); }

function switchView(view) {
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  document.getElementById(`${view}View`).classList.add("active");
  document.querySelectorAll(".nav-item[data-view]").forEach(n=>n.classList.toggle("active", n.dataset.view===view));
  document.querySelector(".sidebar").classList.remove("open");
  const titles={dashboard:"Good morning, Kristiana",people:"People",gifts:"Gifts",wishlist:"Wish lists"};
  document.getElementById("pageTitle").textContent=titles[view];
}
document.querySelectorAll(".nav-item[data-view]").forEach(b=>b.onclick=()=>switchView(b.dataset.view));
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>switchView(b.dataset.go));
["addPersonButton","addPersonButton2"].forEach(id=>document.getElementById(id).onclick=addPerson);
document.getElementById("addGiftButton").onclick=addGift;
document.getElementById("addWishButton").onclick=addWish;
document.getElementById("editBudgetButton").onclick=editBudget;
document.getElementById("modalClose").onclick=closeModal;
document.getElementById("modalBackdrop").onclick=e=>{ if(e.target.id==="modalBackdrop") closeModal(); };
document.getElementById("mobileMenu").onclick=()=>document.querySelector(".sidebar").classList.toggle("open");
document.getElementById("settingsButton").onclick=editBudget;
render();
