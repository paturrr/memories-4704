import { MEMORIES_DATA } from "./data/memories.js";
import { createAudioController } from "./modules/audio.js";
import { createMediaLightbox } from "./modules/lightbox.js";
import { initMotion } from "./modules/motion.js";
import {
  isRemoteNotesEnabled,
  fetchRemoteNotesPage,
  createRemoteNote
} from "./modules/notes-api.js";
import {
  STORAGE_KEYS,
  escapeHtml,
  initDialogLightDismiss,
  initThemeToggle,
  initMobileMenu,
  attachImgFallback,
  buildArchiveCardHtml,
  bindHoverVideoPreviews,
  revealGridSkeleton,
  initPageTransitions,
  hydrateSocialLinks
} from "./modules/shell.js";

let motionCtrl = null;

initDialogLightDismiss();
initThemeToggle(() => motionCtrl);
initMobileMenu();
initPageTransitions(() => motionCtrl);
hydrateSocialLinks(MEMORIES_DATA.meta.socials);

const audioCtrl = createAudioController(MEMORIES_DATA.meta, {
  onHeroStart: () => {
    motionCtrl?.startStoryScroll({
      onStart: () => audioCtrl.setStoryHidden(true),
      onStop: () => audioCtrl.setStoryHidden(false)
    });
  }
});
const lightbox = createMediaLightbox(audioCtrl);

/* 2. Render Kenangan Showcase Cards */
const stagePhotos = document.getElementById("stage-photos");
if (stagePhotos) {
  const items = MEMORIES_DATA.showcase.map((s) => ({ ...s, type: "photo" }));
  stagePhotos.innerHTML = items
    .map(
      (item, idx) => `
      <button type="button" class="stage-card" data-sc-idx="${idx}" aria-label="Buka foto ${escapeHtml(item.title)}">
        <img src="${escapeHtml(item.image)}" width="${item.width}" height="${item.height}" alt="${escapeHtml(item.alt)}" loading="lazy" decoding="async" style="object-position:${escapeHtml(item.focus || "center 40%")}">
        <span class="stage-card-cap">${escapeHtml(item.title)}</span>
      </button>
    `
    )
    .join("");
  attachImgFallback(stagePhotos);
  stagePhotos.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sc-idx]");
    if (btn) lightbox.open(items, Number(btn.dataset.scIdx));
  });
}

/* 3. Render Linimasa Flow */
const timelineFlow = document.getElementById("timeline-flow");
if (timelineFlow) {
  const lbTl = MEMORIES_DATA.timeline.map((t) => ({
    type: "photo",
    title: `${t.term}: ${t.title}`,
    caption: t.story,
    meta: `${t.year} · ${t.place}`,
    image: t.image,
    alt: t.alt
  }));

  timelineFlow.innerHTML = MEMORIES_DATA.timeline
    .map(
      (t, idx) => `
      <article class="tl-chapter">
        <button type="button" class="tl-media-btn" data-tl-idx="${idx}" aria-label="Buka foto ${escapeHtml(t.term)}">
          <img src="${escapeHtml(t.image)}" width="${t.width}" height="${t.height}" alt="${escapeHtml(t.alt)}" loading="lazy" style="object-position:${escapeHtml(t.focus || "center 40%")}">
        </button>
        <div class="tl-copy">
          <p class="tl-term">${escapeHtml(t.term)} · ${escapeHtml(t.year)}</p>
          <h3>${escapeHtml(t.title)}</h3>
          <p>${escapeHtml(t.story)}</p>
          <p class="tl-place">${escapeHtml(t.place)}</p>
        </div>
      </article>
    `
    )
    .join("");
  attachImgFallback(timelineFlow);
  timelineFlow.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tl-idx]");
    if (btn) lightbox.open(lbTl, Number(btn.dataset.tlIdx));
  });
}

/* 4. Render Arsip Kebersamaan (group/crowd moments only, hover video autoplay) */
const archiveCollage = document.getElementById("archive-collage");
const archiveMore = document.getElementById("archive-more");
const arsipViewGalleryTop = document.getElementById("arsip-view-gallery-top");
const openFullGalleryLink = document.getElementById("open-full-gallery-link");

