import { db } from "../firebase.js";
import {
  collection, getDocs, deleteDoc, doc, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

let allBeans = [];

async function loadBeans() {
  const q = query(collection(db, "beans"), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  allBeans = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

  const origins = [...new Set(allBeans.map(b => b.origin).filter(Boolean))];
  const filterOrigin = document.getElementById("filter-origin");
  origins.forEach(origin => {
    const opt = document.createElement("option");
    opt.value = origin;
    opt.textContent = origin;
    filterOrigin.appendChild(opt);
  });

  renderBeans(allBeans);
}

function renderBeans(beans) {
  const list = document.getElementById("bean-list");
  document.getElementById("loading-msg")?.remove();

  if (beans.length === 0) {
    list.innerHTML = "<p>No beans registered yet. Add a bean to get started.</p>";
    return;
  }

  const roastMap = {
    light: "Light", "medium-light": "Medium Light",
    medium: "Medium", "medium-dark": "Medium Dark", dark: "Dark"
  };

  list.innerHTML = beans.map(bean => {
    const remainPct = bean.weight > 0
      ? Math.round((bean.remainingWeight / bean.weight) * 100)
      : 0;

    return `
      <div class="bean-card">
        <div class="bean-card-header">
          <h3>${bean.name}</h3>
          <span class="badge ${bean.beanType === 'blend' ? 'badge-blend' : 'badge-single'}">
            ${bean.beanType === 'blend' ? 'Blend' : 'Single'}
          </span>
        </div>
        <p>${bean.vendor}</p>
        <p>${bean.origin}</p>
        ${bean.variety ? `<p>${bean.variety}</p>` : ""}
        ${bean.roastLevel ? `<p>${roastMap[bean.roastLevel] || bean.roastLevel}</p>` : ""}
        ${bean.tastingNotes ? `<p>${bean.tastingNotes}</p>` : ""}
        <p>${bean.purchaseDate}</p>
        <div class="remain-bar-wrap">
          <div class="remain-bar" style="width:${remainPct}%"></div>
        </div>
        <p class="remain-text">${bean.remainingWeight}g / ${bean.weight}g (${remainPct}%)</p>
        <div class="bean-actions">
          <button onclick="editBean('${bean.id}')">Edit</button>
          <button class="btn-delete" onclick="deleteBean('${bean.id}', '${bean.name}')">Delete</button>
        </div>
      </div>
    `;
  }).join("");
}

window.deleteBean = async (id, name) => {
  if (!confirm(`Delete "${name}"?`)) return;
  await deleteDoc(doc(db, "beans", id));
  allBeans = allBeans.filter(b => b.id !== id);
  renderBeans(allBeans);
};

window.editBean = (id) => {
  window.location.href = `add-bean.html?id=${id}`;
};

function applyFilter() {
  const search = document.getElementById("search").value.toLowerCase();
  const origin = document.getElementById("filter-origin").value;
  const type = document.getElementById("filter-type").value;

  const filtered = allBeans.filter(b => {
    const matchSearch = b.name.toLowerCase().includes(search) ||
                        b.origin.toLowerCase().includes(search);
    const matchOrigin = origin ? b.origin === origin : true;
    const matchType = type ? b.beanType === type : true;
    return matchSearch && matchOrigin && matchType;
  });

  renderBeans(filtered);
}

document.getElementById("search").addEventListener("input", applyFilter);
document.getElementById("filter-origin").addEventListener("change", applyFilter);
document.getElementById("filter-type").addEventListener("change", applyFilter);

loadBeans();
