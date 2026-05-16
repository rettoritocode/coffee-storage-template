import { db } from "./firebase.js";
import {
  collection, getDocs, query, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

async function loadDashboard() {
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const [beansSnap, consumptionsSnap] = await Promise.all([
    getDocs(collection(db, "beans")),
    getDocs(collection(db, "consumptions"))
  ]);

  document.getElementById("bean-count").textContent = beansSnap.size;

  let monthlyG = 0;
  let monthlyCost = 0;

  consumptionsSnap.forEach(d => {
    const c = d.data();
    if (c.date?.startsWith(ym)) monthlyG += c.amount || 0;
  });

  beansSnap.forEach(d => {
    const b = d.data();
    if (b.purchaseDate?.startsWith(ym)) monthlyCost += b.price || 0;
  });

  document.getElementById("monthly-consumption").textContent = monthlyG.toLocaleString();
  document.getElementById("monthly-cost").textContent = monthlyCost.toLocaleString();
}

loadDashboard();
