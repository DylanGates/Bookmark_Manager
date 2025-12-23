"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { profiles } from "@/server/db/schema";

export async function signIn(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    redirect("/auth/signin?error=invalid");
  }

  redirect("/");
}

export async function signUp(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    redirect("/auth/signin?error=signup");
  }

  // Create profile for the new user
  if (data.user) {
    try {
      await db.insert(profiles).values({
        id: data.user.id,
        email: data.user.email!,
      });
    } catch (profileError) {
      console.error("Error creating profile:", profileError);
      // Don't fail signup if profile creation fails
    }
  }

  redirect("/auth/signin?success=true");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/auth/signin");
}
