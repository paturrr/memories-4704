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

export async function fetchRemoteNotes(limit = 100) {
  if (!isRemoteNotesEnabled()) return [];
  const endpoint = `${SUPABASE_URL}/rest/v1/notes?select=id,sender,role,message,promise,created_at&order=created_at.desc&limit=${limit}`;
  const res = await fetch(endpoint, {
    headers: { apikey: SUPABASE_KEY }
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const rows = await res.json();
  return Array.isArray(rows) ? rows.map(normalizeNote) : [];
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