const renderArchive = () => {
  if (!archiveCollage) return;
  const groupItems = MEMORIES_DATA.archive.filter((item) => item.group);
  const visible = groupItems.length ? groupItems : MEMORIES_DATA.archive;
  const totalCount = MEMORIES_DATA.archive.length;

  const ctaLabel = `Lihat semua galeri (${totalCount})`;
  if (arsipViewGalleryTop) arsipViewGalleryTop.textContent = ctaLabel;
  if (openFullGalleryLink) openFullGalleryLink.textContent = ctaLabel;
  if (archiveMore) archiveMore.hidden = false;

  if (!visible.length) {
    archiveCollage.classList.remove("is-skeleton");
    archiveCollage.innerHTML = `<div class="empty-state"><strong>Belum ada momen kebersamaan.</strong></div>`;
    return;
  }

  const lbList = visible.map((m) => ({
    id: m.id,
    type: m.type,
    title: m.title,
    caption: m.caption,
    meta: [m.type === "video" ? "Video" : "Foto", m.place, m.date].filter(Boolean).join(" · "),
    image: m.image,
    thumb: m.thumb,
    poster: m.poster,
    videoUrl: m.videoUrl,
    alt: m.alt
  }));

  archiveCollage.classList.add("is-skeleton");
  archiveCollage.innerHTML = visible.map((m, idx) => buildArchiveCardHtml(m, idx, { variant: "masonry" })).join("");

  attachImgFallback(archiveCollage);
  bindHoverVideoPreviews(archiveCollage);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        revealGridSkeleton(archiveCollage, { batchSize: 9, maxMs: 900, minMs: 220 });
      },
      { rootMargin: "240px 0px" }
    );
    observer.observe(archiveCollage);
  } else {
    revealGridSkeleton(archiveCollage, { batchSize: 9, maxMs: 900, minMs: 220 });
  }

  archiveCollage.onclick = (e) => {
    const btn = e.target.closest("[data-ar-idx]");
    if (btn) lightbox.open(lbList, Number(btn.dataset.arIdx));
  };
};

renderArchive();

/* 5. Pesan (Supabase Online + Pagination + LocalStorage Fallback) */
const notesStream = document.getElementById("notes-stream");
const notesMore = document.getElementById("notes-more");
const notesLoadMoreBtn = document.getElementById("notes-load-more");
const notesFeedback = document.getElementById("notes-feedback");
const openNoteBtn = document.getElementById("open-note-btn");
const noteDialog = document.getElementById("note-dialog");
const noteForm = document.getElementById("note-form");
const noteCancel = document.getElementById("note-cancel");
const noteDateFmt = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric"
});

const NOTES_PAGE_SIZE = 6;
const DB_OFFLINE_MSG = "Database sedang offline, coba lagi nanti...";
let remoteNotes = [];
let remoteLoaded = false;
let remoteLoading = isRemoteNotesEnabled();
let remoteLoadingMore = false;
let remoteTotal = null;
let remoteHasMore = false;

const formatNoteDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : noteDateFmt.format(d);
};

const getLocalNotes = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.notes) || "[]");
  } catch {
    return [];
  }
};

const saveLocalNotes = (list) => {
  localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(list));
};

const getAllNotes = () => [...remoteNotes, ...getLocalNotes()];

const showNoteFeedback = (text) => {
  if (!notesFeedback) return;
  notesFeedback.textContent = text;
  notesFeedback.hidden = false;
};

const renderNotesMore = () => {
  if (!notesMore || !notesLoadMoreBtn) return;
  if (!isRemoteNotesEnabled() || !remoteHasMore) {
    notesMore.hidden = true;
    return;
  }
  if (remoteLoadingMore) {
    notesMore.hidden = false;
    notesLoadMoreBtn.disabled = true;
    notesLoadMoreBtn.textContent = "Memuat...";
    return;
  }
  if (remoteTotal !== null) {
    const rem = Math.max(0, remoteTotal - remoteNotes.length);
    if (rem <= 0) {
      notesMore.hidden = true;
      return;
    }
    notesMore.hidden = false;
    notesLoadMoreBtn.disabled = false;
    notesLoadMoreBtn.textContent = `Muat pesan lainnya (${rem} tersisa)`;
    return;
  }
  notesMore.hidden = false;
  notesLoadMoreBtn.disabled = false;
  notesLoadMoreBtn.textContent = "Muat pesan lainnya";
};

