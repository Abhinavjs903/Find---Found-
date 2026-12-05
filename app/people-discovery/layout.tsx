import { redirect } from "next/navigation";
import { AccountMenu } from "@/components/account-menu";
import { createClient } from "@/lib/supabase/server";

export default async function PeopleDiscoveryLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/people-discovery");

  const name = user.user_metadata?.full_name || user.user_metadata?.name;
  const avatarUrl = user.user_metadata?.avatar_url || user.user_metadata?.picture;

  return (
    <>
      <AccountMenu email={user.email ?? ""} name={name} avatarUrl={avatarUrl} />
      {children}
    </>
  );
}
