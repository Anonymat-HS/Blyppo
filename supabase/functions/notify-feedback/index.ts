import { serve } from "https://deno.land/std@0.224.0/http/server.ts"
import { handleFeedbackWebhook } from "../_shared/feedback-email.ts"

// Called by a Supabase Database Webhook on INSERT into public.feedback.
// --no-verify-jwt is required: the caller is Supabase, not a signed-in user.
serve((req) =>
  handleFeedbackWebhook(req, {
    webhookSecret: Deno.env.get("FEEDBACK_WEBHOOK_SECRET") ?? "",
    apiKey: Deno.env.get("RESEND_API_KEY") ?? "",
    from: Deno.env.get("FEEDBACK_FROM_EMAIL") ?? "",
    to: Deno.env.get("FEEDBACK_TO_EMAIL") ?? "",
  }),
)
