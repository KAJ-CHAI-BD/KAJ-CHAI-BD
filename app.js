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

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
