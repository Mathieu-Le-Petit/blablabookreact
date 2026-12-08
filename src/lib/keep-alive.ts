// Supabase pauses free projects after 7 days without database activity.
// A daily Cloudflare cron calls this to run one real query and keep the
// project awake. keep_alive() is defined in supabase/migrations/0004.
export async function pingDatabase(
  supabaseUrl: string | undefined,
  apiKey: string | undefined,
  fetchFn: typeof fetch = fetch
): Promise<void> {
  if (!supabaseUrl || !apiKey) {
    throw new Error('Supabase URL or key missing: cannot ping the database');
  }

  const response = await fetchFn(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/keep_alive`, {
    method: 'POST',
    headers: { apikey: apiKey, 'Content-Type': 'application/json' },
    body: '{}',
  });

  if (!response.ok) {
    throw new Error(`Supabase keep-alive failed with status ${response.status}`);
  }
}