const renderNotes = () => {
  if (!notesStream) return;
  const all = getAllNotes();
  if (!all.length) {
    notesStream.innerHTML = remoteLoading
      ? `<p class="state-msg">Memuat pesan teman sekelas...</p>`
      : `<div class="empty-state"><strong>Belum ada pesan tersimpan.</strong><span>Klik "Tulis pesan" untuk menambahkan catatan pertama.</span></div>`;
    return;
  }

  notesStream.innerHTML = all
    .map((n) => {
      let badgeHtml = "";
      if (n.source === "remote") {
        const dt = formatNoteDate(n.createdAt);
        if (dt) badgeHtml = `<span class="note-pill">${escapeHtml(dt)}</span>`;
      } else if (n.source === "local") {
        badgeHtml = `<span class="note-pill">Tersimpan lokal</span><button type="button" class="note-delete-btn" data-del-note="${escapeHtml(n.id)}" aria-label="Hapus pesan dari ${escapeHtml(n.sender)}">Hapus</button>`;
      }
      return `
      <article class="note-float">
        <blockquote>&ldquo;${escapeHtml(n.message)}&rdquo;</blockquote>
        ${n.promise ? `<p class="note-promise">Janji: ${escapeHtml(n.promise)}</p>` : ""}
        <div class="note-footer">
          <strong>${escapeHtml(n.sender)}</strong>
          <span>${escapeHtml(n.role || "SI-47-04")}</span>
          ${badgeHtml}
        </div>
      </article>
    `;
    })
    .join("");
};

const loadNotesPage = async (append = false) => {
  if (!isRemoteNotesEnabled()) return;
  if (append && remoteLoadingMore) return;

  if (append) {
    remoteLoadingMore = true;
    renderNotesMore();
  }

  try {
    const offset = append ? remoteNotes.length : 0;
    const { items, total, hasMore } = await fetchRemoteNotesPage({
      limit: NOTES_PAGE_SIZE,
      offset
    });
    if (append) {
      const seen = new Set(remoteNotes.map((n) => n.id));
      for (const item of items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          remoteNotes.push(item);
        }
      }
    } else {
      remoteNotes = items;
    }
    if (total !== null) remoteTotal = total;
    remoteHasMore = hasMore;
    remoteLoaded = true;
  } catch {
    if (!append) remoteLoaded = false;
    showNoteFeedback(DB_OFFLINE_MSG);
  } finally {
    remoteLoading = false;
    remoteLoadingMore = false;
    renderNotes();
    renderNotesMore();
    motionCtrl?.refreshLayout();
  }
};

renderNotes();
renderNotesMore();

notesLoadMoreBtn?.addEventListener("click", () => loadNotesPage(true));

if (isRemoteNotesEnabled()) {
  loadNotesPage(false);
}

notesStream?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-del-note]");
  if (!btn) return;
  saveLocalNotes(getLocalNotes().filter((x) => x.id !== btn.dataset.delNote));
  renderNotes();
  showNoteFeedback("Pesan lokal dihapus.");
});

openNoteBtn?.addEventListener("click", () => {
  noteForm.reset();
  document.getElementById("err-sender").textContent = "";
  document.getElementById("err-message").textContent = "";
  noteDialog.showModal();
});

noteCancel?.addEventListener("click", () => noteDialog.close());

noteForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const senderEl = document.getElementById("note-sender");
  const roleEl = document.getElementById("note-role");
  const msgEl = document.getElementById("note-message");
  const promiseEl = document.getElementById("note-promise");
  const errSender = document.getElementById("err-sender");
  const errMsg = document.getElementById("err-message");
  const submitBtn = noteForm.querySelector('button[type="submit"]');

  const sender = senderEl.value.trim();
  const role = roleEl.value.trim();
  const message = msgEl.value.trim();
  const promise = promiseEl.value.trim();
  let ok = true;

  errSender.textContent = "";
  errMsg.textContent = "";
  senderEl.removeAttribute("aria-invalid");
  msgEl.removeAttribute("aria-invalid");

  if (!sender) {
    errSender.textContent = "Nama atau panggilan wajib diisi.";
    senderEl.setAttribute("aria-invalid", "true");
    senderEl.focus();
    ok = false;
  }
  if (message.length < 8) {
    errMsg.textContent = "Pesan minimal 8 karakter.";
    msgEl.setAttribute("aria-invalid", "true");
    if (ok) msgEl.focus();
    ok = false;
  }
  if (!ok) return;

  const prevLabel = submitBtn?.textContent || "Simpan pesan";
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Mengirim...";
  }

  try {
    if (isRemoteNotesEnabled()) {
      const saved = await createRemoteNote({ sender, role, message, promise });
      remoteNotes.unshift(saved);
      if (remoteTotal !== null) remoteTotal += 1;
      remoteLoaded = true;
      renderNotes();
      renderNotesMore();
      motionCtrl?.refreshLayout();
      noteDialog.close();
      showNoteFeedback("Pesan terkirim dan tersimpan untuk seluruh SI-47-04.");
      return;
    }
  } catch {
    errMsg.textContent = DB_OFFLINE_MSG;
    showNoteFeedback(DB_OFFLINE_MSG);
    return;
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = prevLabel;
    }
  }

  const list = getLocalNotes();
  list.unshift({
    id: `loc-${Date.now()}`,
    sender,
    role,
    message,
    promise,
    source: "local"
  });
  saveLocalNotes(list);
  renderNotes();
  motionCtrl?.refreshLayout();
  noteDialog.close();
  showNoteFeedback("Pesan tersimpan lokal di browser ini.");
});

/* 6. Anggota Constellation + Cascading Region Filter + Profile Modal */
const membersGrid = document.getElementById("members-constellation");
const memberSearch = document.getElementById("member-search");
const memberSearchWrap = document.querySelector(".member-search-wrap");
const memberFilterBtn = document.getElementById("member-filter-btn");
const memberFilterPanel = document.getElementById("member-filter-panel");
const memberActiveFilter = document.getElementById("member-active-filter");
const memberDialog = document.getElementById("member-dialog");

const sortKeysId = (map) =>
  [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], "id"));

const buildRegionTree = (list) => {
  const islands = new Map();
  for (const m of list) {
    if (!m.island && !m.province && !m.city) continue;
    const island = m.island || "Lainnya";
    const province = m.province || (m.city ? island : "");
    const city = m.city || "";

    if (!islands.has(island)) {
      islands.set(island, { count: 0, provinces: new Map() });
    }
    const islandNode = islands.get(island);
    islandNode.count += 1;

    if (province) {
      if (!islandNode.provinces.has(province)) {
        islandNode.provinces.set(province, { count: 0, cities: new Map() });
      }
      const provNode = islandNode.provinces.get(province);
      provNode.count += 1;

      if (city) {
        provNode.cities.set(city, (provNode.cities.get(city) || 0) + 1);
      }
    }
  }
  return new Map(
    sortKeysId(islands).map(([ik, iv]) => [
      ik,
      {
        count: iv.count,
        provinces: new Map(
          sortKeysId(iv.provinces).map(([pk, pv]) => [
            pk,
            {
              count: pv.count,
              cities: new Map(sortKeysId(pv.cities))
            }
          ])
        )
      }
    ])
  );
};

const regionTree = buildRegionTree(MEMORIES_DATA.members);
let regionFilter = { island: "", province: "", city: "" };
let navPath = { island: "", province: "" };
let filterOpen = false;

const hasRegionFilter = () =>
  Boolean(regionFilter.island || regionFilter.province || regionFilter.city);

const chevRightSvg =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

const chevLeftSvg =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>';

const renderActiveFilterChip = () => {
  const active = hasRegionFilter();
  memberFilterBtn?.classList.toggle("is-active", active);
  if (!memberActiveFilter) return;
  if (!active) {
    memberActiveFilter.hidden = true;
    memberActiveFilter.innerHTML = "";
    return;
  }
  const crumbs = [regionFilter.island, regionFilter.province, regionFilter.city]
    .filter(Boolean)
    .join(" › ");
  memberActiveFilter.hidden = false;
  memberActiveFilter.innerHTML = `
    <span class="region-active-chip">
      <span>${escapeHtml(crumbs)}</span>
      <button type="button" class="region-chip-clear" data-clear-region aria-label="Hapus filter daerah">&times;</button>
    </span>
  `;
};

