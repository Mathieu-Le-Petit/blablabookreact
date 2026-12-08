import { describe, expect, it, vi } from 'vitest';
import { pingDatabase } from './keep-alive';

describe('pingDatabase', () => {
  it('calls the keep_alive function through the Data API with the public key', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response('1', { status: 200 }));

    await pingDatabase('https://abc.supabase.co/', 'public-key', fetchFn);

    expect(fetchFn).toHaveBeenCalledWith('https://abc.supabase.co/rest/v1/rpc/keep_alive', {
      method: 'POST',
      headers: { apikey: 'public-key', 'Content-Type': 'application/json' },
      body: '{}',
    });
  });

  it('throws when Supabase answers with an error, so the cron run shows as failed', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response('paused', { status: 540 }));

    await expect(pingDatabase('https://abc.supabase.co', 'public-key', fetchFn)).rejects.toThrow(
      'Supabase keep-alive failed with status 540'
    );
  });

  it('throws when the Supabase settings are missing', async () => {
    await expect(pingDatabase(undefined, 'public-key', vi.fn())).rejects.toThrow(
      'Supabase URL or key missing'
    );
  });
});
