const $ = (s) => document.querySelector(s);

function toast(t) {
  const x = $("#toast");
  if (!x) return;
  x.textContent = t;
  x.classList.add("show");
  setTimeout(() => x.classList.remove("show"), 2600);
}

function applyWorkerFilters() {
  const listArea = $("#workers");
  const countEl = $("#workerCount");
  const emptyEl = $("#empty");
  if (!listArea) return;

  const cards = Array.from(listArea.querySelectorAll(".worker-card"));
  const q = ($("#search")?.value || "").trim().toLowerCase();
  const cat = ($("#category")?.value || "").trim().toLowerCase();
  const area = ($("#area")?.value || "").trim().toLowerCase();
  const av = ($("#availability")?.value || "").trim().toLowerCase();

  let visibleCount = 0;

  cards.forEach((card) => {
    const text = card.textContent.toLowerCase();
    const matchesSearch = !q || text.includes(q);
    const matchesCat = !cat || text.includes(cat);
    const matchesArea = !area || text.includes(area);
    const matchesAv = !av || text.includes(av);

    const show = matchesSearch && matchesCat && matchesArea && matchesAv;
    card.style.display = show ? "" : "none";
    if (show) visibleCount += 1;
  });

  if (countEl && cards.length > 0) {
    countEl.textContent = String(visibleCount);
  }
  if (emptyEl) {
    emptyEl.hidden = visibleCount > 0;
  }
}

["search", "category", "area", "availability"].forEach((id) => {
  const el = $("#" + id);
  if (el) {
    el.addEventListener("input", applyWorkerFilters);
    el.addEventListener("change", applyWorkerFilters);
  }
});

const workersContainer = $("#workers");
if (workersContainer) {
  const observer = new MutationObserver(() => {
    applyWorkerFilters();
  });
  observer.observe(workersContainer, { childList: true });
}

const langBtn = $("#langBtn");
if (langBtn) {
  langBtn.addEventListener("click", () => {
    toast("বাংলা / English ভাষা পরিবর্তন শিগগির যোগ হবে।");
  });
}

let deferredPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const installBtn = $("#installBtn");
  if (installBtn) installBtn.hidden = false;
});

const installBtn = $("#installBtn");
if (installBtn) {
  installBtn.addEventListener("click", async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt = null;
    } else {
      toast("Chrome menu থেকে Install app নির্বাচন করুন");
    }
  });
}
// --- Firebase Admin Login & Pending Worker Approval ---
const adminLoginForm = $("#adminLoginForm");
const adminEmailInput = $("#adminEmail");
const adminPasswordInput = $("#adminPassword");
const adminLogoutBtn = $("#adminLogoutBtn");
const adminStatusText = $("#adminStatusText");
const adminPanel = $("#adminPanel");
const adminLoggedInUser = $("#adminLoggedInUser");
const pendingWorkersList = $("#pendingWorkersList");

async function loadPendingWorkers(db) {
  if (!pendingWorkersList || !db) return;
  pendingWorkersList.innerHTML = "<p>লোড হচ্ছে...</p>";

  try {
    const snap = await db.collection("workers").where("status", "==", "pending").get();
    if (snap.empty) {
      pendingWorkersList.innerHTML = "<p>কোনো অপেক্ষমাণ প্রোফাইল নেই।</p>";
      return;
    }

    pendingWorkersList.innerHTML = "";
    snap.forEach((doc) => {
      const data = doc.data() || {};
      const item = document.createElement("div");
      item.className = "pending-worker-card";
      item.innerHTML = `
        <strong>${data.name || "নাম নেই"}</strong> — ${data.category || ""} (${data.area || ""})<br/>
        <span>ফোন: ${data.phone || ""}</span>
        <div class="admin-actions">
          <button type="button" data-approve-id="${doc.id}">Approve</button>
          <button type="button" data-reject-id="${doc.id}">Reject</button>
        </div>
      `;
      pendingWorkersList.appendChild(item);
    });
  } catch (err) {
    pendingWorkersList.innerHTML = "<p>অপেক্ষমাণ প্রোফাইল লোড করা যায়নি।</p>";
    toast(err?.message || "Firestore load error");
  }
}

if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const auth = window.firebaseAuth;
    if (!auth) {
      toast("Firebase Auth এখনো যুক্ত করা হয়নি।");
      return;
    }

    const email = (adminEmailInput?.value || "").trim();
    const password = adminPasswordInput?.value || "";

    try {
      await auth.signInWithEmailAndPassword(email, password);
      toast("অ্যাডমিন লগইন সফল হয়েছে।");
    } catch (err) {
      toast(err?.message || "লগইন ব্যর্থ হয়েছে।");
    }
  });
}

