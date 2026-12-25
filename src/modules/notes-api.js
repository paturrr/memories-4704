const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";

const normalizeNote = (row) => ({
  id: String(row.id),
  sender: row.sender || "SI-47-04",
  role: row.role || "",
  message: row.message || "",
  promise: row.promise || "",
  createdAt: row.created_at || "",
  source: "remote"
});

export const isRemoteNotesEnabled = () => Boolean(SUPABASE_URL && SUPABASE_KEY);

export async function fetchRemoteNotesPage({ limit = 6, offset = 0 } = {}) {
  if (!isRemoteNotesEnabled()) {
    return { items: [], total: 0, hasMore: false };
  }
  const endpoint = `${SUPABASE_URL}/rest/v1/notes?select=id,sender,role,message,promise,created_at&order=created_at.desc,id.desc&limit=${limit}&offset=${offset}`;
  const res = await fetch(endpoint, {
    headers: {
      apikey: SUPABASE_KEY,
      Prefer: "count=exact"
    }
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const rows = await res.json();
  const items = Array.isArray(rows) ? rows.map(normalizeNote) : [];
  const range = res.headers.get("Content-Range") || "";
  const match = /\/(\d+)$/.exec(range);
  const total = match ? Number(match[1]) : null;
  const hasMore = total !== null ? offset + items.length < total : items.length === limit;
  return { items, total, hasMore };
}

export async function createRemoteNote({ sender, role = "", message, promise = "" }) {
  if (!isRemoteNotesEnabled()) {
    throw new Error("Supabase belum dikonfigurasi.");
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/notes`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: JSON.stringify({ sender, role, message, promise })
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const rows = await res.json();
  if (!Array.isArray(rows) || !rows[0]) {
    throw new Error("Respon kosong dari server.");
  }
  return normalizeNote(rows[0]);
}
