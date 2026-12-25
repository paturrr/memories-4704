import { MEMORIES_DATA } from "./data/memories.js";
import { createAudioController } from "./modules/audio.js";
import { createMediaLightbox } from "./modules/lightbox.js";
import { initMotion } from "./modules/motion.js";
import {
  escapeHtml,
  initDialogLightDismiss,
  initThemeToggle,
  initMobileMenu,
  attachImgFallback,
  buildArchiveCardHtml,
  bindHoverVideoPreviews,
  revealGridSkeleton,
  initPageTransitions,
  initGridZoom,
  shareItem,
  hydrateSocialLinks
} from "./modules/shell.js";

const PAGE_SIZE = 60;

const FILTER_DEFS = [
  { id: "all", label: "Semua" },
  { id: "photo", label: "Photo Only" },
  { id: "video", label: "Video Only" },
  { id: "makrab-1", label: "Makrab 1" },
  { id: "makrab-2", label: "Makrab 2" },
  { id: "makrab-3", label: "Makrab 3" },
  { id: "bukber-1", label: "Bukber 1" },
  { id: "bukber-2", label: "Bukber 2" },
  { id: "kelas", label: "Kelas" },
  { id: "motoran", label: "Motoran" }
];

const validFilterIds = new Set(FILTER_DEFS.map((f) => f.id));

const matchFilter = (item, filterId) => {
  if (filterId === "all") return true;
  if (filterId === "photo" || filterId === "video") return item.type === filterId;
  return item.category === filterId;
};

let motionCtrl = null;

initDialogLightDismiss();
initThemeToggle(() => motionCtrl);
initMobileMenu();
initPageTransitions(() => motionCtrl);
hydrateSocialLinks(MEMORIES_DATA.meta.socials);

document.getElementById("share-gallery-btn")?.addEventListener("click", () => {
  shareItem({
    title: "Galeri SI-47-04",
    text: "Galeri lengkap foto dan klip video kenangan kelas SI-47-04.",
    url: window.location.href
  });
});

const audioCtrl = createAudioController(MEMORIES_DATA.meta);
const lightbox = createMediaLightbox(audioCtrl);

const searchInput = document.getElementById("gallery-search");
const filtersEl = document.getElementById("gallery-filters");
const gridEl = document.getElementById("gallery-grid");
const sentinelEl = document.getElementById("gallery-sentinel");
const loadMoreBtn = document.getElementById("gallery-load-more");

const allItems = MEMORIES_DATA.archive;

const initialParam = new URLSearchParams(window.location.search).get("filter") || "all";
let activeFilter = validFilterIds.has(initialParam) ? initialParam : "all";

let renderSeq = 0;
let currentFiltered = [];
let currentLbList = [];
let renderedCount = 0;

const syncUrlFilter = () => {
  const url = new URL(window.location.href);
  if (activeFilter === "all") url.searchParams.delete("filter");
  else url.searchParams.set("filter", activeFilter);
  window.history.replaceState({}, "", url);
};

const renderFilters = () => {
  if (!filtersEl) return;
  filtersEl.innerHTML = FILTER_DEFS.map((f) => {
    const count = allItems.filter((item) => matchFilter(item, f.id)).length;
    const isActive = f.id === activeFilter;
    return `
      <button type="button" class="pill-filter ${isActive ? "is-active" : ""}" data-filter="${escapeHtml(f.id)}" aria-pressed="${String(isActive)}">
        ${escapeHtml(f.label)} (${count})
      </button>
    `;
  }).join("");
};

const appendNextBatch = () => {
  if (!gridEl || renderedCount >= currentFiltered.length) {
    if (sentinelEl) sentinelEl.hidden = true;
    return;
  }

  const start = renderedCount;
  const end = Math.min(currentFiltered.length, start + PAGE_SIZE);
  const tpl = document.createElement("template");
  tpl.innerHTML = currentFiltered
    .slice(start, end)
    .map((m, i) => buildArchiveCardHtml(m, start + i))
    .join("");

  attachImgFallback(tpl.content);
  bindHoverVideoPreviews(tpl.content);
  gridEl.appendChild(tpl.content);
  renderedCount = end;

  const remaining = currentFiltered.length - renderedCount;
  if (sentinelEl) sentinelEl.hidden = remaining <= 0;
  if (loadMoreBtn && remaining > 0) {
    loadMoreBtn.textContent = `Muat lebih banyak (${remaining} tersisa)`;
  }

  if (start > 0) motionCtrl?.refreshLayout();
};

