"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createClient } from "@/lib/supabase/client";

function LoginForm({ siteName }: { siteName: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError("帳號或密碼錯誤");
      setLoading(false);
      return;
    }

    const redirectTo = searchParams.get("redirectTo") || "/admin";
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <Container className="flex min-h-screen max-w-sm flex-col justify-center py-10">
      <h1 className="mb-1 text-center text-lg font-medium tracking-[0.08em] text-foreground">
        {siteName}
      </h1>
      <p className="mb-6 text-center text-sm text-muted-foreground">管理後台登入</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm text-foreground">
            Email
          </label>
          <Input
            id="email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm text-foreground">
            密碼
          </label>
          <Input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {error && <p className="text-sm text-accent">{error}</p>}
        <Button type="submit" disabled={loading} className="mt-2">
          {loading ? "登入中..." : "登入"}
        </Button>
      </form>
    </Container>
  );
}

export function AdminLoginForm({ siteName }: { siteName: string }) {
  return (
    <Suspense fallback={null}>
      <LoginForm siteName={siteName} />
    </Suspense>
  );
}
