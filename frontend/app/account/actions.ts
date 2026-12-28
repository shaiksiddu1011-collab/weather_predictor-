"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(formData: FormData) {
  const displayName = String(formData.get("display_name") ?? "").trim();
  const timezone = String(formData.get("preferred_timezone") ?? "Asia/Kolkata").trim();
  if (displayName.length > 100 || timezone.length > 80) {
    redirect("/account?error=invalid_profile");
  }

  const supabase = await createClient();
  const { data, error: claimsError } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (claimsError || !userId) redirect("/login");

  const { error } = await supabase.from("profiles").update({
    display_name: displayName || null,
    preferred_timezone: timezone || "Asia/Kolkata",
    updated_at: new Date().toISOString(),
  }).eq("id", userId);

  if (error) redirect("/account?error=profile_update_failed");
  redirect("/account?saved=1");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
