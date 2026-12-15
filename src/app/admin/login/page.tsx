"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Heading, Text, TextInput } from "@/components/astryx";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@bkkbytuktuk.com");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: { message?: string } };
      if (!res.ok) throw new Error(data.error?.message ?? "Login failed");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f4f0] px-4 py-12">
      <div className="w-full max-w-md">
        <Card padding={6} variant="default" elevation="med">
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="flex items-center gap-3">
              <Image
                src="/logos/bkk-logo.svg"
                alt="BKK by TukTuk"
                width={40}
                height={40}
                className="h-10 w-10 rounded-lg"
              />
              <div>
                <Heading level={1} weight="bold" className="!text-xl">
                  BKK Admin
                </Heading>
                <Text size="sm" color="secondary">
                  Website CMS &amp; Operations
                </Text>
              </div>
            </div>

            <TextInput
              label="Admin email"
              type="email"
              size="lg"
              width="100%"
              isRequired
              value={email}
              onChange={setEmail}
            />

            <TextInput
              label="Password"
              type="password"
              size="lg"
              width="100%"
              isRequired
              placeholder="Enter your password"
              value={password}
              onChange={setPassword}
            />

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            <Button
              label={busy ? "Signing in…" : "Sign in to Admin"}
              type="submit"
              variant="primary"
              size="lg"
              width="100%"
              isLoading={busy}
              isDisabled={busy}
            />

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-stone-600">
              <p className="font-semibold text-stone-800">Seeded Role Accounts</p>
              <p className="mt-1">Super Admin: admin@bkkbytuktuk.com</p>
              <p>Content Manager: content@bkkbytuktuk.com</p>
              <p>Booking Manager: bookings@bkkbytuktuk.com</p>
              <p>Reviewer: reviews@bkkbytuktuk.com</p>
            </div>
          </form>
        </Card>
      </div>
    </main>
  );
}
