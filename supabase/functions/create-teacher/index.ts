// Supabase Edge Function: create-teacher
// Deploy with: supabase functions deploy create-teacher
// Requires Supabase project secrets: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

function isAllowedOrigin(origin: string) {
  if (!origin) return false;
  if (
    origin === 'https://www.kkacademy.pages.dev' ||
    origin === 'https://kkacademy.pages.dev' ||
    origin === 'http://localhost:3000' ||
    origin === 'http://127.0.0.1:3000'
  ) {
    return true;
  }
  return /^https:\/\/[a-z0-9-]+\.kkacademy\.pages\.dev$/i.test(origin);
}

function getCorsHeaders(req: Request) {
  const origin = req.headers.get('Origin') || '';
  const allowOrigin = isAllowedOrigin(origin) ? origin : 'https://www.kkacademy.pages.dev';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

Deno.serve(async (req) => {
  const origin = req.headers.get('Origin') || '';
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    if (origin && !isAllowedOrigin(origin)) {
      return new Response('Forbidden origin', { status: 403, headers: corsHeaders });
    }
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
      return new Response(
        JSON.stringify({ error: 'Missing Supabase environment variables on Edge Function.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const authHeader = req.headers.get('Authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Missing Authorization Bearer token.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 1. Verify caller identity using their JWT
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user: caller },
      error: callerError,
    } = await userClient.auth.getUser();

    if (callerError || !caller) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired session.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Verify caller is super_admin via Service Role client (fallback to userClient if needed)
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    let { data: callerProfile, error: profileErr } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', caller.id)
      .maybeSingle();

    if (!callerProfile) {
      const fallback = await userClient
        .from('profiles')
        .select('role')
        .eq('id', caller.id)
        .maybeSingle();
      if (fallback.data) {
        callerProfile = fallback.data;
        profileErr = null;
      } else if (!profileErr) {
        profileErr = fallback.error;
      }
    }

    if (profileErr || callerProfile?.role !== 'super_admin') {
      return new Response(
        JSON.stringify({ error: 'Forbidden: Administrator privileges required.' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Parse & strictly validate request body
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '').trim();
    const fullName = String(body.full_name || 'Faculty Member').trim().slice(0, 120);
    const ALLOWED_SECTIONS = new Set(['All', 'A', 'B']);
    type AssignmentItem = { class_id: string; section: string };
    const normalizedMap = new Map<string, AssignmentItem>();
    if (Array.isArray(body.assigned_classes)) {
      for (const item of body.assigned_classes) {
        if (typeof item === 'string') {
          const classId = item.trim().slice(0, 40);
          if (classId) normalizedMap.set(`${classId}::All`, { class_id: classId, section: 'All' });
        } else if (item && typeof item === 'object') {
          const classId = String((item as Record<string, unknown>).class_id || '').trim().slice(0, 40);
          const rawSection = String((item as Record<string, unknown>).section || 'All').trim() || 'All';
          const section = ALLOWED_SECTIONS.has(rawSection) ? rawSection : 'All';
          if (classId) normalizedMap.set(`${classId}::${section}`, { class_id: classId, section });
        }
      }
    }
    const assignedClasses: AssignmentItem[] = Array.from(normalizedMap.values());

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(
        JSON.stringify({ error: 'A valid teacher login email is required.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 4. Create or find existing Auth user (never allow modifying/demoting super_admin)
    let teacherUserId: string | null = null;
    const { data: existingProfile } = await adminClient
      .from('profiles')
      .select('id, role')
      .eq('email', email)
      .maybeSingle();

    if (existingProfile?.id) {
      if (existingProfile.role === 'super_admin') {
        return new Response(
          JSON.stringify({ error: 'Forbidden: Cannot modify or demote an administrator account.' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      teacherUserId = existingProfile.id;
      if (password && password.length >= 6) {
        const { error: updateAuthErr } = await adminClient.auth.admin.updateUserById(teacherUserId, {
          password,
          user_metadata: { full_name: fullName, role: 'teacher' },
        });
        if (updateAuthErr) {
          return new Response(
            JSON.stringify({ error: 'Failed to update teacher password.' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }
    } else {
      if (!password || password.length < 6) {
        return new Response(
          JSON.stringify({ error: 'Password must be at least 6 characters for new teacher accounts.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, role: 'teacher' },
      });
      if (createErr || !created?.user?.id) {
        return new Response(
          JSON.stringify({ error: 'Failed to create teacher account. The email may already be registered.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      teacherUserId = created.user.id;
    }

    // 5. Upsert profile as teacher
    const { error: upsertErr } = await adminClient.from('profiles').upsert(
      {
        id: teacherUserId,
        full_name: fullName,
        email,
        role: 'teacher',
      },
      { onConflict: 'id' }
    );

    if (upsertErr) {
      return new Response(
        JSON.stringify({ error: 'Failed to save teacher profile.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 6. Replace assigned classes in teacher_assignments (preserve previous on failure)
    const { data: previousRows } = await adminClient
      .from('teacher_assignments')
      .select('teacher_id, class_id, section')
      .eq('teacher_id', teacherUserId);

    await adminClient.from('teacher_assignments').delete().eq('teacher_id', teacherUserId);
    if (assignedClasses.length > 0) {
      const rows = assignedClasses.map((item) => ({
        teacher_id: teacherUserId,
        class_id: item.class_id,
        section: item.section || 'All',
      }));
      const { error: assignErr } = await adminClient.from('teacher_assignments').insert(rows);
      if (assignErr) {
        if (Array.isArray(previousRows) && previousRows.length > 0) {
          await adminClient.from('teacher_assignments').insert(previousRows);
        }
        return new Response(
          JSON.stringify({ error: 'Failed to save class assignments.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    return new Response(
      JSON.stringify({
        ok: true,
        userId: teacherUserId,
        email,
        assigned_classes: assignedClasses,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
