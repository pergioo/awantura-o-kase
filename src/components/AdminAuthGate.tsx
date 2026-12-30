"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";

import { loginAdmin } from "@/actions/adminAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const AdminAuthGate = ({ title }: { title: string }) => {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!password) return;
    setIsSubmitting(true);
    setError("");
    try {
      const result = await loginAdmin(password);
      if (result) {
        setError(result);
        setPassword("");
        return;
      }
      router.refresh();
    } catch {
      setError("Nie udało się zalogować. Spróbuj ponownie.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="view justify-center">
      <section className="flex w-full max-w-sm flex-col gap-4 rounded-xl border bg-card p-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Lock className="size-6" />
          </div>
          <h1 className="text-xl font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground">
            Wpisz hasło, aby uzyskać dostęp do panelu prowadzącego i bazy pytań.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Input
            type="password"
            autoFocus
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Hasło"
            aria-label="Hasło"
            disabled={isSubmitting}
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" disabled={isSubmitting || !password}>
            {isSubmitting ? "Sprawdzanie…" : "Odblokuj"}
          </Button>
        </form>

        <Button variant="ghost" size="sm" asChild className="text-muted-foreground">
          <Link href="/">
            <ArrowLeft className="size-4" />
            Wróć do ekranu graczy
          </Link>
        </Button>
      </section>
    </main>
  );
};

export { AdminAuthGate };
