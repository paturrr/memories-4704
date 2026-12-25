import gsap from "gsap";

const BASE_VOLUME = 0.5;
const DUCK_VOLUME = 0.3;
const AUDIO_STATE_KEY = "si4704_v2_audio_state";

const readSavedAudioState = () => {
  try {
    const raw = sessionStorage.getItem(AUDIO_STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const formatTime = (sec) => {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const setHidden = (el, hide) => {
  if (!el) return;
  el.toggleAttribute("hidden", Boolean(hide));
};

const triggerPop = (el) => {
  if (!el || prefersReducedMotion()) return;
  gsap.fromTo(
    el,
    { scale: 0.84 },
    { scale: 1, duration: 0.32, ease: "back.out(2.2)", overwrite: true }
  );
};

export function createAudioController(meta, { onHeroStart } = {}) {
  const dock = document.getElementById("audio-dock");
  const audio = document.getElementById("bg-audio");
  const heroStartBtn = document.getElementById("hero-start-btn");
  const heroHint = document.getElementById("hero-audio-hint");
  const fileInput = document.getElementById("audio-file-input");

  const dockPlayBtn = document.getElementById("dock-play-btn");
  const dockCollapseBtn = document.getElementById("dock-collapse-btn");
  const iconPlay = document.getElementById("dock-icon-play");
  const iconPause = document.getElementById("dock-icon-pause");
  const dockTitle = document.getElementById("dock-title");
  const dockSub = document.getElementById("dock-sub");
  const dockSeek = document.getElementById("dock-seek");
  const dockTime = document.getElementById("dock-time");
  const dockMute = document.getElementById("dock-mute-btn");
  const dockVolume = document.getElementById("dock-volume");
  const dockVolPct = document.getElementById("dock-vol-pct");
  const iconVolHigh = document.getElementById("dock-icon-vol-high");
  const iconVolLow = document.getElementById("dock-icon-vol-low");
  const iconVolMuted = document.getElementById("dock-icon-vol-muted");

  let loaded = false;
  let objectUrl = null;
  let usingLocalFile = false;
  let userPaused = false;
  let duckedForVideo = false;
  let unlockBound = false;
  let lastSavedSec = -1;

  const saved = readSavedAudioState();
  let userVolume =
    saved && Number.isFinite(saved.volume) && saved.volume >= 0 && saved.volume <= 1
      ? saved.volume
      : BASE_VOLUME;

  const pendingResumeTime =
    saved && Number.isFinite(saved.time) && saved.time > 0 ? saved.time : 0;
  let resumeApplied = pendingResumeTime <= 0;

  if (saved) {
    userPaused = Boolean(saved.paused);
  }

  const getTargetVolume = () =>
    duckedForVideo ? Math.min(userVolume, DUCK_VOLUME) : userVolume;

  const saveAudioState = () => {
    if (!audio || usingLocalFile) return;
    try {
      sessionStorage.setItem(
        AUDIO_STATE_KEY,
        JSON.stringify({
          time: Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
          paused: userPaused,
          muted: Boolean(audio.muted),
          volume: userVolume
        })
      );
    } catch {
      /* Ignore storage quota or private-mode errors */
    }
  };

  if (dockTitle) dockTitle.textContent = meta.audioTitle;
  if (dockSub) dockSub.textContent = meta.audioArtist;

  const syncVolumeUi = (displayVol = audio?.volume ?? userVolume) => {
    if (!audio) return;
    const isMuted = Boolean(audio.muted) || displayVol <= 0.001;
    const pct = isMuted ? 0 : Math.round(displayVol * 100);

    if (dockVolume) {
      dockVolume.value = String(pct);
      dockVolume.setAttribute("aria-valuetext", `${pct}%`);
      dockVolume.style.setProperty("--range-pct", `${pct}%`);
    }
    if (dockVolPct) {
      dockVolPct.textContent = `${pct}%`;
    }
    if (dock) {
      dock.classList.toggle("is-muted", isMuted);
      dock.style.setProperty("--eq-scale", String(Math.max(0.35, Math.min(1, pct / 100))));
    }
    setHidden(iconVolHigh, !(pct >= 50));
    setHidden(iconVolLow, !(pct > 0 && pct < 50));
    setHidden(iconVolMuted, !(pct === 0));

    if (dockMute) {
      dockMute.setAttribute("aria-pressed", String(isMuted));
      dockMute.setAttribute("aria-label", isMuted ? "Nyalakan suara" : "Bisukan suara");
    }
  };

  if (audio) {
    audio.volume = userVolume;
    audio.loop = true;
    audio.muted = Boolean(saved?.muted);
    audio.src = meta.audioPath;
    loaded = true;
  }
  syncVolumeUi(audio?.volume ?? userVolume);

  const setControlsEnabled = (enabled) => {
    if (dockSeek) dockSeek.disabled = !enabled;
  };

  const syncUi = () => {
    const playing = Boolean(audio && !audio.paused);
    setHidden(iconPlay, playing);
    setHidden(iconPause, !playing);
    dock?.classList.toggle("is-playing", playing);
    dockPlayBtn?.setAttribute("aria-pressed", String(playing));
    dockPlayBtn?.setAttribute(
      "aria-label",
      playing ? `Jeda lagu ${meta.audioTitle}` : `Putar lagu ${meta.audioTitle}`
    );
  };

  const setHint = (htmlText) => {
    if (heroHint) heroHint.innerHTML = htmlText;
  };

  const removeUnlockListeners = () => {
    if (!unlockBound) return;
    unlockBound = false;
    window.removeEventListener("pointerdown", onFirstGesture, true);
    window.removeEventListener("keydown", onFirstGesture, true);
    window.removeEventListener("touchstart", onFirstGesture, true);
  };

  const onFirstGesture = (e) => {
    if (dock?.contains(e.target)) {
      if (dockPlayBtn?.contains(e.target)) {
        removeUnlockListeners();
      }
      return;
    }
    removeUnlockListeners();
    if (!userPaused && audio?.paused) {
      tryPlay();
    }
  };

  const bindUnlockListeners = () => {
    if (unlockBound) return;
    unlockBound = true;
    window.addEventListener("pointerdown", onFirstGesture, true);
    window.addEventListener("keydown", onFirstGesture, true);
    window.addEventListener("touchstart", onFirstGesture, true);
  };

  const tryPlay = async ({ silentOnBlock = false } = {}) => {
    if (!audio) return;
    if (!loaded) {
      audio.src = meta.audioPath;
      loaded = true;
    }
    audio.volume = getTargetVolume();
    syncVolumeUi(audio.volume);
    try {
      await audio.play();
      removeUnlockListeners();
      setControlsEnabled(true);
      syncUi();
      setHint(
        duckedForVideo
          ? `${meta.audioTitle} · 30%`
          : `${meta.audioTitle} · ${meta.audioArtist}`
      );
    } catch (err) {
      syncUi();
      if (err?.name === "NotAllowedError") {
        setHint(`${meta.audioTitle} · ${meta.audioArtist}`);
        bindUnlockListeners();
        return;
      }
      if (!silentOnBlock) {
        setControlsEnabled(false);
        setHint("Audio belum dapat diputar.");
      }
    }
  };

  const togglePlay = () => {
    if (!audio) return;
    removeUnlockListeners();
    triggerPop(dockPlayBtn);
    if (!audio.paused) {
      userPaused = true;
      audio.pause();
      saveAudioState();
      syncUi();
      setHint("Lagu dijeda.");
    } else {
      userPaused = false;
      saveAudioState();
      tryPlay();
    }
  };

  let lastOrbPointerType = "mouse";
  const isTouchLike = () =>
    lastOrbPointerType === "touch" ||
    window.matchMedia("(hover: none)").matches ||
    window.innerWidth <= 640;

  dockPlayBtn?.addEventListener("pointerdown", (e) => {
    lastOrbPointerType = e.pointerType || "mouse";
  });

  dockPlayBtn?.addEventListener("click", () => {
    if (isTouchLike() && dock && !dock.classList.contains("is-expanded")) {
      dock.classList.add("is-expanded");
      if (audio?.paused) {
        togglePlay();
      } else {
        triggerPop(dockPlayBtn);
      }
      return;
    }
    togglePlay();
    if (lastOrbPointerType === "mouse") dockPlayBtn.blur();
  });

  dock?.addEventListener("pointerleave", () => {
    if (!isTouchLike() && !dock.classList.contains("is-interacting")) {
      dock.classList.remove("is-expanded");
    }
  });

  dockCollapseBtn?.addEventListener("click", () => {
    dock?.classList.remove("is-expanded", "is-interacting");
    if (document.activeElement && dock?.contains(document.activeElement)) {
      document.activeElement.blur();
    }
  });

  dock?.addEventListener("pointerdown", () => {
    if (!isTouchLike() || dock.classList.contains("is-expanded")) {
      dock.classList.add("is-interacting");
    }
  });

  window.addEventListener("pointerup", () => {
    dock?.classList.remove("is-interacting");
  });

  document.addEventListener("pointerdown", (e) => {
    if (!dock?.classList.contains("is-expanded")) return;
    if (!dock.contains(e.target)) {
      dock.classList.remove("is-expanded", "is-interacting");
    }
  });

  heroStartBtn?.addEventListener("click", () => {
    userPaused = false;
    removeUnlockListeners();
    triggerPop(dockPlayBtn);
    if (audio?.paused) tryPlay();
    if (typeof onHeroStart === "function") {
      onHeroStart();
    } else {
      document.getElementById("kenangan")?.scrollIntoView({ behavior: "smooth" });
    }
  });

  audio?.addEventListener("loadedmetadata", () => {
    setControlsEnabled(true);
    if (!resumeApplied && !usingLocalFile && Number.isFinite(audio.duration)) {
      if (pendingResumeTime < audio.duration - 0.5) {
        audio.currentTime = pendingResumeTime;
      }
      resumeApplied = true;
    }
    if (dockTime) {
      dockTime.textContent = formatTime(
        audio.currentTime > 0 ? audio.currentTime : audio.duration
      );
    }
  });

  audio?.addEventListener("timeupdate", () => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    if (dockSeek) {
      dockSeek.value = String(pct);
      dockSeek.style.setProperty("--range-pct", `${pct.toFixed(1)}%`);
    }
    if (dockTime) dockTime.textContent = formatTime(audio.currentTime);
    const wholeSec = Math.floor(audio.currentTime);
    if (wholeSec !== lastSavedSec) {
      lastSavedSec = wholeSec;
      saveAudioState();
    }
  });

  window.addEventListener("pagehide", saveAudioState);

  audio?.addEventListener("ended", () => {
    syncUi();
    setHint("Lagu selesai diputar.");
  });

  audio?.addEventListener("error", () => {
    if (!audio.getAttribute("src")) return;
    setControlsEnabled(false);
    syncUi();
    setHint(
      `File <code>${meta.audioPath}</code> belum tersedia. Klik <strong>Pilih MP3 lokal</strong> untuk memutar langsung di browser.`
    );
  });

  dockSeek?.addEventListener("input", () => {
    if (!audio || !Number.isFinite(audio.duration)) return;
    const pct = Number(dockSeek.value);
    dockSeek.style.setProperty("--range-pct", `${pct.toFixed(1)}%`);
    audio.currentTime = (pct / 100) * audio.duration;
  });

  dockVolume?.addEventListener("input", () => {
    if (!audio) return;
    const pct = Number(dockVolume.value);
    const vol = Math.max(0, Math.min(1, pct / 100));
    if (vol === 0) {
      audio.muted = true;
      audio.volume = 0;
    } else {
      userVolume = vol;
      audio.muted = false;
      audio.volume = getTargetVolume();
    }
    syncVolumeUi(audio.volume);
    saveAudioState();
  });

  dockMute?.addEventListener("click", () => {
    if (!audio) return;
    if (audio.muted || audio.volume <= 0.001) {
      audio.muted = false;
      if (userVolume <= 0) userVolume = BASE_VOLUME;
      audio.volume = getTargetVolume();
    } else {
      audio.muted = true;
    }
    syncVolumeUi(audio.volume);
    triggerPop(dockMute);
    saveAudioState();
    if (lastOrbPointerType === "mouse") dockMute.blur();
  });

  fileInput?.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      setHint("Format tidak didukung. Pilih file audio seperti .mp3, .m4a, atau .wav.");
      return;
    }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    audio.src = objectUrl;
    loaded = true;
    usingLocalFile = true;
    userPaused = false;
    if (dockTitle) dockTitle.textContent = file.name.replace(/\.[^.]+$/, "");
    if (dockSub) dockSub.textContent = "File lokal";
    tryPlay();
  });

  /* Smoothly duck background song volume to 30% while a video clip plays (never pause) */
  const duckForVideo = () => {
    if (!audio) return;
    duckedForVideo = true;
    const target = Math.min(userVolume, DUCK_VOLUME);
    gsap.to(audio, {
      volume: target,
      duration: 0.35,
      ease: "power2.out",
      overwrite: true,
      onUpdate: () => syncVolumeUi(audio.volume),
      onComplete: () => syncVolumeUi(target)
    });
    if (!audio.paused) {
      setHint(`${meta.audioTitle} · 30%`);
    }
  };

  const restoreFromVideo = () => {
    if (!audio || !duckedForVideo) return;
    duckedForVideo = false;
    const target = userVolume;
    gsap.to(audio, {
      volume: target,
      duration: 0.45,
      ease: "power2.out",
      overwrite: true,
      onUpdate: () => syncVolumeUi(audio.volume),
      onComplete: () => syncVolumeUi(target)
    });
    if (!audio.paused) {
      setHint(`${meta.audioTitle} · ${meta.audioArtist}`);
    }
  };

  /* Attempt immediate autoplay unless user previously paused on this session */
  if (!userPaused) {
    tryPlay({ silentOnBlock: true });
  } else {
    syncUi();
    setHint(`${meta.audioTitle} · ${meta.audioArtist}`);
  }

  const setStoryHidden = (hidden) => {
    if (!dock) return;
    const hide = Boolean(hidden);
    dock.classList.toggle("is-story-hidden", hide);
    if (hide) {
      dock.classList.remove("is-expanded", "is-interacting");
    }
  };

  return { duckForVideo, restoreFromVideo, setStoryHidden };
}
