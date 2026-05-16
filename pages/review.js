import { db } from "../firebase.js";
import {
  collection, getDocs, addDoc, deleteDoc,
  doc, query, orderBy
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

document.getElementById("review-date").valueAsDate = new Date();

async function loadBeans() {
  const snapshot = await getDocs(collection(db, "beans"));
  const select = document.getElementById("bean-select");
  snapshot.docs.forEach(d => {
    const b = d.data();
    const opt = document.createElement("option");
    opt.value = d.id;
    opt.textContent = `${b.name} (${b.origin})`;
    select.appendChild(opt);
  });
}

const stars = document.querySelectorAll(".star");
let selectedRating = 0;

stars.forEach(star => {
  star.addEventListener("mouseover", () => {
    highlightStars(Number(star.dataset.value));
  });
  star.addEventListener("mouseout", () => {
    highlightStars(selectedRating);
  });
  star.addEventListener("click", () => {
    selectedRating = Number(star.dataset.value);
    document.getElementById("rating").value = selectedRating;
    highlightStars(selectedRating);
  });
});

function highlightStars(val) {
  stars.forEach(s => {
    s.style.color = Number(s.dataset.value) <= val ? "#f5a623" : "#ccc";
  });
}

["acidity", "body", "sweetness"].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener("input", () => {
    document.getElementById(`${id}-val`).textContent = el.value;
  });
});

document.getElementById("save-btn").addEventListener("click", async () => {
  const beanId = document.getElementById("bean-select").value;
  const rating = Number(document.getElementById("rating").value);
  const date = document.getElementById("review-date").value;

  if (!beanId || !rating || !date) {
    alert("Bean, rating, and date are required.");
    return;
  }

  const beanOption = document.querySelector(`#bean-select option[value="${beanId}"]`);

  try {
    await addDoc(collection(db, "reviews"), {
      beanId,
      beanName: beanOption.textContent,
      rating,
      brewMethod: document.getElementById("brew-method").value,
      acidity: Number(document.getElementById("acidity").value),
      body: Number(document.getElementById("body").value),
      sweetness: Number(document.getElementById("sweetness").value),
      reviewText: document.getElementById("review-text").value.trim(),
      date,
      createdAt: new Date().toISOString()
    });

    alert("Review saved!");
    window.location.reload();
  } catch (e) {
    alert("Error: " + e.message);
  }
});

async function loadReviews() {
  const q = query(collection(db, "reviews"), orderBy("date", "desc"));
  const snapshot = await getDocs(q);
  const list = document.getElementById("review-list");

  if (snapshot.empty) {
    list.innerHTML = "<p>No reviews yet.</p>";
    return;
  }

  list.innerHTML = snapshot.docs.map(d => {
    const r = d.data();
    const starStr = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
    return `
      <div class="review-card">
        <div class="review-header">
          <h4>${r.beanName}</h4>
          <span class="stars">${starStr}</span>
          <span class="review-date">${r.date}</span>
        </div>
        ${r.brewMethod ? `<p>${r.brewMethod}</p>` : ""}
        <div class="taste-bars">
          <span>Acidity ${"●".repeat(r.acidity)}${"○".repeat(5 - r.acidity)}</span>
          <span>Body ${"●".repeat(r.body)}${"○".repeat(5 - r.body)}</span>
          <span>Sweetness ${"●".repeat(r.sweetness)}${"○".repeat(5 - r.sweetness)}</span>
        </div>
        ${r.reviewText ? `<p class="review-text">"${r.reviewText}"</p>` : ""}
        <button class="btn-delete" data-id="${d.id}">Delete</button>
      </div>
    `;
  }).join("");

  list.querySelectorAll(".btn-delete").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this review?")) return;
      await deleteDoc(doc(db, "reviews", btn.dataset.id));
      loadReviews();
    });
  });
}

loadBeans();
loadReviews();
