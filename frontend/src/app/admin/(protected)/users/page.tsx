"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InputField } from "@/components/ui/InputField";
import { PageHeading } from "@/components/admin/PageHeading";
import { useToast } from "@/components/ui/ToastProvider";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/api_client";
import { authService } from "@/services/auth.service";

export default function AdminUsersPage() {
  const router = useRouter();
  const toast = useToast();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user && user.role !== "SUPER_ADMIN") router.replace("/admin");
  }, [router, user]);

  if (!user || user.role !== "SUPER_ADMIN") return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    try {
      await authService.registerAdmin({
        name: name.trim(),
        email: email.trim(),
        password,
        role: "MANAGER",
      });
      setName("");
      setEmail("");
      setPassword("");
      toast.success("Akun manager berhasil dibuat.");
    } catch (reason: unknown) {
      toast.error(getApiErrorMessage(reason));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <PageHeading
        title="Tambah akun manager"
        description="Manager dapat mengelola operasi dan pesanan. Hanya superadmin yang dapat membuat akun."
      />
      <Card className="max-w-2xl">
        <form className="grid gap-4" onSubmit={(event) => void submit(event)}>
          <InputField label="Nama" required minLength={2} value={name} onChange={(event) => setName(event.target.value)} />
          <InputField label="Email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <InputField
            label="Password sementara"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <p className="-mt-3 text-xs text-text-muted">
            Minimal 8 karakter, dengan huruf besar, huruf kecil, dan angka atau simbol.
          </p>
          <Button type="submit" isLoading={isSaving}>Buat akun manager</Button>
        </form>
      </Card>
    </>
  );
}
