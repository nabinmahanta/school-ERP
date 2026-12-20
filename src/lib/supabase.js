/**
 * Lightweight, zero-dependency Supabase REST & Auth client.
 * Uses only public VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (protected by RLS).
 * Never place SUPABASE_SERVICE_ROLE_KEY in frontend code.
 */

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const SESSION_KEY = 'edusphere_supabase_session';

export function isSupabaseConfigured() {
  return Boolean(
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    /^https:\/\/.+/i.test(SUPABASE_URL) &&
    !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
    !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
  );
}

export function getSupabaseSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.expires_at && Date.now() > parsed.expires_at * 1000) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveSession(session) {
  try {
    if (!session) {
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function getHeaders(accessToken) {
  const token = accessToken || getSupabaseSession()?.access_token || SUPABASE_ANON_KEY;
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function supabaseSignIn(email, password) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured.');
  }
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error_description || data.msg || 'Invalid email or password.');
  }

  const session = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: data.expires_at || Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
    user: data.user,
  };
  saveSession(session);

  let role = data.user?.app_metadata?.role || data.user?.user_metadata?.role || 'student';
  const profileRes = await fetch(
    `${SUPABASE_URL}/rest/v1/profiles?id=eq.${encodeURIComponent(data.user.id)}&select=role,full_name`,
    { headers: getHeaders(data.access_token) }
  );
  if (profileRes.ok) {
    const rows = await profileRes.json();
    if (rows?.[0]?.role) {
      role = rows[0].role;
    } else {
      throw new Error('Account profile not found. Please contact your school administrator.');
    }
  } else {
    throw new Error('Unable to verify account permissions right now. Please try again.');
  }

  saveSession({ ...session, role });
  return { session: { ...session, role }, user: data.user, role };
}

export async function supabaseSignOut() {
  const session = getSupabaseSession();
  saveSession(null);
  if (!isSupabaseConfigured() || !session?.access_token) return;
  try {
    await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
      method: 'POST',
      headers: getHeaders(session.access_token),
    });
  } catch {
    // Best-effort signout
  }
}

export async function supabaseSelect(table, query = 'select=*') {
  if (!isSupabaseConfigured()) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}?${query}`, {
    headers: getHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Supabase read failed (${res.status})`);
  }
  return res.json();
}

export async function supabaseInsert(table, payload) {
  if (!isSupabaseConfigured()) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}`, {
    method: 'POST',
    headers: {
      ...getHeaders(),
      Prefer: 'return=representation',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Supabase insert failed (${res.status})`);
  }
  return res.json();
}

export async function supabaseUpsert(table, payload, onConflict) {
  if (!isSupabaseConfigured()) return null;
  const query = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}${query}`, {
    method: 'POST',
    headers: {
      ...getHeaders(),
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Supabase upsert failed (${res.status})`);
  }
  return res.json();
}

export async function supabaseUpdate(table, matchQuery, payload) {
  if (!isSupabaseConfigured()) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}?${matchQuery}`, {
    method: 'PATCH',
    headers: {
      ...getHeaders(),
      Prefer: 'return=representation',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Supabase update failed (${res.status})`);
  }
  return res.json();
}

export async function supabaseDelete(table, matchQuery) {
  if (!isSupabaseConfigured()) return null;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}?${matchQuery}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!res.ok) {
    throw new Error(`Supabase delete failed (${res.status})`);
  }
  return true;
}

export async function createTeacherSupabaseAccount({ email, password, full_name, assigned_classes = [] }) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured.');
  }
  const session = getSupabaseSession();
  if (!session?.access_token) {
    throw new Error('Administrator must be signed in via Supabase Auth first.');
  }
  const res = await fetch(`${SUPABASE_URL}/functions/v1/create-teacher`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ email, password, full_name, assigned_classes }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Edge Function failed (${res.status})`);
  }
  return data;
}

export async function fetchMyAssignedClasses() {
  if (!isSupabaseConfigured()) return [];
  const session = getSupabaseSession();
  if (!session?.user?.id) return [];
  const rows = await supabaseSelect(
    'teacher_assignments',
    `select=class_id,section&teacher_id=eq.${encodeURIComponent(session.user.id)}`
  ).catch(() => null);
  return Array.isArray(rows)
    ? rows
        .filter((r) => r?.class_id)
        .map((r) => ({ class_id: r.class_id, section: r.section || 'All' }))
    : [];
}
