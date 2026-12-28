import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut, updateProfile } from "./actions";

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims) redirect("/login");

  const userId = claimsData.claims.sub as string;
  const email = typeof claimsData.claims.email === "string" ? claimsData.claims.email : "";
  const { data: profile } = await supabase.from("profiles")
    .select("display_name, preferred_timezone")
    .eq("id", userId)
    .maybeSingle();
  const params = await searchParams;

  return (
    <main className="auth-shell">
      <Link href="/" className="back-link">← EarthSystem AI dashboard</Link>
      <section className="auth-card account-card">
        <p className="eyebrow">RESEARCH ACCOUNT</p>
        <h1>Your profile</h1>
        <p className="auth-copy">Your account details and research preferences.</p>
        <div className="identity-row"><span>Email</span><strong>{email}</strong></div>
        <form action={updateProfile} className="auth-form">
          <label htmlFor="display_name">Display name</label>
          <input id="display_name" name="display_name" maxLength={100} defaultValue={profile?.display_name ?? ""} placeholder="Your name" />
          <label htmlFor="preferred_timezone">Preferred timezone</label>
          <select id="preferred_timezone" name="preferred_timezone" defaultValue={profile?.preferred_timezone ?? "Asia/Kolkata"}>
            <option value="Asia/Kolkata">India Standard Time (Asia/Kolkata)</option>
            <option value="UTC">UTC</option>
          </select>
          <button type="submit">Save profile</button>
        </form>
        {params.saved && <p className="form-message" role="status">Profile saved.</p>}
        {params.error && <p className="form-message" role="alert">Could not save the profile. Please retry.</p>}
        <form action={signOut}><button className="secondary-button" type="submit">Sign out</button></form>
      </section>
    </main>
  );
}
