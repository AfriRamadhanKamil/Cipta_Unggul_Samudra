"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Boxes,
  Building2,
  FileImage,
  HelpCircle,
  LogOut,
  Menu,
  PackageCheck,
  Phone,
  UserPlus,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/ToastProvider";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";

const navigation: Array<{
  href: string;
  label: string;
  icon: typeof PackageCheck;
  superAdminOnly?: boolean;
  adminOnly?: boolean;
}> = [
  { href: "/admin/orders", label: "Pesanan Masuk", icon: PackageCheck },
  { href: "/admin/units", label: "Katalog Unit", icon: Boxes },
  { href: "/admin/areas", label: "Wilayah & Cabang", icon: Building2 },
  { href: "/admin/contents", label: "Dokumentasi & Logo", icon: FileImage },
  { href: "/admin/faqs", label: "FAQ", icon: HelpCircle },
  { href: "/admin/wa-bot", label: "Nomor WhatsApp", icon: Phone, adminOnly: true },
  { href: "/admin/users", label: "Tambah akun", icon: UserPlus, superAdminOnly: true },
];

export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isInitializing, initializationError, initialize, logout } = useAuth();
  const toast = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (!isInitializing && !initializationError && !user) {
      router.replace("/admin/login");
    }
  }, [initializationError, isInitializing, router, user]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success("Anda sudah keluar.");
      router.replace("/admin/login");
    } catch {
      toast.error("Logout gagal. Silakan coba lagi.");
    } finally {
      setIsLoggingOut(false);
      setLogoutDialogOpen(false);
    }
  }

  if (isInitializing) {
    return (
      <main className="grid min-h-screen gap-6 bg-surface-muted p-6 lg:grid-cols-[16rem_1fr]">
        <Skeleton className="hidden min-h-[80vh] lg:block" />
        <div className="grid content-start gap-4">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </main>
    );
  }

  if (initializationError) {
    return (
      <main className="grid min-h-screen place-items-center bg-surface-muted p-4">
        <div className="w-full max-w-xl">
          <ErrorState message={initializationError} onRetry={() => void initialize()} />
        </div>
      </main>
    );
  }

  if (!user) {
    return <main className="grid min-h-screen place-items-center text-text-muted">Mengalihkan ke login…</main>;
  }

  return (
    <div className="min-h-screen bg-surface-muted lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-brand-primary/50 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-brand-primary p-4 text-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-auto lg:translate-x-0 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-white/15 pb-5">
          <Link href="/" className="text-lg font-bold tracking-wide">
            Cipta Unggul
            <span className="mt-1 block text-xs font-normal text-white/70">Panel Admin</span>
          </Link>
          <button
            type="button"
            aria-label="Tutup navigasi"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg hover:bg-white/10 lg:hidden"
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Navigasi dashboard" className="mt-5 grid gap-1">
          {navigation
            .filter(
              (item) =>
                (!item.superAdminOnly || user.role === "SUPER_ADMIN") &&
                (!item.adminOnly || user.role !== "MANAGER"),
            )
            .map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-medium ${active ? "bg-brand-accent text-brand-primary" : "text-white/85 hover:bg-white/10"}`}
                >
                  <Icon aria-hidden="true" size={18} />
                  {label}
                </Link>
              );
            })}
        </nav>
        <div className="mt-auto rounded-xl bg-white/10 p-4">
          <p className="font-semibold">{user.name}</p>
          <p className="break-all text-xs text-white/70">{user.email}</p>
          <p className="mt-1 text-xs text-brand-accent">{user.role}</p>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setLogoutDialogOpen(true)}
            className="mt-3 w-full justify-start text-white hover:bg-white/10 hover:text-white"
          >
            <LogOut aria-hidden="true" size={16} />
            Logout
          </Button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex min-h-16 items-center gap-3 border-b border-border bg-surface px-4 sm:px-6">
          <button
            type="button"
            aria-label="Buka navigasi"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-brand-primary hover:bg-surface-muted lg:hidden"
          >
            <Menu aria-hidden="true" />
          </button>
          <p className="min-w-0 flex-1 truncate font-semibold text-brand-primary">
            {navigation.find((item) => item.href === pathname)?.label ?? "Dashboard"}
          </p>
          <span className="hidden text-sm text-text-muted sm:block">{user.name}</span>
        </header>
        <main className="mx-auto w-full max-w-screen-2xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <ConfirmDialog
        open={logoutDialogOpen}
        title="Keluar dari dashboard?"
        message="Sesi admin saat ini akan diakhiri."
        isLoading={isLoggingOut}
        confirmLabel="Logout"
        onCancel={() => setLogoutDialogOpen(false)}
        onConfirm={() => void handleLogout()}
      />
    </div>
  );
}