const renderFilterPanel = () => {
  if (!memberFilterPanel) return;

  const isRoot = !navPath.island;
  const stepTitle = !navPath.island
    ? "Pilih Pulau"
    : !navPath.province
      ? navPath.island
      : navPath.province;

  const headHtml = `
    <div class="rf-head">
      <div class="rf-head-left">
        ${
          isRoot
            ? ""
            : `<button type="button" class="rf-back-btn" data-rf-back aria-label="Kembali">${chevLeftSvg}<span>Kembali</span></button>`
        }
        <strong class="rf-title">${escapeHtml(stepTitle)}</strong>
      </div>
      <div class="rf-head-right">
        ${
          hasRegionFilter()
            ? `<button type="button" class="rf-text-btn" data-rf-reset>Reset</button>`
            : ""
        }
        <button type="button" class="rf-close-btn" data-rf-close aria-label="Tutup filter daerah">&times;</button>
      </div>
    </div>
  `;

  if (regionTree.size === 0) {
    memberFilterPanel.innerHTML = `
      ${headHtml}
      <p class="rf-empty">Belum ada data daerah yang terisi. Daftar pulau, provinsi, dan kota otomatis muncul setelah kota asal anggota diisi.</p>
    `;
    return;
  }

  let rowsHtml = "";
  if (!navPath.island) {
    rowsHtml += `
      <button type="button" class="rf-item ${!hasRegionFilter() ? "is-active" : ""}" data-rf-all>
        <span>Semua daerah</span>
        <span class="rf-item-meta"><span class="rf-count">${MEMORIES_DATA.members.length}</span></span>
      </button>
    `;
    for (const [island, node] of regionTree) {
      const active = regionFilter.island === island && !regionFilter.province && !regionFilter.city;
      const drillable = node.provinces.size > 0;
      rowsHtml += `
        <button type="button" class="rf-item ${active ? "is-active" : ""}" data-rf-island="${escapeHtml(island)}">
          <span>${escapeHtml(island)}</span>
          <span class="rf-item-meta">
            <span class="rf-count">${node.count}</span>
            ${drillable ? chevRightSvg : ""}
          </span>
        </button>
      `;
    }
  } else if (!navPath.province) {
    const islandNode = regionTree.get(navPath.island);
    if (!islandNode) {
      navPath = { island: "", province: "" };
      renderFilterPanel();
      return;
    }
    const allIslandActive =
      regionFilter.island === navPath.island && !regionFilter.province && !regionFilter.city;
    rowsHtml += `
      <button type="button" class="rf-item ${allIslandActive ? "is-active" : ""}" data-rf-all-island>
        <span>Semua di ${escapeHtml(navPath.island)}</span>
        <span class="rf-item-meta"><span class="rf-count">${islandNode.count}</span></span>
      </button>
    `;
    for (const [province, provNode] of islandNode.provinces) {
      const active =
        regionFilter.island === navPath.island &&
        regionFilter.province === province &&
        !regionFilter.city;
      const drillable = provNode.cities.size > 0;
      rowsHtml += `
        <button type="button" class="rf-item ${active ? "is-active" : ""}" data-rf-province="${escapeHtml(province)}">
          <span>${escapeHtml(province)}</span>
          <span class="rf-item-meta">
            <span class="rf-count">${provNode.count}</span>
            ${drillable ? chevRightSvg : ""}
          </span>
        </button>
      `;
    }
  } else {
    const islandNode = regionTree.get(navPath.island);
    const provNode = islandNode?.provinces.get(navPath.province);
    if (!provNode) {
      navPath = { island: navPath.island, province: "" };
      renderFilterPanel();
      return;
    }
    const allProvActive =
      regionFilter.island === navPath.island &&
      regionFilter.province === navPath.province &&
      !regionFilter.city;
    rowsHtml += `
      <button type="button" class="rf-item ${allProvActive ? "is-active" : ""}" data-rf-all-province>
        <span>Semua di ${escapeHtml(navPath.province)}</span>
        <span class="rf-item-meta"><span class="rf-count">${provNode.count}</span></span>
      </button>
    `;
    for (const [city, count] of provNode.cities) {
      const active =
        regionFilter.island === navPath.island &&
        regionFilter.province === navPath.province &&
        regionFilter.city === city;
      rowsHtml += `
        <button type="button" class="rf-item ${active ? "is-active" : ""}" data-rf-city="${escapeHtml(city)}">
          <span>${escapeHtml(city)}</span>
          <span class="rf-item-meta"><span class="rf-count">${count}</span></span>
        </button>
      `;
    }
  }

  memberFilterPanel.innerHTML = `${headHtml}<div class="rf-list">${rowsHtml}</div>`;
};

