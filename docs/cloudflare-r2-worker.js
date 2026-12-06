/**
 * Cloudflare Worker for Secure R2 Photo Uploads (EduSphere ERP)
 *
 * Setup in Cloudflare Dashboard -> Workers & Pages:
 * 1. Bind your R2 Bucket as `SCHOOL_BUCKET`.
 * 2. Add Worker Environment Variables (Secrets):
 *    - SUPABASE_URL: https://YOUR_PROJECT_ID.supabase.co
 *    - SUPABASE_ANON_KEY: your Supabase anon key
 *    - ALLOWED_ORIGIN: https://YOUR_PROJECT.pages.dev (your Cloudflare Pages URL)
 *    - R2_PUBLIC_BASE_URL: https://pub-xxxx.r2.dev (or your custom R2 domain)
 */

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SIZE_BYTES = 500 * 1024; // 500 KB max after client-side WebP optimization

function corsHeaders(origin, allowedOrigin) {
  const allow = origin && (!allowedOrigin || origin === allowedOrigin) ? origin : allowedOrigin || '*';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(origin, env.ALLOWED_ORIGIN);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }

    // 1. Verify Supabase JWT token so anonymous users cannot spam your R2 bucket
    const authHeader = request.headers.get('Authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers });
    }

    const authCheck = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: env.SUPABASE_ANON_KEY,
        Authorization: authHeader,
      },
    });
    if (!authCheck.ok) {
      return new Response(JSON.stringify({ error: 'Invalid or expired session' }), { status: 401, headers });
    }

    // 2. Validate uploaded image file
    const formData = await request.formData();
    const file = formData.get('file');
    const rawFolder = String(formData.get('folder') || 'students');
    const folder = rawFolder.replace(/[^a-z0-9_-]/gi, '') || 'students';

    if (!file || typeof file === 'string') {
      return new Response(JSON.stringify({ error: 'No file provided' }), { status: 400, headers });
    }
    if (!ALLOWED_MIME.has(file.type)) {
      return new Response(JSON.stringify({ error: 'Only JPG, PNG, or WebP allowed' }), { status: 400, headers });
    }
    if (file.size > MAX_SIZE_BYTES) {
      return new Response(JSON.stringify({ error: 'File exceeds 500 KB limit' }), { status: 400, headers });
    }

    // 3. Upload to R2 Bucket
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/jpeg' ? 'jpg' : 'webp';
    const key = `${folder}/${crypto.randomUUID()}.${ext}`;
    await env.SCHOOL_BUCKET.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type },
    });

    const publicBase = (env.R2_PUBLIC_BASE_URL || '').replace(/\/+$/, '');
    return new Response(JSON.stringify({ url: `${publicBase}/${key}`, key }), {
      status: 200,
      headers: { ...headers, 'Content-Type': 'application/json' },
    });
  },
};
