import { db } from "../firebase.js";
import {
  collection, getDocs, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

async function loadAnalytics() {
  const [beansSnap, consumptionsSnap, reviewsSnap] = await Promise.all([
    getDocs(collection(db, "beans")),
    getDocs(query(collection(db, "consumptions"), orderBy("date", "asc"))),
    getDocs(collection(db, "reviews"))
  ]);

  const beans = beansSnap.docs.map(d => ({ id: d.id, ...d.data() }));
  const consumptions = consumptionsSnap.docs.map(d => d.data());
  const reviews = reviewsSnap.docs.map(d => d.data());

  const totalCost = beans.reduce((sum, b) => sum + (b.price || 0), 0);
  document.getElementById("total-beans").textContent = beans.length;
  document.getElementById("total-cost").textContent =
    `${totalCost.toLocaleString()} KRW`;

  const monthlyMap = {};
  consumptions.forEach(c => {
    const ym = c.date.slice(0, 7);
    monthlyMap[ym] = (monthlyMap[ym] || 0) + c.amount;
  });
  const months = Object.keys(monthlyMap);
  const avgConsumption = months.length
    ? Math.round(Object.values(monthlyMap).reduce((a, b) => a + b, 0) / months.length)
    : 0;
  document.getElementById("avg-consumption").textContent = `${avgConsumption}g`;

  const originCount = {};
  beans.forEach(b => {
    originCount[b.origin] = (originCount[b.origin] || 0) + 1;
  });
  const topOrigin = Object.entries(originCount).sort((a, b) => b[1] - a[1])[0];
  document.getElementById("top-origin").textContent = topOrigin ? topOrigin[0] : "—";

  const sortedMonths = months.sort();
  new Chart(document.getElementById("chart-monthly-consumption"), {
    type: "bar",
    data: {
      labels: sortedMonths,
      datasets: [{
        label: "Usage (g)",
        data: sortedMonths.map(m => monthlyMap[m]),
        backgroundColor: "#a0522d88",
        borderColor: "#a0522d",
        borderWidth: 1
      }]
    },
    options: { responsive: true, plugins: { legend: { display: false } } }
  });

  const costMap = {};
  beans.forEach(b => {
    if (!b.purchaseDate) return;
    const ym = b.purchaseDate.slice(0, 7);
    costMap[ym] = (costMap[ym] || 0) + (b.price || 0);
  });
  const costMonths = Object.keys(costMap).sort();
  new Chart(document.getElementById("chart-monthly-cost"), {
    type: "line",
    data: {
      labels: costMonths,
      datasets: [{
        label: "Spend (KRW)",
        data: costMonths.map(m => costMap[m]),
        backgroundColor: "#6b8e2388",
        borderColor: "#6b8e23",
        borderWidth: 2,
        fill: true,
        tension: 0.3
      }]
    },
    options: { responsive: true, plugins: { legend: { display: false } } }
  });

  const originLabels = Object.keys(originCount);
  const originValues = originLabels.map(k => originCount[k]);
  new Chart(document.getElementById("chart-origin"), {
    type: "doughnut",
    data: {
      labels: originLabels,
      datasets: [{
        data: originValues,
        backgroundColor: [
          "#e8a87c", "#d4a574", "#c8956c",
          "#b8845a", "#a87248", "#986036"
        ]
      }]
    },
    options: { responsive: true }
  });

  const ratingByOrigin = {};
  reviews.forEach(r => {
    const bean = beans.find(b => b.id === r.beanId);
    if (!bean) return;
    const origin = bean.origin;
    if (!ratingByOrigin[origin]) ratingByOrigin[origin] = [];
    ratingByOrigin[origin].push(r.rating);
  });
  const ratingLabels = Object.keys(ratingByOrigin);
  const ratingValues = ratingLabels.map(k => {
    const arr = ratingByOrigin[k];
    return Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10;
  });
  new Chart(document.getElementById("chart-rating"), {
    type: "bar",
    data: {
      labels: ratingLabels,
      datasets: [{
        label: "Avg. Rating",
        data: ratingValues,
        backgroundColor: "#f5a62388",
        borderColor: "#f5a623",
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { min: 0, max: 5 } }
    }
  });
}

loadAnalytics();