const setFilterOpen = (open) => {
  filterOpen = Boolean(open);
  if (memberFilterPanel) memberFilterPanel.hidden = !filterOpen;
  memberFilterBtn?.setAttribute("aria-expanded", String(filterOpen));
  if (filterOpen) {
    if (regionFilter.island) {
      const islandNode = regionTree.get(regionFilter.island);
      if (regionFilter.province && islandNode?.provinces.get(regionFilter.province)?.cities.size) {
        navPath = { island: regionFilter.island, province: regionFilter.province };
      } else if (islandNode?.provinces.size) {
        navPath = { island: regionFilter.island, province: "" };
      } else {
        navPath = { island: "", province: "" };
      }
    } else {
      navPath = { island: "", province: "" };
    }
    renderFilterPanel();
  }
};

const clearRegionFilter = (retrigger = true) => {
  regionFilter = { island: "", province: "", city: "" };
  navPath = { island: "", province: "" };
  renderActiveFilterChip();
  if (filterOpen) renderFilterPanel();
  renderMembers(retrigger);
};

const openMemberModal = (m) => {
  const avatar = document.getElementById("member-dialog-avatar");
  if (m.photo) {
    avatar.innerHTML = `<img src="${escapeHtml(m.photo)}" alt="${escapeHtml(m.name)}" class="member-avatar-img">`;
  } else {
    avatar.textContent = m.initials;
  }
  avatar.style.background = m.tint;
  document.getElementById("member-dialog-code").textContent = `No. ${m.no} · SI-47-04`;
  document.getElementById("member-dialog-name").textContent = m.name;
  document.getElementById("member-dialog-nick").textContent = `NIM ${m.nim}`;
  document.getElementById("member-dialog-quote").textContent = m.quote;
  document.getElementById("member-dialog-city").textContent = m.cityDisplay;
  document.getElementById("member-dialog-interest").textContent = m.interest;
  document.getElementById("member-dialog-handle").textContent = m.handle;
  memberDialog.showModal();
};

const renderMembers = (retrigger = false) => {
  if (!membersGrid) return;
  const q = (memberSearch?.value || "").trim().toLowerCase();
  const filtered = MEMORIES_DATA.members.filter((m) => {
    const memberIsland = m.island || (m.province || m.city ? "Lainnya" : "");
    const memberProvince = m.province || (m.city ? memberIsland : "");
    if (regionFilter.island && memberIsland !== regionFilter.island) return false;
    if (regionFilter.province && memberProvince !== regionFilter.province) return false;
    if (regionFilter.city && m.city !== regionFilter.city) return false;
    const hay = `${m.no} ${m.name} ${m.nim} ${m.island} ${m.province} ${m.city} ${m.cityDisplay} ${m.interest} ${m.handle}`.toLowerCase();
    return !q || hay.includes(q);
  });

  if (!filtered.length) {
    membersGrid.innerHTML = `
      <div class="empty-state">
        <strong>Tidak ada anggota yang cocok dengan pencarian.</strong>
        <span>Coba kata kunci lain atau tampilkan semua anggota.</span>
        <button type="button" class="btn-soft-link" id="reset-members-btn">Reset pencarian</button>
      </div>`;
    document.getElementById("reset-members-btn")?.addEventListener("click", () => {
      if (memberSearch) memberSearch.value = "";
      clearRegionFilter(true);
    });
    return;
  }

  membersGrid.innerHTML = filtered
    .map(
      (m, idx) => `
      <button type="button" class="member-bubble" data-mb-idx="${idx}" aria-label="Lihat profil ${escapeHtml(m.name)}">
        <span class="member-avatar" style="background:${escapeHtml(m.tint)}" aria-hidden="true">${
          m.photo
            ? `<img src="${escapeHtml(m.photo)}" alt="" loading="lazy" class="member-avatar-img">`
            : escapeHtml(m.initials)
        }</span>
        <strong>${escapeHtml(m.name)}</strong>
        <span class="member-nim">${escapeHtml(m.nim)}</span>
      </button>
    `
    )
    .join("");

  membersGrid.onclick = (e) => {
    const btn = e.target.closest("[data-mb-idx]");
    if (btn) openMemberModal(filtered[Number(btn.dataset.mbIdx)]);
  };

  if (retrigger) motionCtrl?.refreshMembers();
};

