import { MEMORIES_DATA } from "./data/memories.js";
import { createAudioController } from "./modules/audio.js";
import { initMotion } from "./modules/motion.js";
import {
  escapeHtml,
  initDialogLightDismiss,
  initThemeToggle,
  initMobileMenu,
  attachImgFallback,
  initPageTransitions,
  shareItem,
  showToast,
  hydrateSocialLinks
} from "./modules/shell.js";

const DISCORD_CHANNELS = {
  opening: [
    { name: "welcome", type: "text" },
    { name: "rules", type: "rules" },
    { name: "pengumuman", type: "announce" },
    { name: "susunan-04", type: "text" },
    { name: "jadwal-04", type: "text" },
    { name: "pick-roles", type: "text", badge: "Ambil role", highlight: true },
    { name: "server-link", type: "text" }
  ],
  chatting: [
    { name: "chat", type: "text" },
    { name: "source-code", type: "text" },
    { name: "gaming-chat", type: "text" },
    { name: "robertify-music", type: "text" },
    { name: "bot-music", type: "text" },
    { name: "info-tugas", type: "text" },
    { name: "social-media", type: "text" },
    { name: "file-tugas", type: "forum" },
    { name: "kritik-saran", type: "text" }
  ],
  voice: [
    { name: "Podcast Stage", type: "stage" },
    { name: "Kebut Tugas", type: "voice" },
    { name: "Ngobrol Santuy 1", type: "voice" },
    { name: "KELAS MALAM", type: "voice" },
    { name: "Ngobrol Santuy 2", type: "voice" },
    { name: "Bucin 2", type: "voice", limit: "maks 2" },
    { name: "Nobar Santuy", type: "voice" },
    { name: "music", type: "voice" },
    { name: "Diskusi Kelas", type: "voice" },
    { name: "Valorant 1", type: "voice" },
    { name: "Valorant 2", type: "voice" },
    { name: "MOLE 1", type: "voice" },
    { name: "MOLE 2", type: "voice" },
    { name: "Roblox", type: "voice" },
    { name: "Minecraft", type: "voice" },
    { name: "Bucin 1", type: "voice", limit: "maks 2" },
    { name: "AFK/SLEEP", type: "voice", limit: "maks 1" },
    { name: "Private", type: "voice" }
  ]
};

const CHANNEL_ICON = (type) => {
  if (type === "voice") {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  }
  if (type === "stage") {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14"/></svg>`;
  }
  if (type === "announce") {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`;
  }
  if (type === "forum") {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
  }
  if (type === "rules") {
    return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`;
  }
  return `<span class="dc-hash" aria-hidden="true">#</span>`;
};

let motionCtrl = null;

initDialogLightDismiss();
initThemeToggle(() => motionCtrl);
initMobileMenu();
initPageTransitions(() => motionCtrl);
hydrateSocialLinks(MEMORIES_DATA.meta.socials);
createAudioController(MEMORIES_DATA.meta);

const { instagram, discord } = MEMORIES_DATA.meta.socials;

const copyText = async (text, okMsg) => {
  try {
    await navigator.clipboard.writeText(text);
    showToast(okMsg);
  } catch {
    showToast("Gagal menyalin tautan.");
  }
};

document.getElementById("share-community-btn")?.addEventListener("click", () => {
  shareItem({
    title: "Komunitas SI-47-04",
    text: "Discord server dan akun Instagram kelas SI-47-04.",
    url: window.location.href
  });
});

document.getElementById("copy-discord-btn")?.addEventListener("click", () => {
  copyText(discord.url, "Invite Discord disalin!");
});

document.getElementById("copy-ig-btn")?.addEventListener("click", () => {
  copyText(instagram.url, "Link @sisfour.47 disalin!");
});

/* Discord Channel Map Tabs */
const channelListEl = document.getElementById("discord-channel-list");
const tabButtons = document.querySelectorAll("[data-dc-tab]");

const renderDiscordChannels = (tabKey) => {
  if (!channelListEl) return;
  const list = DISCORD_CHANNELS[tabKey] || DISCORD_CHANNELS.chatting;
  tabButtons.forEach((btn) => {
    btn.setAttribute("aria-selected", String(btn.dataset.dcTab === tabKey));
  });
  channelListEl.innerHTML = list
    .map(
      (ch) => `
      <a class="dc-channel-row${ch.highlight ? " is-highlight" : ""}" href="${escapeHtml(discord.url)}" target="_blank" rel="noopener noreferrer">
        <span class="dc-ch-icon">${CHANNEL_ICON(ch.type)}</span>
        <span class="dc-ch-name">${escapeHtml(ch.name)}</span>
        ${ch.badge ? `<span class="dc-role-badge">${escapeHtml(ch.badge)}</span>` : ""}
        ${ch.limit ? `<span class="dc-slot-tag">${escapeHtml(ch.limit)}</span>` : ""}
      </a>
    `
    )
    .join("");
};

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => renderDiscordChannels(btn.dataset.dcTab));
});
renderDiscordChannels("chatting");

/* Lazy-mount official Discord Widget iframe only when user expands */
const widgetDetails = document.getElementById("discord-widget-details");
const widgetSlot = document.getElementById("discord-widget-slot");