if (adminLogoutBtn) {
  adminLogoutBtn.addEventListener("click", async () => {
    const auth = window.firebaseAuth;
    if (!auth) return;
    try {
      await auth.signOut();
      toast("লগআউট সম্পন্ন হয়েছে।");
    } catch (err) {
      toast(err?.message || "লগআউট ব্যর্থ হয়েছে।");
    }
  });
}

if (pendingWorkersList) {
  pendingWorkersList.addEventListener("click", async (e) => {
    const db = window.firebaseDb;
    if (!db) return;

    const approveId = e.target?.getAttribute?.("data-approve-id");
    const rejectId = e.target?.getAttribute?.("data-reject-id");

    try {
      if (approveId) {
        await db.collection("workers").doc(approveId).update({ status: "approved" });
        toast("প্রোফাইল অনুমোদিত হয়েছে।");
        await loadPendingWorkers(db);
      } else if (rejectId) {
        await db.collection("workers").doc(rejectId).delete();
        toast("প্রোফাইল বাতিল করা হয়েছে।");
        await loadPendingWorkers(db);
      }
    } catch (err) {
      toast(err?.message || "আপডেট করতে সমস্যা হয়েছে।");
    }
  });
}

if (window.firebaseAuth && typeof window.firebaseAuth.onAuthStateChanged === "function") {
  window.firebaseAuth.onAuthStateChanged(async (user) => {
    if (user) {
      if (adminLoginForm) adminLoginForm.hidden = true;
      if (adminPanel) adminPanel.hidden = false;
      if (adminStatusText) adminStatusText.textContent = "অ্যাডমিন হিসেবে লগইন করা আছে";
      if (adminLoggedInUser) adminLoggedInUser.textContent = user.email || "";
      await loadPendingWorkers(window.firebaseDb);
    } else {
      if (adminLoginForm) adminLoginForm.hidden = false;
      if (adminPanel) adminPanel.hidden = true;
      if (adminStatusText) adminStatusText.textContent = "অ্যাডমিন লগইন করুন";
      if (adminLoggedInUser) adminLoggedInUser.textContent = "";
      if (pendingWorkersList) pendingWorkersList.innerHTML = "";
    }
  });
}
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
// --- Cloudinary Photo Upload for KAJ CHAI BD (Line 207 onwards) ---
const CLOUDINARY_CLOUD_NAME = "flndwdox";
const CLOUDINARY_UPLOAD_PRESET = "KAJ-CHAI-BD";

const workerPhotoInput = $("#workerPhoto");
const workerPhotoPreview = $("#workerPhotoPreview");

if (workerPhotoInput && workerPhotoPreview) {
  workerPhotoInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      workerPhotoPreview.src = "";
      workerPhotoPreview.style.display = "none";
      return;
    }
    workerPhotoPreview.src = URL.createObjectURL(file);
    workerPhotoPreview.style.display = "block";
  });
}

async function uploadWorkerPhoto(file) {
  if (!file) return "";

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData
    }
  );

  if (!res.ok) {
    throw new Error("ছবি আপলোড করা যায়নি। Preset Unsigned কিনা যাচাই করুন।");
  }

  const data = await res.json();
  return data.secure_url || "";
}

const joinForm = $("#joinForm") || $("#workerForm") || $("#submit form");
if (joinForm) {
  joinForm.addEventListener("submit", async (e) => {
    const db = window.firebaseDb;
    if (!db) return;

    e.preventDefault();
    const submitBtn = joinForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const file = workerPhotoInput?.files?.[0] || null;
      const photoUrl = file ? await uploadWorkerPhoto(file) : "";

      const name = ($(`#name`, joinForm)?.value || $("#name")?.value || "").trim();
      const category = ($(`#category`, joinForm)?.value || "").trim();
      const area = ($(`#area`, joinForm)?.value || "").trim();
      const phone = ($(`#phone`, joinForm)?.value || $("#phone")?.value || "").trim();
      const availability = ($(`#availability`, joinForm)?.value || "Available").trim();
      const experience = ($(`#experience`, joinForm)?.value || "").trim();
      const dailyRate = ($(`#dailyRate`, joinForm)?.value || "").trim();
      const note = ($(`#note`, joinForm)?.value || "").trim();

      await db.collection("workers").add({
        name,
        category,
        area,
        phone,
        availability,
        experience,
        dailyRate,
        note,
        photoUrl,
        status: "pending",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      joinForm.reset();
      if (workerPhotoPreview) {
        workerPhotoPreview.src = "";
        workerPhotoPreview.style.display = "none";
      }
      toast("প্রোফাইল ও ছবি সফলভাবে জমা হয়েছে! অ্যাডমিন অনুমোদনের অপেক্ষায় আছে।");
    } catch (err) {
      toast(err?.message || "প্রোফাইল জমা দিতে সমস্যা হয়েছে।");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}
