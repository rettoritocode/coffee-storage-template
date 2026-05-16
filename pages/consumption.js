import { db } from "../firebase.js";
import {
  collection, getDocs, addDoc, deleteDoc, doc,
  updateDoc, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

let beans = [];

document.getElementById("consumption-date").valueAsDate = new Date();

async function loadBeans() {
  const snapshot = await getDocs(collection(db, "beans"));
  beans = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

  const select = document.getElementById("bean-select");
  beans.forEach(b => {
    const opt = document.createElement("option");
    opt.value = b.id;
    opt.textContent = `${b.name} (${b.origin})`;
    select.appendChild(opt);
  });
}

document.getElementById("bean-select").addEventListener("change", (e) => {
  const bean = beans.find(b => b.id === e.target.value);
  if (bean) {
    document.getElementById("remain-info").textContent =
      `${bean.remainingWeight}g / ${bean.weight}g`;
  } else {
    document.getElementById("remain-info").textContent = "—";
  }
});

document.getElementById("save-btn").addEventListener("click", async () => {
  const beanId = document.getElementById("bean-select").value;
  const amount = Number(document.getElementById("amount").value);
  const date = document.getElementById("consumption-date").value;

  if (!beanId || !amount || !date) {
    alert("Please fill in all required fields.");
    return;
  }

  const bean = beans.find(b => b.id === beanId);
  if (amount > bean.remainingWeight) {
    alert(`Amount exceeds remaining stock (${bean.remainingWeight}g).`);
    return;
  }

  try {
    await addDoc(collection(db, "consumptions"), {
      beanId,
      beanName: bean.name,
      origin: bean.origin,
      amount,
      date,
      memo: document.getElementById("consumption-memo").value.trim(),
      createdAt: new Date().toISOString()
    });

    const newRemaining = bean.remainingWeight - amount;
    await updateDoc(doc(db, "beans", beanId), {
      remainingWeight: newRemaining
    });

    alert("Consumption saved!");
    window.location.reload();
  } catch (e) {
    alert("Error: " + e.message);
  }
});

async function loadConsumptions() {
  const q = query(collection(db, "consumptions"), orderBy("date", "desc"));
  const snapshot = await getDocs(q);
  const list = document.getElementById("consumption-list");

  if (snapshot.empty) {
    list.innerHTML = "<p>No records yet.</p>";
    return;
  }

  list.innerHTML = `
    <table class="data-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Bean</th>
          <th>Origin</th>
          <th>Amount</th>
          <th>Notes</th>
          <th>Delete</th>
        </tr>
      </thead>
      <tbody>
        ${snapshot.docs.map(d => {
          const c = d.data();
          return `
            <tr>
              <td>${c.date}</td>
              <td>${c.beanName}</td>
              <td>${c.origin}</td>
              <td>${c.amount}g</td>
              <td>${c.memo || "—"}</td>
              <td><button class="btn-delete" onclick="deleteConsumption('${d.id}', '${c.beanId}', ${c.amount})">Delete</button></td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

window.deleteConsumption = async (consumptionId, beanId, amount) => {
  if (!confirm("Delete this record? Stock will be restored.")) return;

  await deleteDoc(doc(db, "consumptions", consumptionId));

  const bean = beans.find(b => b.id === beanId);
  if (bean) {
    await updateDoc(doc(db, "beans", beanId), {
      remainingWeight: bean.remainingWeight + amount
    });
  }

  window.location.reload();
};

await loadBeans();
await loadConsumptions();
