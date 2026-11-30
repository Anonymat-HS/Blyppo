import { supabase } from "@/lib/supabase/client"

/** One browser/device push subscription, as stored in `push_subscriptions`. */
export interface PushSubscriptionRow {
  endpoint: string
  p256dh: string
  auth: string
  user_agent: string
}

/** Stores (or refreshes) this device's subscription. Throws if it could not be saved. */
export async function savePushSubscription(row: PushSubscriptionRow): Promise<void> {
  // shortcut: a browser shared by two accounts keeps the first account's row until it opts out.
  const { error } = await supabase
    .from("push_subscriptions")
    .upsert(row, { onConflict: "endpoint" })
  if (error) throw new Error(error.message)
}

/** Forgets this device so the sender stops targeting it. Throws if it could not be removed. */
export async function deletePushSubscription(endpoint: string): Promise<void> {
  const { error } = await supabase
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", endpoint)
  if (error) throw new Error(error.message)
}

/** True when the endpoint is stored for the signed-in user. Throws if the check failed. */
export async function isPushSubscriptionSaved(endpoint: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("push_subscriptions")
    .select("id")
    .eq("endpoint", endpoint)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data !== null
}