const getWidgetUrl = () => {
  const theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  return `https://discord.com/widget?id=${discord.serverId}&theme=${theme}`;
};

const syncWidgetTheme = () => {
  const frame = document.getElementById("discord-widget-frame");
  if (!frame || !discord.serverId) return;
  const nextSrc = getWidgetUrl();
  if (frame.getAttribute("src") !== nextSrc) {
    frame.setAttribute("src", nextSrc);
  }
};

widgetDetails?.addEventListener("toggle", () => {
  if (!widgetDetails.open || !widgetSlot) return;
  if (!document.getElementById("discord-widget-frame")) {
    const iframe = document.createElement("iframe");
    iframe.id = "discord-widget-frame";
    iframe.title = "Widget Server Discord SI-47-04";
    iframe.src = getWidgetUrl();
    iframe.width = "350";
    iframe.height = "440";
    iframe.setAttribute("allowtransparency", "true");
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("sandbox", "allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts");
    widgetSlot.appendChild(iframe);
  } else {
    syncWidgetTheme();
  }
});

new MutationObserver(syncWidgetTheme).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-theme"]
});

/* Live Discord server name, real icon & member/online counts (CORS-safe Invite API) */
const serverNameEl = document.getElementById("discord-server-name");
const serverIconEl = document.getElementById("discord-server-icon");
const liveTextEl = document.getElementById("discord-live-text");

const fetchDiscordStats = async () => {
  const inviteUrl = `https://discord.com/api/v10/invites/${discord.inviteCode}?with_counts=true`;
  let inviteData = null;
  try {
    const res = await fetch(inviteUrl);
    if (res.ok) inviteData = await res.json();
  } catch {
    inviteData = null;
  }

  const guild = inviteData?.guild;
  if (serverNameEl && guild?.name) serverNameEl.textContent = guild.name;

  if (serverIconEl && guild?.id && guild?.icon) {
    serverIconEl.addEventListener(
      "error",
      () => {
        serverIconEl.src = "./assets/logo-4704.webp";
      },
      { once: true }
    );
    serverIconEl.src = `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.webp?size=128`;
  }

  const online =
    typeof inviteData?.approximate_presence_count === "number"
      ? inviteData.approximate_presence_count
      : null;
  const total =
    typeof inviteData?.approximate_member_count === "number"
      ? inviteData.approximate_member_count
      : null;

  if (!liveTextEl) return;
  if (online !== null && total !== null) {
    liveTextEl.textContent = `${online} online · ${total} anggota`;
  } else if (online !== null) {
    liveTextEl.textContent = `${online} online`;
  } else if (total !== null) {
    liveTextEl.textContent = `${total} anggota`;
  } else {
    liveTextEl.textContent = "Server aktif";
  }
};
fetchDiscordStats();

/* Render Instagram Highlight Rings */
const highlightsEl = document.getElementById("ig-highlights");
if (highlightsEl && Array.isArray(MEMORIES_DATA.highlights)) {
  highlightsEl.innerHTML = MEMORIES_DATA.highlights
    .map(
      (h) => `
      <a class="ig-highlight-item" href="./gallery.html?filter=${encodeURIComponent(h.filter)}">
        <span class="ig-highlight-ring">
          <img src="${escapeHtml(h.thumb)}" width="68" height="68" alt="Highlight ${escapeHtml(h.label)}" loading="lazy">
        </span>
        <span class="ig-highlight-label">${escapeHtml(h.label)}</span>
      </a>
    `
    )
    .join("");
  attachImgFallback(highlightsEl);
}

/* QR Preview Modal */
const qrDialog = document.getElementById("qr-dialog");
const qrTitleEl = document.getElementById("qr-dialog-title");
const qrImgEl = document.getElementById("qr-dialog-img");
const qrUrlEl = document.getElementById("qr-dialog-url");
const qrDownloadEl = document.getElementById("qr-dialog-download");

const openQrDialog = ({ title, src, url, filename, alt }) => {
  if (!qrDialog) return;
  if (qrTitleEl) qrTitleEl.textContent = title;
  if (qrImgEl) {
    qrImgEl.src = src;
    qrImgEl.alt = alt;
  }
  if (qrUrlEl) qrUrlEl.textContent = url;
  if (qrDownloadEl) {
    qrDownloadEl.href = src;
    qrDownloadEl.download = filename;
  }
  qrDialog.showModal();
};

document.getElementById("open-ig-qr-btn")?.addEventListener("click", () => {
  openQrDialog({
    title: "QR Instagram @sisfour.47",
    src: instagram.qr,
    url: instagram.url,
    filename: "qr-instagram-sisfour47.svg",
    alt: "Kode QR Instagram @sisfour.47"
  });
});

document.getElementById("open-discord-qr-btn")?.addEventListener("click", () => {
  openQrDialog({
    title: "QR Discord SI-47-04",
    src: discord.qr,
    url: discord.url,
    filename: "qr-discord-si4704.svg",
    alt: "Kode QR invite Discord SI-47-04"
  });
});

motionCtrl = initMotion();
