import { supabase } from './supabase';

export const MAX_HEARTS = 3
const REFILL_MS = 30 * 60 * 1000 // 30 MIN

export function currentHearts (hearts: number, updatedAt: string){
  const start = new Date(updatedAt).getTime()
  const elapsed = Date.now() - start
  const refills = Math.floor(elapsed / REFILL_MS)
  const now = Math.min(MAX_HEARTS, hearts + refills)
  return {
    hearts: now,
    clockStart: start + refills * REFILL_MS,
    nextInMs: now >= MAX_HEARTS ? 0 : REFILL_MS - (elapsed % REFILL_MS),
  }
}

export async function loseHeart(): Promise<number> {
  const { data, error } = await supabase.rpc('lose_heart');
  if (error) { console.log('lose_heart failed', error.message); return MAX_HEARTS; }
  return data as number;
}
export async function getHearts(): Promise<number> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return MAX_HEARTS

  const { data: p } = await supabase
    .from('profiles')
    .select('hearts, hearts_updated_at, is_admin')
    .eq('id', user.id)
    .single()
  if (!p || p.is_admin) return MAX_HEARTS

  return currentHearts(p.hearts, p.hearts_updated_at).hearts
}