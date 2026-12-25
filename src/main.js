import { MEMORIES_DATA } from "./data/memories.js";
import { createAudioController } from "./modules/audio.js";
import { createMediaLightbox } from "./modules/lightbox.js";
import { initMotion } from "./modules/motion.js";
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
  shareItem,
  hydrateSocialLinks
} from "./modules/shell.js";

let motionCtrl = null;

initDialogLightDismiss();
initThemeToggle(() => motionCtrl);
initMobileMenu();
initPageTransitions(() => motionCtrl);
hydrateSocialLinks(MEMORIES_DATA.meta.socials);

document.getElementById("share-page-btn")?.addEventListener("click", () => {
  shareItem({
    title: "SI-47-04 Memories",
    text: "Ruang kenangan kelas SI-47-04, S1 Sistem Informasi Angkatan 47.",
    url: window.location.href
  });
});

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

/* 5. Pesan (LocalStorage Composer + Delete) */
const notesStream = document.getElementById("notes-stream");
const notesFeedback = document.getElementById("notes-feedback");
const openNoteBtn = document.getElementById("open-note-btn");
const noteDialog = document.getElementById("note-dialog");
const noteForm = document.getElementById("note-form");
const noteCancel = document.getElementById("note-cancel");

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

const getAllNotes = () => [...getLocalNotes(), ...MEMORIES_DATA.notes];

const showNoteFeedback = (text) => {
  if (!notesFeedback) return;
  notesFeedback.textContent = text;
  notesFeedback.hidden = false;
};

const renderNotes = () => {
  if (!notesStream) return;
  const all = getAllNotes();
  if (!all.length) {
    notesStream.innerHTML = `<div class="empty-state"><strong>Belum ada pesan tersimpan.</strong><span>Klik "Tulis pesan" untuk menambahkan catatan pertama.</span></div>`;
    return;
  }

  notesStream.innerHTML = all
    .map(
      (n) => `
      <article class="note-float">
        <blockquote>&ldquo;${escapeHtml(n.message)}&rdquo;</blockquote>
        ${n.promise ? `<p class="note-promise">Janji: ${escapeHtml(n.promise)}</p>` : ""}
        <div class="note-footer">
          <strong>${escapeHtml(n.sender)}</strong>
          <span>${escapeHtml(n.role || "SI-47-04")}</span>
          ${
            n.source === "local"
              ? `<span class="note-pill">Tersimpan lokal</span><button type="button" class="note-delete-btn" data-del-note="${escapeHtml(n.id)}" aria-label="Hapus pesan dari ${escapeHtml(n.sender)}">Hapus</button>`
              : ""
          }
        </div>
      </article>
    `
    )
    .join("");
};

renderNotes();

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

noteForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const senderEl = document.getElementById("note-sender");
  const roleEl = document.getElementById("note-role");
  const msgEl = document.getElementById("note-message");
  const promiseEl = document.getElementById("note-promise");
  const errSender = document.getElementById("err-sender");
  const errMsg = document.getElementById("err-message");

  const sender = senderEl.value.trim();
  const message = msgEl.value.trim();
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

  const list = getLocalNotes();
  list.unshift({
    id: `loc-${Date.now()}`,
    sender,
    role: roleEl.value.trim(),
    message,
    promise: promiseEl.value.trim(),
    source: "local"
  });
  saveLocalNotes(list);
  renderNotes();
  noteDialog.close();
  showNoteFeedback("Pesan tersimpan lokal di browser ini.");
});

/* 6. Anggota Constellation + Profile Modal */
const membersGrid = document.getElementById("members-constellation");
const memberSearch = document.getElementById("member-search");
const cityFilters = document.getElementById("city-filters");
const memberDialog = document.getElementById("member-dialog");

let activeCity = "all";
const cities = ["all", ...new Set(MEMORIES_DATA.members.map((m) => m.city))];

const renderCityPills = () => {
  if (!cityFilters) return;
  if (cities.length <= 2) {
    cityFilters.hidden = true;
    return;
  }
  cityFilters.hidden = false;
  cityFilters.innerHTML = cities
    .map(
      (c) => `
      <button type="button" class="pill-filter ${c === activeCity ? "is-active" : ""}" data-city="${escapeHtml(c)}" aria-pressed="${String(c === activeCity)}">
        ${c === "all" ? "Semua kota" : escapeHtml(c)}
      </button>
    `
    )
    .join("");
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
  document.getElementById("member-dialog-city").textContent = m.city;
  document.getElementById("member-dialog-interest").textContent = m.interest;
  document.getElementById("member-dialog-handle").textContent = m.handle;
  memberDialog.showModal();
};

const renderMembers = (retrigger = false) => {
  if (!membersGrid) return;
  const q = (memberSearch?.value || "").trim().toLowerCase();
  const filtered = MEMORIES_DATA.members.filter((m) => {
    const okCity = activeCity === "all" || m.city === activeCity;
    const hay = `${m.no} ${m.name} ${m.nim} ${m.city} ${m.interest} ${m.handle}`.toLowerCase();
    return okCity && (!q || hay.includes(q));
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
      activeCity = "all";
      renderCityPills();
      renderMembers(true);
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

renderCityPills();
renderMembers(false);

cityFilters?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-city]");
  if (!btn) return;
  activeCity = btn.dataset.city;
  renderCityPills();
  renderMembers(true);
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