const renderGallery = (retriggerMotion = false, { showSkeleton = false } = {}) => {
  if (!gridEl) return;
  const seq = ++renderSeq;
  const query = (searchInput?.value || "").trim().toLowerCase();
  const filtered = allItems.filter((item) => {
    if (!matchFilter(item, activeFilter)) return false;
    if (!query) return true;
    const hay = `${item.title} ${item.caption} ${item.place} ${item.date} ${item.category}`.toLowerCase();
    return hay.includes(query);
  });

  if (!filtered.length) {
    currentFiltered = [];
    currentLbList = [];
    renderedCount = 0;
    if (sentinelEl) sentinelEl.hidden = true;
    gridEl.classList.remove("is-skeleton");
    const activeLabel = FILTER_DEFS.find((f) => f.id === activeFilter)?.label || activeFilter;
    const emptyTitle = query
      ? `Tidak ada momen yang cocok dengan "${escapeHtml(query)}".`
      : `Belum ada momen pada filter "${escapeHtml(activeLabel)}".`;
    const emptyHint = query
      ? "Coba kata kunci lain atau tampilkan semua momen."
      : "Belum ada foto atau video di kategori ini.";

    gridEl.innerHTML = `
      <div class="empty-state">
        <strong>${emptyTitle}</strong>
        <span>${emptyHint}</span>
        <button type="button" class="btn-soft-link" id="reset-gallery-btn">Tampilkan semua</button>
      </div>`;
    document.getElementById("reset-gallery-btn")?.addEventListener("click", () => {
      activeFilter = "all";
      if (searchInput) searchInput.value = "";
      syncUrlFilter();
      renderFilters();
      renderGallery(true, { showSkeleton: true });
    });
    return;
  }

  currentFiltered = filtered;
  currentLbList = filtered.map((m) => ({
    id: m.id,
    type: m.type,
    title: m.title,
    caption: m.caption,
    meta: `${m.type === "video" ? "VIDEO" : "FOTO"} · ${m.category} · ${m.date} · ${m.place}`,
    image: m.image,
    thumb: m.thumb,
    poster: m.poster,
    videoUrl: m.videoUrl,
    alt: m.alt
  }));
  renderedCount = 0;

  gridEl.classList.toggle("is-skeleton", showSkeleton);
  gridEl.innerHTML = "";
  appendNextBatch();

  if (showSkeleton) {
    revealGridSkeleton(gridEl, {
      batchSize: 15,
      maxMs: 1000,
      minMs: 240,
      isCurrent: () => seq === renderSeq
    });
  }

  gridEl.onclick = (e) => {
    const btn = e.target.closest("[data-ar-idx]");
    if (btn) lightbox.open(currentLbList, Number(btn.dataset.arIdx));
  };

  if (retriggerMotion) motionCtrl?.refreshArchive();
};

loadMoreBtn?.addEventListener("click", appendNextBatch);

if (sentinelEl && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        appendNextBatch();
      }
    },
    { rootMargin: "600px 0px" }
  );
  io.observe(sentinelEl);
}

filtersEl?.addEventListener("click", (e) => {
  const btn = e.target.closest(".pill-filter");
  if (!btn) return;
  activeFilter = btn.dataset.filter;
  syncUrlFilter();
  renderFilters();
  renderGallery(true, { showSkeleton: true });
});

searchInput?.addEventListener("input", () => renderGallery(false, { showSkeleton: false }));

renderFilters();
renderGallery(false, { showSkeleton: true });
initGridZoom(gridEl, () => motionCtrl?.refreshLayout());

motionCtrl = initMotion();

/* Deep-link support: open shared item (?item=ar-XX) automatically */
const sharedItemId = new URLSearchParams(window.location.search).get("item");
if (sharedItemId) {
  const targetIdx = allItems.findIndex((m) => m.id === sharedItemId);
  if (targetIdx >= 0) {
    const fullLb = allItems.map((m) => ({
      id: m.id,
      type: m.type,
      title: m.title,
      caption: m.caption,
      meta: `${m.type === "video" ? "VIDEO" : "FOTO"} · ${m.category} · ${m.date} · ${m.place}`,
      image: m.image,
      thumb: m.thumb,
      poster: m.poster,
      videoUrl: m.videoUrl,
      alt: m.alt
    }));
    lightbox.open(fullLb, targetIdx);
  }
}
