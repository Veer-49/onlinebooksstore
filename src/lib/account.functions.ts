import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const ADMIN_EMAIL = "veermomaya49@gmail.com";

export const syncAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: authData, error: authError } = await context.supabase.auth.getUser();
    const user = authData.user;

    if (authError || !user || user.id !== context.userId || !user.email) {
      throw new Error("Unable to load the signed-in account.");
    }

    const email = user.email;
    const metadata = user.user_metadata as { name?: string; phone?: string } | undefined;
    const { data: existingProfile, error: profileReadError } = await context.supabase
      .from("profiles")
      .select("id, name, email, phone")
      .eq("id", context.userId)
      .maybeSingle();

    if (profileReadError) throw profileReadError;

    const profileValues: {
      id: string;
      email: string;
      name: string;
      phone: string | null;
    } = {
      id: context.userId,
      email,
      name: existingProfile?.name || metadata?.name || email.split("@")[0] || "Reader",
      phone: existingProfile?.phone ?? metadata?.phone ?? null,
    };

    const { error: profileWriteError } = await context.supabase
      .from("profiles")
      .upsert(profileValues, { onConflict: "id" });

    if (profileWriteError) throw profileWriteError;

    if (email.toLowerCase() === ADMIN_EMAIL) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error: roleError } = await supabaseAdmin
        .from("user_roles")
        .upsert({ user_id: context.userId, role: "admin" }, { onConflict: "user_id,role" });

      if (roleError) throw roleError;
    }

    const { data: adminRole, error: roleReadError } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (roleReadError) throw roleReadError;

    return {
      profile: profileValues,
      isAdmin: adminRole?.role === "admin",
    };
  });