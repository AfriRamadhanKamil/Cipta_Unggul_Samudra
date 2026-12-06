"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InputField } from "@/components/ui/InputField";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api_client";
import { useToast } from "@/components/ui/ToastProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const emailError =
    emailTouched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? "Masukkan alamat email yang valid."
      : undefined;
  const passwordError =
    passwordTouched && !password ? "Password wajib diisi." : undefined;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailTouched(true);
    setPasswordTouched(true);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password) return;
    setIsSubmitting(true);
    setServerError("");
    try {
      await login({ email: email.trim(), password });
      toast.success("Login berhasil.");
      router.replace("/admin/orders");
    } catch (reason: unknown) {
      const message = getApiErrorMessage(reason);
      setServerError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-[calc(100vh-2rem)] place-items-center bg-surface-muted px-4 py-8">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <Link
          href="/"
          className="mb-8 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-text-muted hover:text-brand-primary"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          Kembali ke website
        </Link>
        <div className="mb-6 grid size-12 place-items-center rounded-xl bg-brand-accent text-brand-primary">
          <KeyRound aria-hidden="true" />
        </div>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-status-warning">
          Area administrator
        </p>
        <h1 className="mt-2 text-3xl font-bold text-brand-primary">Masuk dashboard</h1>
        <p className="mt-2 text-text-muted">
          Gunakan akun admin Cipta Unggul untuk mengelola layanan.
        </p>
        <form className="mt-7 grid gap-5" onSubmit={handleSubmit} noValidate>
          <InputField
            label="Email"
            type="email"
            name="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            onBlur={() => setEmailTouched(true)}
            error={emailError}
          />
          <InputField
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            onBlur={() => setPasswordTouched(true)}
            error={passwordError}
          />
          {serverError && (
            <p role="alert" className="rounded-lg bg-status-danger-soft p-3 text-sm text-status-danger">
              {serverError}
            </p>
          )}
          <Button type="submit" isLoading={isSubmitting} className="w-full">
            {isSubmitting ? "Memproses..." : "Masuk"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
