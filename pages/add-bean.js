import { db } from "../firebase.js";
import {
  collection, addDoc, doc, getDoc, updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const editId = new URLSearchParams(window.location.search).get("id");
const saveBtn = document.getElementById("save-btn");

const beanType = document.getElementById("bean-type");
const originGroup = document.getElementById("origin-group");
const originInput = document.getElementById("origin");

beanType.addEventListener("change", () => {
  if (beanType.value === "blend") {
    originInput.value = "Blend";
    originGroup.style.opacity = "0.5";
    originInput.disabled = true;
  } else {
    originInput.value = "";
    originGroup.style.opacity = "1";
    originInput.disabled = false;
  }
});

if (editId) {
  document.querySelector("main h2").textContent = "Edit Bean";
  saveBtn.textContent = "Update";

  const snap = await getDoc(doc(db, "beans", editId));
  if (snap.exists()) {
    const b = snap.data();
    document.getElementById("name").value = b.name || "";
    document.getElementById("vendor").value = b.vendor || "";
    document.getElementById("bean-type").value = b.beanType || "single";
    document.getElementById("origin").value = b.origin || "";
    document.getElementById("variety").value = b.variety || "";
    document.getElementById("farm").value = b.farm || "";
    document.getElementById("altitude").value = b.altitude || "";
    document.getElementById("process").value = b.process || "";
    document.getElementById("roast-level").value = b.roastLevel || "";
    document.getElementById("tasting-notes").value = b.tastingNotes || "";
    document.getElementById("weight").value = b.weight || "";
    document.getElementById("price").value = b.price || "";
    document.getElementById("purchase-date").value = b.purchaseDate || "";
    document.getElementById("memo").value = b.memo || "";

    if (b.beanType === "blend") {
      originGroup.style.opacity = "0.5";
      originInput.disabled = true;
    }
  }
}

saveBtn.addEventListener("click", async () => {
  const name = document.getElementById("name").value.trim();
  const vendor = document.getElementById("vendor").value.trim();
  const weight = Number(document.getElementById("weight").value);
  const price = Number(document.getElementById("price").value);
  const purchaseDate = document.getElementById("purchase-date").value;

  if (!name || !vendor || !weight || !price || !purchaseDate) {
    alert("Please fill in all required fields.");
    return;
  }

  const beanData = {
    name,
    vendor,
    beanType: document.getElementById("bean-type").value,
    origin: document.getElementById("origin").value.trim() || "N/A",
    variety: document.getElementById("variety").value.trim(),
    farm: document.getElementById("farm").value.trim(),
    altitude: Number(document.getElementById("altitude").value) || null,
    process: document.getElementById("process").value.trim(),
    roastLevel: document.getElementById("roast-level").value,
    tastingNotes: document.getElementById("tasting-notes").value.trim(),
    weight,
    price,
    purchaseDate,
    memo: document.getElementById("memo").value.trim(),
  };

  try {
    saveBtn.disabled = true;
    saveBtn.textContent = editId ? "Updating..." : "Saving...";

    if (editId) {
      await updateDoc(doc(db, "beans", editId), beanData);
      alert("Bean updated!");
    } else {
      beanData.remainingWeight = weight;
      beanData.createdAt = new Date().toISOString();
      await addDoc(collection(db, "beans"), beanData);
      alert("Bean saved!");
    }

    window.location.href = "beans.html";
  } catch (e) {
    alert("Error: " + e.message);
    saveBtn.disabled = false;
    saveBtn.textContent = editId ? "Update" : "Save";
  }
});