renderActiveFilterChip();
renderMembers(false);

memberFilterBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  setFilterOpen(!filterOpen);
});

memberFilterPanel?.addEventListener("click", (e) => {
  e.stopPropagation();
  if (e.target.closest("[data-rf-close]")) {
    setFilterOpen(false);
    memberFilterBtn?.focus();
    return;
  }
  if (e.target.closest("[data-rf-reset]") || e.target.closest("[data-rf-all]")) {
    clearRegionFilter(true);
    setFilterOpen(false);
    return;
  }
  if (e.target.closest("[data-rf-back]")) {
    navPath = navPath.province
      ? { island: navPath.island, province: "" }
      : { island: "", province: "" };
    renderFilterPanel();
    return;
  }
  if (e.target.closest("[data-rf-all-island]")) {
    regionFilter = { island: navPath.island, province: "", city: "" };
    renderActiveFilterChip();
    renderMembers(true);
    setFilterOpen(false);
    return;
  }
  if (e.target.closest("[data-rf-all-province]")) {
    regionFilter = { island: navPath.island, province: navPath.province, city: "" };
    renderActiveFilterChip();
    renderMembers(true);
    setFilterOpen(false);
    return;
  }
  const islandBtn = e.target.closest("[data-rf-island]");
  if (islandBtn) {
    const island = islandBtn.dataset.rfIsland;
    const node = regionTree.get(island);
    regionFilter = { island, province: "", city: "" };
    renderActiveFilterChip();
    renderMembers(true);
    if (node?.provinces.size) {
      navPath = { island, province: "" };
      renderFilterPanel();
    } else {
      setFilterOpen(false);
    }
    return;
  }
  const provBtn = e.target.closest("[data-rf-province]");
  if (provBtn) {
    const province = provBtn.dataset.rfProvince;
    const provNode = regionTree.get(navPath.island)?.provinces.get(province);
    regionFilter = { island: navPath.island, province, city: "" };
    renderActiveFilterChip();
    renderMembers(true);
    if (provNode?.cities.size) {
      navPath = { island: navPath.island, province };
      renderFilterPanel();
    } else {
      setFilterOpen(false);
    }
    return;
  }
  const cityBtn = e.target.closest("[data-rf-city]");
  if (cityBtn) {
    regionFilter = {
      island: navPath.island,
      province: navPath.province,
      city: cityBtn.dataset.rfCity
    };
    renderActiveFilterChip();
    renderMembers(true);
    setFilterOpen(false);
  }
});

memberActiveFilter?.addEventListener("click", (e) => {
  if (e.target.closest("[data-clear-region]")) {
    clearRegionFilter(true);
  }
});

document.addEventListener("click", (e) => {
  if (filterOpen && !memberSearchWrap?.contains(e.target)) {
    setFilterOpen(false);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && filterOpen) {
    setFilterOpen(false);
    memberFilterBtn?.focus();
  }
});

memberSearch?.addEventListener("input", () => renderMembers(false));

/* 7. Graduation Countdown */
const countdownVal = document.getElementById("countdown-value");
const countdownLabel = document.getElementById("countdown-label");

const updateCountdown = () => {
  const raw = MEMORIES_DATA.meta.targetGraduationDate;
  const target = new Date(`${raw}T08:00:00`);
  if (Number.isNaN(target.getTime())) {
    countdownVal.textContent = "Tanggal belum valid";
    return;
  }
  const days = Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  countdownLabel.textContent = `Menuju hari wisuda · ${raw}`;

  if (days > 0) countdownVal.textContent = `${days} hari lagi`;
  else if (days === 0) countdownVal.textContent = "Hari ini harinya.";
  else countdownVal.textContent = `${Math.abs(days)} hari sejak lulus`;
};

updateCountdown();

/* Start GSAP + ScrollTrigger + Lenis choreography after DOM content renders */
motionCtrl = initMotion();
