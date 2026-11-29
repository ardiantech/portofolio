import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./config";

let cachedClient: SupabaseClient | null = null;

/**
 * Client anonim tanpa sesi, dipakai untuk membaca data publik (RLS: published = true).
 * Mengembalikan null bila env Supabase belum diisi agar situs bisa fallback ke data statis.
 */
export function getSupabasePublicClient(): SupabaseClient | null {
  const { url, anonKey, configured } = getSupabaseEnv();

  if (!configured || !url || !anonKey) return null;

  if (!cachedClient) {
    cachedClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  return cachedClient;
}